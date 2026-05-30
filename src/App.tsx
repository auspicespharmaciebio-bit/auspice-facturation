import { useState } from 'react';
import { useData } from './hooks/useData';
import { Article, Invoice, Client, InvoiceItem, CompanyInfo, User } from './types';
import { formatCurrency, formatDate, getStatusColor, getStatusLabel, printInvoice } from './utils/printInvoice';

const COLORS = {
  green: '#759f35',
  blue: '#008cd0',
  white: '#fffffe',
};

type Page = 'dashboard' | 'articles' | 'clients' | 'invoices' | 'new-invoice' | 'view-invoice' | 'company-info' | 'caissieres';

export default function App() {
  const {
    articles, clients, invoices,
    addArticle, updateArticle, deleteArticle,
    addClient, updateClient, deleteClient,
    addInvoice, deleteInvoice,
    companyInfo, saveCompanyInfo,
    isAuthenticated, userRole, users, addUser, updateUser, deleteUser,
    login, logout,
    storageMode, isLoading,
  } = useData();

  const [currentPage, setCurrentPage] = useState<Page>('dashboard');
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [loginError, setLoginError] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await login(loginForm.username, loginForm.password);
    if (!success) setLoginError(true);
  };

  if (!isAuthenticated) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, ' + COLORS.blue + ' 0%, ' + COLORS.green + ' 100%)',
        padding: '20px',
      }}>
        <div style={{
          width: '100%',
          maxWidth: '420px',
          background: 'white',
          padding: '40px 30px',
          borderRadius: '20px',
          boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
          textAlign: 'center',
        }}>
          <img src="/logo.png" alt="Auspice" style={{ maxWidth: '160px', marginBottom: '15px' }} onError={(e) => (e.currentTarget.style.display = 'none')} />
          <h2 style={{ color: COLORS.blue, marginBottom: '5px', fontSize: '26px', fontWeight: '800' }}>Auspice</h2>
          <p style={{ color: '#888', marginBottom: '35px', fontSize: '14px' }}>Système de Gestion de Factures</p>
          
          <form onSubmit={handleLogin}>
            <div style={{ marginBottom: '20px', textAlign: 'left' }}>
              <label style={{ display: 'block', fontSize: '13px', marginBottom: '8px', fontWeight: '600', color: '#333' }}>Nom d'utilisateur</label>
              <input
                type="text"
                value={loginForm.username}
                onChange={(e) => { setLoginForm({ ...loginForm, username: e.target.value }); setLoginError(false); }}
                required
                placeholder="Entrez votre identifiant"
                style={{ width: '100%', padding: '14px', border: '1px solid #ddd', borderRadius: '10px', boxSizing: 'border-box', fontSize: '15px', outline: 'none', transition: 'border-color 0.2s' }}
                onFocus={(e) => e.currentTarget.style.borderColor = COLORS.blue}
                onBlur={(e) => e.currentTarget.style.borderColor = '#ddd'}
              />
            </div>
            <div style={{ marginBottom: '25px', textAlign: 'left' }}>
              <label style={{ display: 'block', fontSize: '13px', marginBottom: '8px', fontWeight: '600', color: '#333' }}>Mot de passe</label>
              <input
                type="password"
                value={loginForm.password}
                onChange={(e) => { setLoginForm({ ...loginForm, password: e.target.value }); setLoginError(false); }}
                required
                placeholder="Entrez votre mot de passe"
                style={{ width: '100%', padding: '14px', border: '1px solid #ddd', borderRadius: '10px', boxSizing: 'border-box', fontSize: '15px', outline: 'none', transition: 'border-color 0.2s' }}
                onFocus={(e) => e.currentTarget.style.borderColor = COLORS.blue}
                onBlur={(e) => e.currentTarget.style.borderColor = '#ddd'}
              />
            </div>
            {loginError && (
              <div style={{ background: '#ffebee', color: '#c62828', padding: '12px', borderRadius: '8px', fontSize: '14px', marginBottom: '20px', border: '1px solid #ffcdd2' }}>
                ⚠️ Identifiant ou mot de passe incorrect.
              </div>
            )}
            <button type="submit" style={{
              width: '100%',
              padding: '16px',
              background: COLORS.blue,
              color: 'white',
              border: 'none',
              borderRadius: '10px',
              fontWeight: 'bold',
              cursor: 'pointer',
              fontSize: '16px',
              boxShadow: '0 4px 12px rgba(0, 140, 208, 0.3)',
              transition: 'background 0.2s',
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = '#0077b3'}
            onMouseLeave={(e) => e.currentTarget.style.background = COLORS.blue}
            >
              Se connecter
            </button>
          </form>
        </div>
      </div>
    );
  }

  const totalRevenue = invoices.filter(i => i.status === 'paid').reduce((sum, i) => sum + i.total, 0);
  const pendingAmount = invoices.filter(i => i.status === 'sent').reduce((sum, i) => sum + i.total, 0);

  const Sidebar = () => (
    <div style={{
      width: '250px',
      background: 'linear-gradient(180deg, ' + COLORS.blue + ' 0%, ' + COLORS.green + ' 100%)',
      minHeight: '100vh',
      padding: '20px 0',
      position: 'fixed',
      left: 0,
      top: 0,
    }}>
      <div style={{ padding: '0 20px 30px', textAlign: 'center' }}>
        <img src="/logo.png" alt="Auspice" style={{ maxWidth: '120px', filter: 'brightness(0) invert(1)' }} />
        <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.8)', marginTop: '5px' }}>
          Gestion de Factures
        </div>
      </div>
      
      <nav>
        {[
          { id: 'dashboard', label: '📊 Tableau de bord' },
          { id: 'invoices', label: '📄 Factures' },
          { id: 'new-invoice', label: '➕ Nouvelle Facture' },
          ...(userRole === 'admin' ? [
            { id: 'articles', label: '📦 Articles' },
            { id: 'clients', label: '👥 Clients' },
            { id: 'caissieres', label: '👩‍💼 Caissières' },
            { id: 'company-info', label: '⚙️ Entreprise' },
          ] : []),
        ].map(item => (
          <button
            key={item.id}
            onClick={() => setCurrentPage(item.id as Page)}
            style={{
              display: 'block',
              width: '100%',
              padding: '15px 20px',
              background: currentPage === item.id ? 'rgba(255,255,255,0.2)' : 'transparent',
              border: 'none',
              color: COLORS.white,
              fontSize: '15px',
              textAlign: 'left',
              cursor: 'pointer',
              transition: 'background 0.3s',
            }}
          >
            {item.label}
          </button>
        ))}

        <div style={{ marginTop: '20px', padding: '0 20px', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '20px' }}>
          <button
            onClick={logout}
            style={{
              width: '100%',
              padding: '12px',
              background: 'rgba(220, 53, 69, 0.2)',
              color: 'white',
              border: '1px solid rgba(220, 53, 69, 0.5)',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '600',
            }}
          >
            🚪 Déconnexion
          </button>
        </div>
      </nav>
    </div>
  );

  const Dashboard = () => (
    <div>
      <h1 style={{ color: COLORS.blue, marginBottom: '30px' }}>Tableau de bord</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '30px' }}>
        <div style={{ background: COLORS.white, padding: '25px', borderRadius: '10px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)', borderLeft: '4px solid ' + COLORS.blue }}>
          <div style={{ fontSize: '14px', color: '#888', marginBottom: '10px' }}>Total Factures</div>
          <div style={{ fontSize: '32px', fontWeight: 'bold', color: COLORS.blue }}>{invoices.length}</div>
        </div>
        <div style={{ background: COLORS.white, padding: '25px', borderRadius: '10px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)', borderLeft: '4px solid ' + COLORS.green }}>
          <div style={{ fontSize: '14px', color: '#888', marginBottom: '10px' }}>Revenus (Payées)</div>
          <div style={{ fontSize: '32px', fontWeight: 'bold', color: COLORS.green }}>{formatCurrency(totalRevenue)}</div>
        </div>
        <div style={{ background: COLORS.white, padding: '25px', borderRadius: '10px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)', borderLeft: '4px solid #ffc107' }}>
          <div style={{ fontSize: '14px', color: '#888', marginBottom: '10px' }}>En Attente</div>
          <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#ffc107' }}>{formatCurrency(pendingAmount)}</div>
        </div>
        <div style={{ background: COLORS.white, padding: '25px', borderRadius: '10px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)', borderLeft: '4px solid #6c757d' }}>
          <div style={{ fontSize: '14px', color: '#888', marginBottom: '10px' }}>Clients</div>
          <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#6c757d' }}>{clients.length}</div>
        </div>
      </div>
      <div style={{ background: COLORS.white, padding: '25px', borderRadius: '10px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)' }}>
        <h2 style={{ color: COLORS.blue, marginBottom: '20px' }}>Dernières Factures</h2>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f8f9fa' }}>
              <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #dee2e6' }}>N° Facture</th>
              <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #dee2e6' }}>Client</th>
              <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #dee2e6' }}>Date</th>
              <th style={{ padding: '12px', textAlign: 'right', borderBottom: '2px solid #dee2e6' }}>Montant</th>
              <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #dee2e6' }}>Statut</th>
            </tr>
          </thead>
          <tbody>
            {invoices.slice(-5).reverse().map(invoice => (
              <tr key={invoice.id} style={{ cursor: 'pointer' }} onClick={() => { setSelectedInvoice(invoice); setCurrentPage('view-invoice'); }}>
                <td style={{ padding: '12px', borderBottom: '1px solid #dee2e6', color: COLORS.blue }}>{invoice.invoiceNumber}</td>
                <td style={{ padding: '12px', borderBottom: '1px solid #dee2e6' }}>{invoice.clientName}</td>
                <td style={{ padding: '12px', borderBottom: '1px solid #dee2e6' }}>{formatDate(invoice.date)}</td>
                <td style={{ padding: '12px', borderBottom: '1px solid #dee2e6', textAlign: 'right', fontWeight: 'bold' }}>{formatCurrency(invoice.total)}</td>
                <td style={{ padding: '12px', borderBottom: '1px solid #dee2e6', textAlign: 'center' }}>
                  <span style={{ padding: '4px 12px', borderRadius: '20px', background: getStatusColor(invoice.status), color: 'white', fontSize: '12px' }}>{getStatusLabel(invoice.status)}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const ArticlesPage = () => {
    const [showForm, setShowForm] = useState(false);
    const [editingArticle, setEditingArticle] = useState<Article | null>(null);
    const [formData, setFormData] = useState({ name: '', description: '', price: 0, unit: 'unité' });
    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (editingArticle) updateArticle(editingArticle.id, formData);
      else addArticle(formData);
      setShowForm(false);
      setEditingArticle(null);
      setFormData({ name: '', description: '', price: 0, unit: 'unité' });
    };
    return (
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
          <h1 style={{ color: COLORS.blue, margin: 0 }}>Gestion des Articles</h1>
          <button onClick={() => setShowForm(true)} style={{ padding: '12px 24px', background: COLORS.green, color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontSize: '14px', fontWeight: 'bold' }}>+ Ajouter un Article</button>
        </div>
        {showForm && (
          <div style={{ background: COLORS.white, padding: '25px', borderRadius: '10px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)', marginBottom: '20px' }}>
            <h3 style={{ color: COLORS.blue, marginBottom: '20px' }}>{editingArticle ? 'Modifier' : 'Nouvel'} Article</h3>
            <form onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '15px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Nom *</label>
                  <input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '5px', boxSizing: 'border-box' }} />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Unité</label>
                  <select value={formData.unit} onChange={(e) => setFormData({ ...formData, unit: e.target.value })} style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '5px', boxSizing: 'border-box' }}>
                    <option value="unité">Unité</option><option value="heure">Heure</option><option value="jour">Jour</option><option value="forfait">Forfait</option><option value="intervention">Intervention</option><option value="mission">Mission</option>
                  </select>
                </div>
              </div>
              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Description</label>
                <textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} rows={2} style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '5px', resize: 'vertical', boxSizing: 'border-box' }} />
              </div>
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Prix (FCFA) *</label>
                <input type="number" value={formData.price} onChange={(e) => setFormData({ ...formData, price: parseInt(e.target.value) || 0 })} required min="0" style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '5px', boxSizing: 'border-box' }} />
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="submit" style={{ padding: '10px 20px', background: COLORS.blue, color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>{editingArticle ? 'Mettre à jour' : 'Ajouter'}</button>
                <button type="button" onClick={() => { setShowForm(false); setEditingArticle(null); }} style={{ padding: '10px 20px', background: '#6c757d', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>Annuler</button>
              </div>
            </form>
          </div>
        )}
        <div style={{ background: COLORS.white, borderRadius: '10px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: COLORS.blue, color: 'white' }}>
                <th style={{ padding: '15px', textAlign: 'left' }}>Nom</th><th style={{ padding: '15px', textAlign: 'left' }}>Description</th><th style={{ padding: '15px', textAlign: 'center' }}>Unité</th><th style={{ padding: '15px', textAlign: 'right' }}>Prix</th><th style={{ padding: '15px', textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {articles.map(article => (
                <tr key={article.id} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '15px', fontWeight: 'bold' }}>{article.name}</td><td style={{ padding: '15px', color: '#666' }}>{article.description}</td><td style={{ padding: '15px', textAlign: 'center' }}>{article.unit}</td><td style={{ padding: '15px', textAlign: 'right', fontWeight: 'bold', color: COLORS.green }}>{formatCurrency(article.price)}</td>
                  <td style={{ padding: '15px', textAlign: 'center' }}>
                    <button onClick={() => { setEditingArticle(article); setFormData({ name: article.name, description: article.description, price: article.price, unit: article.unit }); setShowForm(true); }} style={{ padding: '6px 12px', background: COLORS.blue, color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', marginRight: '8px' }}>✏️</button>
                    <button onClick={() => deleteArticle(article.id)} style={{ padding: '6px 12px', background: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>🗑️</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const ClientsPage = () => {
    const [showForm, setShowForm] = useState(false);
    const [editingClient, setEditingClient] = useState<Client | null>(null);
    const [formData, setFormData] = useState({ name: '', address: '', phone: '', email: '' });
    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (editingClient) updateClient(editingClient.id, formData);
      else addClient(formData);
      setShowForm(false);
      setEditingClient(null);
      setFormData({ name: '', address: '', phone: '', email: '' });
    };
    return (
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
          <h1 style={{ color: COLORS.blue, margin: 0 }}>Gestion des Clients</h1>
          <button onClick={() => setShowForm(true)} style={{ padding: '12px 24px', background: COLORS.green, color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontSize: '14px', fontWeight: 'bold' }}>+ Ajouter un Client</button>
        </div>
        {showForm && (
          <div style={{ background: COLORS.white, padding: '25px', borderRadius: '10px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)', marginBottom: '20px' }}>
            <h3 style={{ color: COLORS.blue, marginBottom: '20px' }}>{editingClient ? 'Modifier' : 'Nouveau'} Client</h3>
            <form onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '15px' }}>
                <div><label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Nom *</label><input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '5px', boxSizing: 'border-box' }} /></div>
                <div><label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Téléphone</label><input type="tel" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '5px', boxSizing: 'border-box' }} /></div>
              </div>
              <div style={{ marginBottom: '15px' }}><label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Email</label><input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '5px', boxSizing: 'border-box' }} /></div>
              <div style={{ marginBottom: '20px' }}><label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Adresse</label><textarea value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} rows={2} style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '5px', resize: 'vertical', boxSizing: 'border-box' }} /></div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="submit" style={{ padding: '10px 20px', background: COLORS.blue, color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>{editingClient ? 'Mettre à jour' : 'Ajouter'}</button>
                <button type="button" onClick={() => { setShowForm(false); setEditingClient(null); }} style={{ padding: '10px 20px', background: '#6c757d', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>Annuler</button>
              </div>
            </form>
          </div>
        )}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
          {clients.map(client => (
            <div key={client.id} style={{ background: COLORS.white, padding: '20px', borderRadius: '10px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)', borderLeft: '4px solid ' + COLORS.green }}>
              <h3 style={{ color: COLORS.blue, marginBottom: '10px' }}>{client.name}</h3><p style={{ color: '#666', marginBottom: '5px' }}>📍 {client.address}</p><p style={{ color: '#666', marginBottom: '5px' }}>📞 {client.phone}</p><p style={{ color: '#666', marginBottom: '15px' }}>✉️ {client.email}</p>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button onClick={() => { setEditingClient(client); setFormData({ name: client.name, address: client.address, phone: client.phone, email: client.email }); setShowForm(true); }} style={{ padding: '6px 12px', background: COLORS.blue, color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', flex: 1 }}>✏️ Modifier</button>
                <button onClick={() => deleteClient(client.id)} style={{ padding: '6px 12px', background: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>🗑️</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const InvoicesPage = () => (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <h1 style={{ color: COLORS.blue, margin: 0 }}>Gestion des Factures</h1>
        <button onClick={() => setCurrentPage('new-invoice')} style={{ padding: '12px 24px', background: COLORS.green, color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontSize: '14px', fontWeight: 'bold' }}>+ Nouvelle Facture</button>
      </div>
      <div style={{ background: COLORS.white, borderRadius: '10px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: COLORS.blue, color: 'white' }}>
              <th style={{ padding: '15px', textAlign: 'left' }}>N° Facture</th><th style={{ padding: '15px', textAlign: 'left' }}>Client</th><th style={{ padding: '15px', textAlign: 'left' }}>Date</th><th style={{ padding: '15px', textAlign: 'left' }}>Échéance</th><th style={{ padding: '15px', textAlign: 'right' }}>Montant</th><th style={{ padding: '15px', textAlign: 'center' }}>Statut</th><th style={{ padding: '15px', textAlign: 'center' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {invoices.map(invoice => (
              <tr key={invoice.id} style={{ borderBottom: '1px solid #eee' }}>
                <td style={{ padding: '15px', color: COLORS.blue, fontWeight: 'bold', cursor: 'pointer' }} onClick={() => { setSelectedInvoice(invoice); setCurrentPage('view-invoice'); }}>{invoice.invoiceNumber}</td>
                <td style={{ padding: '15px' }}>{invoice.clientName}</td><td style={{ padding: '15px' }}>{formatDate(invoice.date)}</td><td style={{ padding: '15px' }}>{formatDate(invoice.dueDate)}</td><td style={{ padding: '15px', textAlign: 'right', fontWeight: 'bold' }}>{formatCurrency(invoice.total)}</td>
                <td style={{ padding: '15px', textAlign: 'center' }}>
                  <span style={{ padding: '4px 12px', borderRadius: '20px', background: getStatusColor(invoice.status), color: 'white', fontSize: '12px' }}>{getStatusLabel(invoice.status)}</span>
                </td>
                <td style={{ padding: '15px', textAlign: 'center' }}>
                  <button onClick={() => { setSelectedInvoice(invoice); setCurrentPage('view-invoice'); }} style={{ padding: '6px 12px', background: COLORS.blue, color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', marginRight: '5px' }}>👁️</button>
                  <button onClick={() => printInvoice(invoice, companyInfo)} style={{ padding: '6px 12px', background: COLORS.green, color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', marginRight: '5px' }}>🖨️</button>
                  <button onClick={() => deleteInvoice(invoice.id)} style={{ padding: '6px 12px', background: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>🗑️</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const NewInvoicePage = () => {
    const [clientName, setClientName] = useState('');
    const [clientAddress, setClientAddress] = useState('');
    const [clientPhone, setClientPhone] = useState('');
    const [clientEmail, setClientEmail] = useState('');
    const [selectedClient, setSelectedClient] = useState('');
    const [items, setItems] = useState<InvoiceItem[]>([]);
    const [selectedArticle, setSelectedArticle] = useState('');
    const [quantity, setQuantity] = useState(1);
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [dueDate, setDueDate] = useState('');
    const [notes, setNotes] = useState('');

    const handleSelectClient = (clientId: string) => {
      setSelectedClient(clientId);
      const client = clients.find(c => c.id === clientId);
      if (client) {
        setClientName(client.name); setClientAddress(client.address); setClientPhone(client.phone); setClientEmail(client.email);
      }
    };

    const handleAddItem = () => {
      if (!selectedArticle) return;
      const article = articles.find(a => a.id === selectedArticle);
      if (!article) return;
      const newItem: InvoiceItem = { articleId: article.id, articleName: article.name, description: article.description, quantity, unitPrice: article.price, unit: article.unit, total: article.price * quantity };
      setItems([...items, newItem]); setSelectedArticle(''); setQuantity(1);
    };

    const total = items.reduce((sum, item) => sum + item.total, 0);

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (items.length === 0) { alert('Veuillez ajouter au moins un article'); return; }
      addInvoice({ clientName, clientAddress, clientPhone, clientEmail, items, total, date, dueDate: dueDate || date, status: 'draft', notes });
      setCurrentPage('invoices');
    };

    return (
      <div>
        <h1 style={{ color: COLORS.blue, marginBottom: '30px' }}>Nouvelle Facture</h1>
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
            <div style={{ background: COLORS.white, padding: '25px', borderRadius: '10px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)' }}>
              <h3 style={{ color: COLORS.blue, marginBottom: '20px' }}>Client</h3>
              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Choisir un client</label>
                <select value={selectedClient} onChange={(e) => handleSelectClient(e.target.value)} style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '5px', boxSizing: 'border-box' }}>
                  <option value="">-- Nouveau client --</option>
                  {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div style={{ marginBottom: '15px' }}><label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Nom *</label><input type="text" value={clientName} onChange={(e) => setClientName(e.target.value)} required style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '5px', boxSizing: 'border-box' }} /></div>
              <div style={{ marginBottom: '15px' }}><label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Adresse</label><textarea value={clientAddress} onChange={(e) => setClientAddress(e.target.value)} rows={2} style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '5px', resize: 'vertical', boxSizing: 'border-box' }} /></div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div><label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Tél</label><input type="tel" value={clientPhone} onChange={(e) => setClientPhone(e.target.value)} style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '5px', boxSizing: 'border-box' }} /></div>
                <div><label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Email</label><input type="email" value={clientEmail} onChange={(e) => setClientEmail(e.target.value)} style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '5px', boxSizing: 'border-box' }} /></div>
              </div>
            </div>
            <div style={{ background: COLORS.white, padding: '25px', borderRadius: '10px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)' }}>
              <h3 style={{ color: COLORS.blue, marginBottom: '20px' }}>Détails</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '15px' }}>
                <div><label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Date émission *</label><input type="date" value={date} onChange={(e) => setDate(e.target.value)} required style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '5px', boxSizing: 'border-box' }} /></div>
                <div><label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Échéance</label><input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '5px', boxSizing: 'border-box' }} /></div>
              </div>
              <div><label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Notes</label><textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '5px', resize: 'vertical', boxSizing: 'border-box' }} /></div>
            </div>
          </div>
          <div style={{ background: COLORS.white, padding: '25px', borderRadius: '10px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)', marginBottom: '20px' }}>
            <h3 style={{ color: COLORS.blue, marginBottom: '20px' }}>Articles</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr auto', gap: '15px', marginBottom: '20px', alignItems: 'end' }}>
              <div><label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Article *</label><select value={selectedArticle} onChange={(e) => setSelectedArticle(e.target.value)} style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '5px', boxSizing: 'border-box' }}>
                <option value="">-- Choisir --</option>{articles.map(a => <option key={a.id} value={a.id}>{a.name} - {formatCurrency(a.price)}</option>)}
              </select></div>
              <div><label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Quantité *</label><input type="number" value={quantity} onChange={(e) => setQuantity(parseInt(e.target.value) || 1)} min="1" style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '5px', boxSizing: 'border-box' }} /></div>
              <button type="button" onClick={handleAddItem} style={{ padding: '10px 20px', background: COLORS.green, color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>+ Ajouter</button>
            </div>
            {items.length > 0 && <table style={{ width: '100%', borderCollapse: 'collapse' }}><thead><tr style={{ background: '#f8f9fa' }}><th style={{ padding: '12px', textAlign: 'left' }}>Article</th><th style={{ padding: '12px', textAlign: 'center' }}>Qté</th><th style={{ padding: '12px', textAlign: 'right' }}>Prix</th><th style={{ padding: '12px', textAlign: 'right' }}>Total</th><th style={{ padding: '12px', textAlign: 'center' }}>Action</th></tr></thead><tbody>
              {items.map((item, i) => <tr key={i} style={{ borderBottom: '1px solid #eee' }}><td style={{ padding: '12px' }}>{item.articleName}</td><td style={{ padding: '12px', textAlign: 'center' }}>{item.quantity}</td><td style={{ padding: '12px', textAlign: 'right' }}>{formatCurrency(item.unitPrice)}</td><td style={{ padding: '12px', textAlign: 'right' }}>{formatCurrency(item.total)}</td><td style={{ padding: '12px', textAlign: 'center' }}><button type="button" onClick={() => setItems(items.filter((_, idx) => idx !== i))} style={{ background: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>✕</button></td></tr>)}
            </tbody></table>}
            {items.length > 0 && <div style={{ marginTop: '20px', textAlign: 'right', fontSize: '20px', fontWeight: 'bold', color: COLORS.blue }}>TOTAL: {formatCurrency(total)}</div>}
          </div>
          <div style={{ display: 'flex', gap: '15px', justifyContent: 'flex-end' }}>
            <button type="button" onClick={() => setCurrentPage('invoices')} style={{ padding: '12px 24px', background: '#6c757d', color: 'white', border: 'none', borderRadius: '5px' }}>Annuler</button>
            <button type="submit" style={{ padding: '12px 24px', background: COLORS.blue, color: 'white', border: 'none', borderRadius: '5px', fontWeight: 'bold' }}>💾 Enregistrer la Facture</button>
          </div>
        </form>
      </div>
    );
  };

  const ViewInvoicePage = () => {
    if (!selectedInvoice) return null;
    return (
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
          <h1 style={{ color: COLORS.blue, margin: 0 }}>Facture {selectedInvoice.invoiceNumber}</h1>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button onClick={() => printInvoice(selectedInvoice, companyInfo)} style={{ padding: '12px 24px', background: COLORS.green, color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>🖨️ Imprimer</button>
            <button onClick={() => setCurrentPage('invoices')} style={{ padding: '12px 24px', background: '#6c757d', color: 'white', border: 'none', borderRadius: '5px' }}>← Retour</button>
          </div>
        </div>
        <div style={{ background: COLORS.white, padding: '40px', borderRadius: '10px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)', maxWidth: '900px', margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '30px', paddingBottom: '15px', borderBottom: '3px solid ' + COLORS.green }}>
            <div><img src="/logo.png" alt="Auspice" style={{ maxWidth: '180px', maxHeight: '50px', marginBottom: '5px' }} onError={(e) => (e.currentTarget.style.display = 'none')} /></div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontWeight: 'bold', fontSize: '16px' }}>{companyInfo.name}</div>
              <div style={{ color: '#666', fontSize: '13px' }}>{companyInfo.address}</div>
              <div style={{ color: '#666', fontSize: '13px' }}>Tel: {companyInfo.phone}</div>
              <div style={{ color: '#666', fontSize: '13px' }}>{companyInfo.email}</div>
            </div>
          </div>
          <h2 style={{ color: COLORS.blue, fontSize: '24px', marginBottom: '25px' }}>FACTURE {selectedInvoice.invoiceNumber}</h2>
          <div style={{ marginBottom: '30px' }}>
            <div style={{ padding: '18px', background: '#f8f9fa', borderRadius: '8px', borderLeft: '4px solid ' + COLORS.blue }}>
              <h4 style={{ color: COLORS.green, marginTop: 0, marginBottom: '12px', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>📋 Informations Client</h4>
              <div style={{ fontWeight: 'bold', marginBottom: '6px', fontSize: '15px' }}>{selectedInvoice.clientName}</div>
              <div style={{ color: '#666', marginBottom: '4px', fontSize: '13px' }}>{selectedInvoice.clientAddress}</div>
              <div style={{ color: '#666', marginBottom: '4px', fontSize: '13px' }}>Tél: {selectedInvoice.clientPhone}</div>
              <div style={{ color: '#666', fontSize: '13px' }}>{selectedInvoice.clientEmail}</div>
            </div>
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '30px' }}>
            <thead><tr style={{ background: COLORS.blue, color: 'white' }}><th style={{ padding: '15px', textAlign: 'left' }}>Description</th><th style={{ padding: '15px', textAlign: 'center' }}>Qté</th><th style={{ padding: '15px', textAlign: 'right' }}>Prix</th><th style={{ padding: '15px', textAlign: 'right' }}>Total</th></tr></thead>
            <tbody>{selectedInvoice.items.map((item, i) => <tr key={i} style={{ borderBottom: '1px solid #eee' }}><td style={{ padding: '15px' }}><strong>{item.articleName}</strong><div style={{ fontSize: '12px', color: '#888' }}>{item.description}</div></td><td style={{ padding: '15px', textAlign: 'center' }}>{item.quantity} {item.unit}</td><td style={{ padding: '15px', textAlign: 'right' }}>{formatCurrency(item.unitPrice)}</td><td style={{ padding: '15px', textAlign: 'right', fontWeight: 'bold' }}>{formatCurrency(item.total)}</td></tr>)}</tbody>
          </table>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '40px' }}><div style={{ width: '300px' }}><div style={{ display: 'flex', justifyContent: 'space-between', padding: '15px 0', fontSize: '22px', fontWeight: 'bold', color: COLORS.blue, borderTop: '2px solid ' + COLORS.green }}><span>TOTAL:</span><span>{formatCurrency(selectedInvoice.total)}</span></div></div></div>
          {selectedInvoice.notes && <div style={{ marginBottom: '40px' }}><h4 style={{ color: COLORS.green, marginBottom: '10px' }}>Notes</h4><p style={{ color: '#666' }}>{selectedInvoice.notes}</p></div>}
          <div style={{ textAlign: 'center', color: '#888', fontSize: '12px', paddingTop: '20px', borderTop: '1px solid #eee' }}><p>{companyInfo.name} - {companyInfo.rc} | {companyInfo.nif}</p><p>Merci pour votre confiance</p></div>
        </div>
      </div>
    );
  };

  const CaissieresPage = () => {
    const [showForm, setShowForm] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [formData, setFormData] = useState({ username: '', password: '', name: '', role: 'caissiere' as 'admin' | 'caissiere' });

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (editingUser) updateUser(editingUser.id, formData);
      else addUser(formData);
      setShowForm(false);
      setEditingUser(null);
      setFormData({ username: '', password: '', name: '', role: 'caissiere' });
    };

    return (
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
          <h1 style={{ color: COLORS.blue, margin: 0 }}>👩‍💼 Gestion des Caissières</h1>
          <button onClick={() => setShowForm(true)} style={{ padding: '12px 24px', background: COLORS.green, color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontWeight: 'bold' }}>+ Ajouter une Caissière</button>
        </div>
        {showForm && (
          <div style={{ background: COLORS.white, padding: '25px', borderRadius: '10px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)', marginBottom: '20px' }}>
            <h3 style={{ color: COLORS.blue, marginBottom: '20px' }}>{editingUser ? 'Modifier' : 'Nouvelle'} Caissière</h3>
            <form onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '15px' }}>
                <div><label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Nom complet *</label><input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '5px', boxSizing: 'border-box' }} /></div>
                <div><label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Nom d'utilisateur *</label><input type="text" value={formData.username} onChange={(e) => setFormData({ ...formData, username: e.target.value })} required disabled={!!editingUser} style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '5px', boxSizing: 'border-box', background: editingUser ? '#f5f5f5' : 'white' }} /></div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '20px' }}>
                <div><label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Mot de passe {editingUser ? '(laisser vide pour ne pas changer)' : '*'}</label><input type="password" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} required={!editingUser} style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '5px', boxSizing: 'border-box' }} /></div>
                <div><label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Rôle</label><select value={formData.role} onChange={(e) => setFormData({ ...formData, role: e.target.value as any })} style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '5px', boxSizing: 'border-box' }}><option value="caissiere">Caissière</option><option value="admin">Administrateur</option></select></div>
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="submit" style={{ padding: '10px 20px', background: COLORS.blue, color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>{editingUser ? 'Mettre à jour' : 'Ajouter'}</button>
                <button type="button" onClick={() => { setShowForm(false); setEditingUser(null); }} style={{ padding: '10px 20px', background: '#6c757d', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>Annuler</button>
              </div>
            </form>
          </div>
        )}
        <div style={{ background: COLORS.white, borderRadius: '10px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead><tr style={{ background: COLORS.blue, color: 'white' }}><th style={{ padding: '15px', textAlign: 'left' }}>Nom</th><th style={{ padding: '15px', textAlign: 'left' }}>Utilisateur</th><th style={{ padding: '15px', textAlign: 'center' }}>Rôle</th><th style={{ padding: '15px', textAlign: 'center' }}>Actions</th></tr></thead>
            <tbody>
              {users.map(user => (
                <tr key={user.id} style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '15px', fontWeight: 'bold' }}>{user.name}</td>
                  <td style={{ padding: '15px', color: '#666' }}>{user.username}</td>
                  <td style={{ padding: '15px', textAlign: 'center' }}><span style={{ padding: '4px 12px', borderRadius: '20px', background: user.role === 'admin' ? COLORS.blue : COLORS.green, color: 'white', fontSize: '12px' }}>{user.role === 'admin' ? 'Administrateur' : 'Caissière'}</span></td>
                  <td style={{ padding: '15px', textAlign: 'center' }}>
                    <button onClick={() => { setEditingUser(user); setFormData({ username: user.username, password: '', name: user.name, role: user.role }); setShowForm(true); }} style={{ padding: '6px 12px', background: COLORS.blue, color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', marginRight: '8px' }}>✏️</button>
                    {user.username !== 'admin' && <button onClick={() => deleteUser(user.id)} style={{ padding: '6px 12px', background: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>🗑️</button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const CompanyInfoPage = () => {
    const [formData, setFormData] = useState<CompanyInfo>({ ...companyInfo });
    const [saved, setSaved] = useState(false);
    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault(); saveCompanyInfo(formData); setSaved(true); setTimeout(() => setSaved(false), 3000);
    };
    return (
      <div>
        <h1 style={{ color: COLORS.blue, marginBottom: '30px' }}>⚙️ Informations de l'Entreprise</h1>
        {saved && <div style={{ marginBottom: '20px', padding: '12px 15px', borderRadius: '8px', background: '#e8f5e9', border: '1px solid ' + COLORS.green, color: COLORS.green, fontSize: '14px', fontWeight: 'bold' }}>✓ Sauvegardé !</div>}
        <div style={{ background: COLORS.white, padding: '30px', borderRadius: '10px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)', maxWidth: '700px' }}>
          <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            {Object.keys(formData).map(k => <div key={k}><label style={{ display: 'block', marginBottom: '6px', fontWeight: 'bold', color: '#555' }}>{k.toUpperCase()}</label><input type="text" value={formData[k as keyof CompanyInfo]} onChange={(e) => setFormData({ ...formData, [k]: e.target.value })} style={{ width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '6px', boxSizing: 'border-box' }} /></div>)}
            <div style={{ gridColumn: '1/-1', display: 'flex', justifyContent: 'flex-end', gap: '15px' }}>
              <button type="button" onClick={() => setFormData({ ...companyInfo })} style={{ padding: '10px 20px', background: '#6c757d', color: 'white', border: 'none', borderRadius: '6px' }}>Annuler</button>
              <button type="submit" style={{ padding: '10px 20px', background: COLORS.blue, color: 'white', border: 'none', borderRadius: '6px', fontWeight: 'bold' }}>💾 Sauvegarder</button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard': return <Dashboard />;
      case 'articles': return <ArticlesPage />;
      case 'clients': return <ClientsPage />;
      case 'invoices': return <InvoicesPage />;
      case 'new-invoice': return <NewInvoicePage />;
      case 'view-invoice': return <ViewInvoicePage />;
      case 'caissieres': return <CaissieresPage />;
      case 'company-info': return <CompanyInfoPage />;
      default: return <Dashboard />;
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f5f5f5' }}>
      <Sidebar />
      <main style={{ flex: 1, marginLeft: '250px', padding: '30px' }}>
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '15px' }}><span style={{ padding: '8px 14px', borderRadius: '20px', background: storageMode === 'mysql' ? COLORS.green : '#f0ad4e', color: 'white', fontSize: '12px', fontWeight: 'bold' }}>{isLoading ? '...' : storageMode === 'mysql' ? 'MySQL Connecté' : 'Mode local'}</span></div>
        {renderPage()}
      </main>
    </div>
  );
}
