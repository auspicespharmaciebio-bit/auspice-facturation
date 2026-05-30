export interface Article {
  id: string;
  name: string;
  description: string;
  price: number;
  unit: string;
}

export interface InvoiceItem {
  articleId: string;
  articleName: string;
  description: string;
  quantity: number;
  unitPrice: number;
  unit: string;
  total: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  clientName: string;
  clientAddress: string;
  clientPhone: string;
  clientEmail: string;
  items: InvoiceItem[];
  total: number;
  date: string;
  dueDate: string;
  status: 'draft' | 'sent' | 'paid' | 'cancelled';
  notes: string;
}

export interface Client {
  id: string;
  name: string;
  address: string;
  phone: string;
  email: string;
}

export interface CompanyInfo {
  name: string;
  address: string;
  phone: string;
  email: string;
  rc: string;
  nif: string;
  website: string;
  subtitle: string;
}

export interface User {
  id: string;
  username: string;
  password: string;
  name: string;
  role: 'admin' | 'caissiere';
}

export interface User {
  id: string;
  username: string;
  password: string;
  name: string;
  role: 'admin' | 'caissiere';
}

