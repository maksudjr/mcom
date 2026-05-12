export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  unit: string;
  image?: string;
}

export interface ReceiptItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  total: number;
}

export interface Receipt {
  id: string;
  receiptNo: string;
  date: string;
  customerName: string;
  customerAddress: string;
  customerMobile: string;
  items: ReceiptItem[];
  subtotal: number;
  discount: number;
  vat: number;
  grandTotal: number;
  paidAmount: number;
  dueAmount: number;
  notes: string;
}

export interface BusinessSettings {
  name: string;
  owner: string;
  address: string;
  mobile: string;
  email: string;
  logo?: string;
  vatRate: number;
  footerNote: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  username: string;
}
