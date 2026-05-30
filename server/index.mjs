import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import mysql from 'mysql2/promise';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distPath = path.join(__dirname, '../dist');

const app = express();
const port = Number(process.env.PORT || 4000);

const pool = mysql.createPool({
  host: process.env.MYSQL_HOST || 'localhost',
  port: Number(process.env.MYSQL_PORT || 3306),
  user: process.env.MYSQL_USER || 'root',
  password: process.env.MYSQL_PASSWORD || '',
  database: process.env.MYSQL_DATABASE || 'auspice_facturation',
  waitForConnections: true,
  connectionLimit: 10,
  dateStrings: true,
});

app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json({ limit: '1mb' }));
app.use(express.static(distPath));

const normalizeDate = (value) => {
  if (!value) return '';
  if (typeof value === 'string') return value.slice(0, 10);
  return new Date(value).toISOString().slice(0, 10);
};

const toArticle = (row) => ({
  id: String(row.id),
  name: row.name,
  description: row.description || '',
  price: Number(row.price || 0),
  unit: row.unit || 'unite',
});

const toClient = (row) => ({
  id: String(row.id),
  name: row.name,
  address: row.address || '',
  phone: row.phone || '',
  email: row.email || '',
});

const toInvoiceItem = (row) => ({
  articleId: row.article_id ? String(row.article_id) : '',
  articleName: row.article_name,
  description: row.description || '',
  quantity: Number(row.quantity || 0),
  unitPrice: Number(row.unit_price || 0),
  unit: row.unit || 'unite',
  total: Number(row.total || 0),
});

const toInvoice = (row, items = []) => ({
  id: String(row.id),
  invoiceNumber: row.invoice_number,
  clientName: row.client_name,
  clientAddress: row.client_address || '',
  clientPhone: row.client_phone || '',
  clientEmail: row.client_email || '',
  items,
  total: Number(row.total || 0),
  date: normalizeDate(row.invoice_date),
  dueDate: normalizeDate(row.due_date),
  status: row.status,
  notes: row.notes || '',
});

const asyncRoute = (handler) => async (req, res, next) => {
  try {
    await handler(req, res, next);
  } catch (error) {
    next(error);
  }
};

const getInvoiceById = async (invoiceId, connection = pool) => {
  const [invoiceRows] = await connection.execute('SELECT * FROM invoices WHERE id = ?', [invoiceId]);
  if (invoiceRows.length === 0) return null;

  const [itemRows] = await connection.execute(
    'SELECT * FROM invoice_items WHERE invoice_id = ? ORDER BY id ASC',
    [invoiceId]
  );

  return toInvoice(invoiceRows[0], itemRows.map(toInvoiceItem));
};

const generateInvoiceNumber = async (connection) => {
  const year = new Date().getFullYear();
  const prefix = `FAC-${year}-`;
  const [rows] = await connection.execute(
    'SELECT invoice_number FROM invoices WHERE invoice_number LIKE ? ORDER BY id DESC LIMIT 1',
    [`${prefix}%`]
  );

  const lastNumber = rows[0]?.invoice_number?.split('-').pop();
  const nextNumber = Number.parseInt(lastNumber || '0', 10) + 1;
  return `${prefix}${String(nextNumber).padStart(3, '0')}`;
};

app.post('/api/login', asyncRoute(async (req, res) => {
  const { username, password } = req.body;
  const [rows] = await pool.execute('SELECT id, username, name, role FROM users WHERE username = ? AND password = ?', [username, password]);
  if (rows.length > 0) {
    const user = rows[0];
    res.json({ success: true, token: 'auspice-session-token', user: { id: String(user.id), username: user.username, name: user.name, role: user.role } });
  } else {
    res.status(401).json({ success: false, message: 'Identifiants incorrects' });
  }
}));

// User Management (Caissières)
app.get('/api/users', asyncRoute(async (_req, res) => {
  const [rows] = await pool.execute('SELECT id, username, name, role FROM users ORDER BY name ASC');
  res.json(rows.map(r => ({ id: String(r.id), username: r.username, password: '', name: r.name, role: r.role })));
}));

app.post('/api/users', asyncRoute(async (req, res) => {
  const { username, password, name, role } = req.body;
  const [result] = await pool.execute('INSERT INTO users (username, password, name, role) VALUES (?, ?, ?, ?)', [username, password, name, role]);
  res.status(201).json({ id: String(result.insertId), username, password, name, role });
}));

app.patch('/api/users/:id', asyncRoute(async (req, res) => {
  const { name, password, role } = req.body;
  if (password) {
    await pool.execute('UPDATE users SET name = ?, password = ?, role = ? WHERE id = ?', [name, password, role, req.params.id]);
  } else {
    await pool.execute('UPDATE users SET name = ?, role = ? WHERE id = ?', [name, role, req.params.id]);
  }
  const [rows] = await pool.execute('SELECT id, username, name, role FROM users WHERE id = ?', [req.params.id]);
  res.json({ id: String(rows[0].id), username: rows[0].username, password: '', name: rows[0].name, role: rows[0].role });
}));

app.delete('/api/users/:id', asyncRoute(async (req, res) => {
  await pool.execute('DELETE FROM users WHERE id = ?', [req.params.id]);
  res.status(204).end();
}));

app.get('/api/health', asyncRoute(async (_req, res) => {
  await pool.query('SELECT 1');
  res.json({ ok: true, database: process.env.MYSQL_DATABASE || 'auspice_facturation' });
}));

app.get('/api/articles', asyncRoute(async (_req, res) => {
  const [rows] = await pool.execute('SELECT * FROM articles ORDER BY name ASC');
  res.json(rows.map(toArticle));
}));

app.post('/api/articles', asyncRoute(async (req, res) => {
  const { name, description = '', price = 0, unit = 'unite' } = req.body;
  const [result] = await pool.execute(
    'INSERT INTO articles (name, description, price, unit) VALUES (?, ?, ?, ?)',
    [name, description, Number(price), unit]
  );
  const [rows] = await pool.execute('SELECT * FROM articles WHERE id = ?', [result.insertId]);
  res.status(201).json(toArticle(rows[0]));
}));

app.patch('/api/articles/:id', asyncRoute(async (req, res) => {
  const { name, description, price, unit } = req.body;
  await pool.execute(
    'UPDATE articles SET name = COALESCE(?, name), description = COALESCE(?, description), price = COALESCE(?, price), unit = COALESCE(?, unit) WHERE id = ?',
    [name ?? null, description ?? null, price ?? null, unit ?? null, req.params.id]
  );
  const [rows] = await pool.execute('SELECT * FROM articles WHERE id = ?', [req.params.id]);
  res.json(toArticle(rows[0]));
}));

app.delete('/api/articles/:id', asyncRoute(async (req, res) => {
  await pool.execute('DELETE FROM articles WHERE id = ?', [req.params.id]);
  res.status(204).end();
}));

app.get('/api/clients', asyncRoute(async (_req, res) => {
  const [rows] = await pool.execute('SELECT * FROM clients ORDER BY name ASC');
  res.json(rows.map(toClient));
}));

app.post('/api/clients', asyncRoute(async (req, res) => {
  const { name, address = '', phone = '', email = '' } = req.body;
  const [result] = await pool.execute(
    'INSERT INTO clients (name, address, phone, email) VALUES (?, ?, ?, ?)',
    [name, address, phone, email]
  );
  const [rows] = await pool.execute('SELECT * FROM clients WHERE id = ?', [result.insertId]);
  res.status(201).json(toClient(rows[0]));
}));

app.patch('/api/clients/:id', asyncRoute(async (req, res) => {
  const { name, address, phone, email } = req.body;
  await pool.execute(
    'UPDATE clients SET name = COALESCE(?, name), address = COALESCE(?, address), phone = COALESCE(?, phone), email = COALESCE(?, email) WHERE id = ?',
    [name ?? null, address ?? null, phone ?? null, email ?? null, req.params.id]
  );
  const [rows] = await pool.execute('SELECT * FROM clients WHERE id = ?', [req.params.id]);
  res.json(toClient(rows[0]));
}));

app.delete('/api/clients/:id', asyncRoute(async (req, res) => {
  await pool.execute('DELETE FROM clients WHERE id = ?', [req.params.id]);
  res.status(204).end();
}));

app.get('/api/invoices', asyncRoute(async (_req, res) => {
  const [invoiceRows] = await pool.execute('SELECT * FROM invoices ORDER BY id DESC');
  if (invoiceRows.length === 0) {
    res.json([]);
    return;
  }

  const invoiceIds = invoiceRows.map((row) => row.id);
  const placeholders = invoiceIds.map(() => '?').join(',');
  const [itemRows] = await pool.execute(
    `SELECT * FROM invoice_items WHERE invoice_id IN (${placeholders}) ORDER BY invoice_id ASC, id ASC`,
    invoiceIds
  );

  const itemsByInvoice = itemRows.reduce((acc, row) => {
    const key = String(row.invoice_id);
    acc[key] = acc[key] || [];
    acc[key].push(toInvoiceItem(row));
    return acc;
  }, {});

  res.json(invoiceRows.map((row) => toInvoice(row, itemsByInvoice[String(row.id)] || [])));
}));

app.post('/api/invoices', asyncRoute(async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const invoiceNumber = await generateInvoiceNumber(connection);
    const items = Array.isArray(req.body.items) ? req.body.items : [];
    const total = items.reduce((sum, item) => sum + Number(item.total || 0), 0);

    const [result] = await connection.execute(
      'INSERT INTO invoices (invoice_number, client_name, client_address, client_phone, client_email, total, invoice_date, due_date, status, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [
        invoiceNumber,
        req.body.clientName,
        req.body.clientAddress || '',
        req.body.clientPhone || '',
        req.body.clientEmail || '',
        total,
        req.body.date,
        req.body.dueDate || req.body.date,
        req.body.status || 'draft',
        req.body.notes || '',
      ]
    );

    for (const item of items) {
      await connection.execute(
        'INSERT INTO invoice_items (invoice_id, article_id, article_name, description, quantity, unit_price, unit, total) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [
          result.insertId,
          item.articleId ? Number(item.articleId) : null,
          item.articleName,
          item.description || '',
          Number(item.quantity || 1),
          Number(item.unitPrice || 0),
          item.unit || 'unite',
          Number(item.total || 0),
        ]
      );
    }

    await connection.commit();
    const invoice = await getInvoiceById(result.insertId, connection);
    res.status(201).json(invoice);
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}));

app.patch('/api/invoices/:id', asyncRoute(async (req, res) => {
  const { status, notes, dueDate, date } = req.body;
  await pool.execute(
    'UPDATE invoices SET status = COALESCE(?, status), notes = COALESCE(?, notes), due_date = COALESCE(?, due_date), invoice_date = COALESCE(?, invoice_date) WHERE id = ?',
    [status ?? null, notes ?? null, dueDate ?? null, date ?? null, req.params.id]
  );
  const invoice = await getInvoiceById(req.params.id);
  res.json(invoice);
}));

app.delete('/api/invoices/:id', asyncRoute(async (req, res) => {
  await pool.execute('DELETE FROM invoices WHERE id = ?', [req.params.id]);
  res.status(204).end();
}));

const defaultCompanyInfo = () => ({
  name: 'Auspice SARL',
  address: 'Abidjan, Cote d\'Ivoire',
  phone: '+225 27 22 22 22 22',
  email: 'contact@auspice.ci',
  rc: 'RC: CI-ABJ-2024-B-12345',
  nif: 'NIF: 123456789',
  website: 'www.auspice.ci',
  subtitle: 'Services Professionnels',
});

const toCompanyInfo = (rows) => {
  const defaults = defaultCompanyInfo();
  const info = { ...defaults };
  for (const row of rows) {
    if (row.setting_key && defaults.hasOwnProperty(row.setting_key)) {
      info[row.setting_key] = row.setting_value || defaults[row.setting_key];
    }
  }
  return info;
};

app.get('/api/company', asyncRoute(async (_req, res) => {
  const [rows] = await pool.execute('SELECT setting_key, setting_value FROM company_info');
  res.json(toCompanyInfo(rows));
}));

app.put('/api/company', asyncRoute(async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const fields = ['name', 'address', 'phone', 'email', 'rc', 'nif', 'website', 'subtitle'];
    for (const field of fields) {
      const value = req.body[field] || '';
      await connection.execute(
        'INSERT INTO company_info (setting_key, setting_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)',
        [field, value]
      );
    }
    await connection.commit();
    const [rows] = await connection.execute('SELECT setting_key, setting_value FROM company_info');
    res.json(toCompanyInfo(rows));
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}));

app.use((req, res, next) => {
  if (req.method === 'GET' && !req.path.startsWith('/api')) {
    res.sendFile(path.join(distPath, 'index.html'));
    return;
  }

  next();
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ message: 'Erreur serveur', detail: error.message });
});

app.listen(port, () => {
  console.log(`Auspice API MySQL active sur http://localhost:${port}/api`);
});