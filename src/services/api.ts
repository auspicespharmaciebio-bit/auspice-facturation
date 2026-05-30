import type { Article, Client, Invoice, CompanyInfo, User } from '../types';

const viteEnv = (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env;
const API_BASE_URL = (viteEnv?.VITE_API_URL || 'http://localhost:4000/api').replace(/\/$/, '');

type InvoicePayload = Omit<Invoice, 'id' | 'invoiceNumber'>;

const request = async <T>(path: string, options: RequestInit = {}): Promise<T> => {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(body || `Erreur API ${response.status}`);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
};

export const api = {
  health: () => request<{ ok: boolean; database: string }>('/health'),

  getArticles: () => request<Article[]>('/articles'),
  createArticle: (article: Omit<Article, 'id'>) => request<Article>('/articles', {
    method: 'POST',
    body: JSON.stringify(article),
  }),
  updateArticle: (id: string, updates: Partial<Article>) => request<Article>(`/articles/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  }),
  deleteArticle: (id: string) => request<void>(`/articles/${id}`, { method: 'DELETE' }),

  getClients: () => request<Client[]>('/clients'),
  createClient: (client: Omit<Client, 'id'>) => request<Client>('/clients', {
    method: 'POST',
    body: JSON.stringify(client),
  }),
  updateClient: (id: string, updates: Partial<Client>) => request<Client>(`/clients/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  }),
  deleteClient: (id: string) => request<void>(`/clients/${id}`, { method: 'DELETE' }),

  getInvoices: () => request<Invoice[]>('/invoices'),
  createInvoice: (invoice: InvoicePayload) => request<Invoice>('/invoices', {
    method: 'POST',
    body: JSON.stringify(invoice),
  }),
  updateInvoice: (id: string, updates: Partial<Invoice>) => request<Invoice>(`/invoices/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  }),
  deleteInvoice: (id: string) => request<void>(`/invoices/${id}`, { method: 'DELETE' }),

  getCompanyInfo: () => request<CompanyInfo>('/company'),
  saveCompanyInfo: (info: CompanyInfo) => request<CompanyInfo>('/company', {
    method: 'PUT',
    body: JSON.stringify(info),
  }),

  login: (username: string, password: string) => request<{ success: boolean; token: string; user: { id: string; username: string; name: string; role: 'admin' | 'caissiere' } }>('/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  }),

  getUsers: () => request<User[]>('/users'),
  createUser: (user: Omit<User, 'id'>) => request<User>('/users', {
    method: 'POST',
    body: JSON.stringify(user),
  }),
  updateUser: (id: string, updates: Partial<User>) => request<User>(`/users/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  }),
  deleteUser: (id: string) => request<void>(`/users/${id}`, { method: 'DELETE' }),
};

export const getApiBaseUrl = () => API_BASE_URL;