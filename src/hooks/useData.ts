import { useEffect, useState } from 'react';
import { api, getApiBaseUrl } from '../services/api';
import { Article, Client, Invoice, CompanyInfo, User } from '../types';

type StorageMode = 'checking' | 'mysql' | 'local';

const initialArticles: Article[] = [
  { id: '1', name: 'Consultation', description: 'Service de consultation professionnelle', price: 50000, unit: 'heure' },
  { id: '2', name: 'Formation', description: 'Session de formation technique', price: 150000, unit: 'jour' },
  { id: '3', name: 'Maintenance', description: 'Maintenance preventive equipement', price: 75000, unit: 'intervention' },
  { id: '4', name: 'Installation', description: 'Installation et configuration', price: 100000, unit: 'forfait' },
  { id: '5', name: 'Support technique', description: 'Support technique a distance', price: 25000, unit: 'heure' },
  { id: '6', name: 'Audit', description: 'Audit et analyse systeme', price: 200000, unit: 'mission' },
];

const initialClients: Client[] = [
  { id: '1', name: 'Societe ABC', address: '123 Rue Principale, Abidjan', phone: '+225 01 02 03 04', email: 'contact@abc.ci' },
  { id: '2', name: 'Entreprise XYZ', address: '456 Avenue Commerce, Dakar', phone: '+221 77 123 45 67', email: 'info@xyz.sn' },
];

const initialInvoices: Invoice[] = [
  {
    id: '1',
    invoiceNumber: 'FAC-2024-001',
    clientName: 'Societe ABC',
    clientAddress: '123 Rue Principale, Abidjan',
    clientPhone: '+225 01 02 03 04',
    clientEmail: 'contact@abc.ci',
    items: [
      { articleId: '1', articleName: 'Consultation', description: 'Service de consultation', quantity: 10, unitPrice: 50000, unit: 'heure', total: 500000 },
      { articleId: '4', articleName: 'Installation', description: 'Installation systeme', quantity: 1, unitPrice: 100000, unit: 'forfait', total: 100000 },
    ],
    total: 600000,
    date: '2024-01-15',
    dueDate: '2024-02-15',
    status: 'paid',
    notes: 'Paiement recu le 10/02/2024',
  },
];

const defaultCompanyInfo: CompanyInfo = {
  name: 'Auspice SARL',
  address: 'Abidjan, Cote d\'Ivoire',
  phone: '+225 27 22 22 22 22',
  email: 'contact@auspice.ci',
  rc: 'RC: CI-ABJ-2024-B-12345',
  nif: 'NIF: 123456789',
  website: 'www.auspice.ci',
  subtitle: 'Services Professionnels',
};

const readLocal = <T,>(key: string, fallback: T): T => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) as T : fallback;
  } catch {
    return fallback;
  }
};

const localId = () => Date.now().toString();

export const useData = () => {
  const [storageMode, setStorageMode] = useState<StorageMode>('checking');
  const [isLoading, setIsLoading] = useState(true);
  const [syncError, setSyncError] = useState<string | null>(null);

  const [articles, setArticles] = useState<Article[]>(() => readLocal('auspice_articles', initialArticles));
  const [clients, setClients] = useState<Client[]>(() => readLocal('auspice_clients', initialClients));
  const [invoices, setInvoices] = useState<Invoice[]>(() => readLocal('auspice_invoices', initialInvoices));
  const [companyInfo, setCompanyInfo] = useState<CompanyInfo>(() => readLocal('auspice_company', defaultCompanyInfo));
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => !!localStorage.getItem('auspice_token'));
  const [userRole, setUserRole] = useState<'admin' | 'caissiere' | null>(() => localStorage.getItem('auspice_role') as any);
  const [users, setUsers] = useState<User[]>([]);

  const login = async (username: string, password: string): Promise<boolean> => {
    try {
      const data = await api.login(username, password);
      if (data.success) {
        localStorage.setItem('auspice_token', data.token);
        localStorage.setItem('auspice_role', data.user.role);
        setUserRole(data.user.role);
        setIsAuthenticated(true);
        return true;
      }
      return false;
    } catch {
      // Fallback local pour tests hors-ligne
      if (username === 'admin' && password === 'auspice2026') {
        localStorage.setItem('auspice_token', 'local-token');
        localStorage.setItem('auspice_role', 'admin');
        setUserRole('admin');
        setIsAuthenticated(true);
        return true;
      }
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem('auspice_token');
    setIsAuthenticated(false);
  };

  useEffect(() => {
    let active = true;

    const loadFromMySql = async () => {
      try {
        await api.health();
        const [remoteArticles, remoteClients, remoteInvoices, remoteCompany, remoteUsers] = await Promise.all([
          api.getArticles(),
          api.getClients(),
          api.getInvoices(),
          api.getCompanyInfo(),
          api.getUsers(),
        ]);

        if (!active) return;
        setArticles(remoteArticles);
        setClients(remoteClients);
        setInvoices(remoteInvoices);
        setCompanyInfo(remoteCompany);
        setUsers(remoteUsers);
        setStorageMode('mysql');
        setSyncError(null);
      } catch {
        if (!active) return;
        setStorageMode('local');
        setSyncError(`API MySQL indisponible (${getApiBaseUrl()}). Mode local active.`);
      } finally {
        if (active) setIsLoading(false);
      }
    };

    loadFromMySql();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    localStorage.setItem('auspice_articles', JSON.stringify(articles));
  }, [articles]);

  useEffect(() => {
    localStorage.setItem('auspice_clients', JSON.stringify(clients));
  }, [clients]);

  useEffect(() => {
    localStorage.setItem('auspice_invoices', JSON.stringify(invoices));
  }, [invoices]);

  useEffect(() => {
    localStorage.setItem('auspice_company', JSON.stringify(companyInfo));
  }, [companyInfo]);

  const handleRemoteError = () => {
    setStorageMode('local');
    setSyncError('Synchronisation MySQL impossible. Les nouvelles modifications restent en mode local.');
  };

  const addArticle = (article: Omit<Article, 'id'>) => {
    const optimisticArticle = { ...article, id: localId() };
    setArticles(prev => [...prev, optimisticArticle]);

    if (storageMode === 'mysql') {
      void api.createArticle(article)
        .then(saved => setArticles(prev => prev.map(item => item.id === optimisticArticle.id ? saved : item)))
        .catch(handleRemoteError);
    }

    return optimisticArticle;
  };

  const updateArticle = (id: string, updates: Partial<Article>) => {
    setArticles(prev => prev.map(article => article.id === id ? { ...article, ...updates } : article));

    if (storageMode === 'mysql') {
      void api.updateArticle(id, updates)
        .then(saved => setArticles(prev => prev.map(article => article.id === id ? saved : article)))
        .catch(handleRemoteError);
    }
  };

  const deleteArticle = (id: string) => {
    setArticles(prev => prev.filter(article => article.id !== id));

    if (storageMode === 'mysql') {
      void api.deleteArticle(id).catch(handleRemoteError);
    }
  };

  const addClient = (client: Omit<Client, 'id'>) => {
    const optimisticClient = { ...client, id: localId() };
    setClients(prev => [...prev, optimisticClient]);

    if (storageMode === 'mysql') {
      void api.createClient(client)
        .then(saved => setClients(prev => prev.map(item => item.id === optimisticClient.id ? saved : item)))
        .catch(handleRemoteError);
    }

    return optimisticClient;
  };

  const updateClient = (id: string, updates: Partial<Client>) => {
    setClients(prev => prev.map(client => client.id === id ? { ...client, ...updates } : client));

    if (storageMode === 'mysql') {
      void api.updateClient(id, updates)
        .then(saved => setClients(prev => prev.map(client => client.id === id ? saved : client)))
        .catch(handleRemoteError);
    }
  };

  const deleteClient = (id: string) => {
    setClients(prev => prev.filter(client => client.id !== id));

    if (storageMode === 'mysql') {
      void api.deleteClient(id).catch(handleRemoteError);
    }
  };

  const addInvoice = (invoice: Omit<Invoice, 'id' | 'invoiceNumber'>) => {
    const invoiceCount = invoices.length + 1;
    const year = new Date().getFullYear();
    const invoiceNumber = `FAC-${year}-${String(invoiceCount).padStart(3, '0')}`;
    const optimisticInvoice = { ...invoice, id: localId(), invoiceNumber };
    setInvoices(prev => [...prev, optimisticInvoice]);

    if (storageMode === 'mysql') {
      void api.createInvoice(invoice)
        .then(saved => setInvoices(prev => prev.map(item => item.id === optimisticInvoice.id ? saved : item)))
        .catch(handleRemoteError);
    }

    return optimisticInvoice;
  };

  const updateInvoice = (id: string, updates: Partial<Invoice>) => {
    setInvoices(prev => prev.map(invoice => invoice.id === id ? { ...invoice, ...updates } : invoice));

    if (storageMode === 'mysql') {
      void api.updateInvoice(id, updates)
        .then(saved => setInvoices(prev => prev.map(invoice => invoice.id === id ? saved : invoice)))
        .catch(handleRemoteError);
    }
  };

  const deleteInvoice = (id: string) => {
    setInvoices(prev => prev.filter(invoice => invoice.id !== id));

    if (storageMode === 'mysql') {
      void api.deleteInvoice(id).catch(handleRemoteError);
    }
  };

  const saveCompanyInfo = (info: CompanyInfo) => {
    setCompanyInfo(info);

    if (storageMode === 'mysql') {
      void api.saveCompanyInfo(info)
        .catch(handleRemoteError);
    }
  };

  const addUser = (user: Omit<User, 'id'>) => {
    const optimisticUser = { ...user, id: Date.now().toString() };
    setUsers(prev => [...prev, optimisticUser]);
    if (storageMode === 'mysql') {
      void api.createUser(user)
        .then(saved => setUsers(prev => prev.map(u => u.id === optimisticUser.id ? saved : u)))
        .catch(handleRemoteError);
    }
    return optimisticUser;
  };

  const updateUser = (id: string, updates: Partial<User>) => {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, ...updates } : u));
    if (storageMode === 'mysql') {
      void api.updateUser(id, updates)
        .then(saved => setUsers(prev => prev.map(u => u.id === id ? saved : u)))
        .catch(handleRemoteError);
    }
  };

  const deleteUser = (id: string) => {
    setUsers(prev => prev.filter(u => u.id !== id));
    if (storageMode === 'mysql') {
      void api.deleteUser(id).catch(handleRemoteError);
    }
  };

  return {
    articles,
    clients,
    invoices,
    companyInfo,
    storageMode,
    isLoading,
    syncError,
    addArticle,
    updateArticle,
    deleteArticle,
    addClient,
    updateClient,
    deleteClient,
    addInvoice,
    updateInvoice,
    deleteInvoice,
    saveCompanyInfo,
    isAuthenticated,
    userRole,
    users,
    addUser,
    updateUser,
    deleteUser,
    login,
    logout,
  };
};