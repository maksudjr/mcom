import { Product, Receipt, BusinessSettings } from '../types';

const STORAGE_KEYS = {
  PRODUCTS: 'maksud_computers_products',
  RECEIPTS: 'maksud_computers_receipts',
  SETTINGS: 'maksud_computers_settings',
  AUTH: 'maksud_computers_auth',
  INVOICE_COUNTER: 'maksud_computers_invoice_counter',
};

export const getProducts = (): Product[] => {
  const data = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
  return data ? JSON.parse(data) : [];
};

export const saveProducts = (products: Product[]) => {
  localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
};

export const getReceipts = (): Receipt[] => {
  const data = localStorage.getItem(STORAGE_KEYS.RECEIPTS);
  return data ? JSON.parse(data) : [];
};

export const saveReceipts = (receipts: Receipt[]) => {
  localStorage.setItem(STORAGE_KEYS.RECEIPTS, JSON.stringify(receipts));
};

export const getSettings = (): BusinessSettings => {
  const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
  return data ? JSON.parse(data) : {
    name: 'মাকসুদ কম্পিউটার্স',
    owner: 'প্রোঃ মোঃ মাকসুদুর রহমান',
    address: 'নন্দিনা রোড, নরন্দি, সদর, জামালপুর।',
    mobile: '01638719161, 01622638268',
    email: 'maksudjr2020@gmail.com',
    vatRate: 0,
    footerNote: 'আমাদের ওপর আস্থা রাখার জন্য ধন্যবাদ।',
  };
};

export const saveSettings = (settings: BusinessSettings) => {
  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
};

export const getNextInvoiceNumber = (): string => {
  const current = localStorage.getItem(STORAGE_KEYS.INVOICE_COUNTER);
  const next = current ? parseInt(current) + 1 : 1;
  localStorage.setItem(STORAGE_KEYS.INVOICE_COUNTER, next.toString());
  return next.toString().padStart(6, '0');
};

export const logout = () => {
  localStorage.removeItem(STORAGE_KEYS.AUTH);
};
