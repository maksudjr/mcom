import React, { useState, useEffect, useMemo } from 'react';
import { getProducts, getReceipts, saveReceipts, saveProducts, getSettings, getNextInvoiceNumber } from '../services/storageService';
import { Product, Receipt, ReceiptItem } from '../types';
import { toBanglaNumber, toBanglaWords } from '../utils/banglaUtils';
import { 
  Plus, 
  Trash2, 
  Printer, 
  Save, 
  User, 
  Phone, 
  MapPin, 
  Search,
  ShoppingCart,
  CheckCircle2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function ReceiptGenerator({ onPrint }: { onPrint: (r: Receipt) => void }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const settings = getSettings();

  const [customerName, setCustomerName] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [customerMobile, setCustomerMobile] = useState('');
  const [selectedItems, setSelectedItems] = useState<ReceiptItem[]>([]);
  const [discount, setDiscount] = useState(0);
  const [paidAmount, setPaidAmount] = useState(0);
  const [notes, setNotes] = useState('');
  
  const [searchTerm, setSearchTerm] = useState('');
  const [showProductSearch, setShowProductSearch] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    setProducts(getProducts());
    setReceipts(getReceipts());
  }, []);

  const filteredProducts = useMemo(() => {
    return products.filter(p => 
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.category.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [products, searchTerm]);

  const subtotal = useMemo(() => {
    return selectedItems.reduce((acc, item) => acc + item.total, 0);
  }, [selectedItems]);

  const vatAmount = useMemo(() => {
    return (subtotal * settings.vatRate) / 100;
  }, [subtotal, settings.vatRate]);

  const grandTotal = useMemo(() => {
    return subtotal + vatAmount - discount;
  }, [subtotal, vatAmount, discount]);

  const dueAmount = useMemo(() => {
    return Math.max(0, grandTotal - paidAmount);
  }, [grandTotal, paidAmount]);

  const addItem = (product: Product) => {
    const existing = selectedItems.find(i => i.id === product.id);
    if (existing) {
      if (existing.quantity >= product.stock) {
        alert('দুঃখিত, স্টক সীমাবদ্ধ!');
        return;
      }
      setSelectedItems(selectedItems.map(i => 
        i.id === product.id ? { ...i, quantity: i.quantity + 1, total: (i.quantity + 1) * i.price } : i
      ));
    } else {
      if (product.stock <= 0) {
        alert('দুঃখিত, স্টক নেই!');
        return;
      }
      setSelectedItems([...selectedItems, {
        id: product.id,
        name: product.name,
        price: product.price,
        quantity: 1,
        total: product.price
      }]);
    }
    setSearchTerm('');
    setShowProductSearch(false);
  };

  const removeItem = (id: string) => {
    setSelectedItems(selectedItems.filter(i => i.id !== id));
  };

  const updateQuantity = (id: string, q: number) => {
    const product = products.find(p => p.id === id);
    if (!product) return;
    
    if (q > product.stock) {
      alert('দুঃখিত, স্টক সীমাবদ্ধ!');
      return;
    }
    
    if (q <= 0) {
      removeItem(id);
      return;
    }

    setSelectedItems(selectedItems.map(i => 
      i.id === id ? { ...i, quantity: q, total: q * i.price } : i
    ));
  };

  const handleSaveAndPrint = (shouldPrint = false) => {
    if (!customerName || selectedItems.length === 0) {
      alert('অনুগ্রহ করে ক্রেতার নাম এবং অন্তত একটি পণ্য যোগ করুন।');
      return;
    }

    const receiptNo = getNextInvoiceNumber();
    const newReceipt: Receipt = {
      id: Date.now().toString(),
      receiptNo,
      date: new Date().toISOString(),
      customerName,
      customerAddress,
      customerMobile,
      items: selectedItems,
      subtotal,
      discount,
      vat: vatAmount,
      grandTotal,
      paidAmount,
      dueAmount,
      notes
    };

    // Save Receipt
    const updatedReceipts = [...receipts, newReceipt];
    saveReceipts(updatedReceipts);
    setReceipts(updatedReceipts);

    // Update Inventory
    const updatedProducts = products.map(p => {
      const soldItem = selectedItems.find(si => si.id === p.id);
      if (soldItem) {
        return { ...p, stock: p.stock - soldItem.quantity };
      }
      return p;
    });
    saveProducts(updatedProducts);
    setProducts(updatedProducts);

    setIsSuccess(true);
    setTimeout(() => setIsSuccess(false), 3000);

    if (shouldPrint) {
      onPrint(newReceipt);
    }

    // Reset Form
    setCustomerName('');
    setCustomerAddress('');
    setCustomerMobile('');
    setSelectedItems([]);
    setDiscount(0);
    setPaidAmount(0);
    setNotes('');
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
      {/* Input Section */}
      <div className="xl:col-span-2 space-y-6">
        {/* Customer Info Card */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="font-black text-slate-900 uppercase tracking-tight text-sm flex items-center gap-2 mb-4">
            <User size={18} className="text-indigo-600" />
            ক্রেতার তথ্য
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input
                type="text"
                placeholder="ক্রেতার নাম"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-600 outline-none transition-all text-sm font-bold"
              />
            </div>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input
                type="text"
                placeholder="মোবাইল নম্বর"
                value={customerMobile}
                onChange={(e) => setCustomerMobile(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-600 outline-none transition-all text-sm font-bold"
              />
            </div>
            <div className="relative md:col-span-2">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input
                type="text"
                placeholder="ঠিকানা"
                value={customerAddress}
                onChange={(e) => setCustomerAddress(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-600 outline-none transition-all text-sm font-bold"
              />
            </div>
          </div>
        </div>

        {/* Product Selection Card */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden min-h-[400px] flex flex-col">
          <div className="p-6 border-b border-slate-100 space-y-4 bg-slate-50/50">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <h3 className="font-black text-slate-900 uppercase tracking-tight text-sm flex items-center gap-2">
                <ShoppingCart size={18} className="text-indigo-600" />
                পণ্য নির্বাচন করুন
              </h3>
              <div className="relative w-full md:w-80">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input
                  type="text"
                  placeholder="পণ্য খুঁজুন..."
                  value={searchTerm}
                  onFocus={() => setShowProductSearch(true)}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-2xl outline-none text-xs font-bold focus:ring-2 focus:ring-indigo-600 transition-all shadow-sm"
                />
                
                <AnimatePresence>
                  {showProductSearch && (searchTerm.length > 0 || filteredProducts.length > 0) && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="absolute top-full left-0 right-0 mt-3 bg-white border border-slate-200 shadow-2xl rounded-2xl max-h-80 overflow-y-auto z-50 p-2"
                    >
                      {filteredProducts.map(p => (
                        <button
                          key={p.id}
                          onClick={() => addItem(p)}
                          disabled={p.stock <= 0}
                          className="w-full text-left p-3 hover:bg-slate-50 rounded-xl flex items-center justify-between transition-colors disabled:opacity-50 group"
                        >
                          <div>
                            <p className="text-sm font-bold text-slate-900 group-hover:text-indigo-600">{p.name}</p>
                            <p className="text-[10px] font-black text-slate-400 uppercase">{toBanglaNumber(p.price)} ৳ | স্টক: {toBanglaNumber(p.stock)}</p>
                          </div>
                          <Plus size={16} className="text-slate-300 group-hover:text-indigo-600" />
                        </button>
                      ))}
                      {filteredProducts.length === 0 && (
                        <div className="p-8 text-center space-y-2">
                          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">কোন পণ্য পাওয়া যায়নি</p>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50/50 text-[10px] text-slate-500 uppercase font-black tracking-widest">
                  <th className="px-6 py-4 w-16">ক্রঃ নং</th>
                  <th className="px-6 py-4"> পণ্যের নাম </th>
                  <th className="px-6 py-4"> মূল্য </th>
                  <th className="px-6 py-4"> পরিমাণ </th>
                  <th className="px-6 py-4"> সর্বমোট </th>
                  <th className="px-6 py-4 text-right">#</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {selectedItems.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 text-xs font-black text-slate-400">{toBanglaNumber(idx + 1)}</td>
                    <td className="px-6 py-4 text-sm font-bold text-slate-900">{item.name}</td>
                    <td className="px-6 py-4 text-sm font-black">{toBanglaNumber(item.price)} ৳</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl w-fit">
                        <button 
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="w-8 h-8 flex items-center justify-center bg-white border border-slate-200 rounded-lg hover:bg-slate-50 shadow-sm text-lg font-bold"
                        >
                          -
                        </button>
                        <span className="w-10 text-center text-xs font-black">{toBanglaNumber(item.quantity)}</span>
                        <button 
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="w-8 h-8 flex items-center justify-center bg-white border border-slate-200 rounded-lg hover:bg-slate-50 shadow-sm text-lg font-bold"
                        >
                          +
                        </button>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm font-black text-indigo-600">{toBanglaNumber(item.total)} ৳</td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => removeItem(item.id)}
                        className="p-2 text-slate-300 hover:text-red-600 transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
                {selectedItems.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-32 text-center">
                      <div className="flex flex-col items-center gap-2 text-slate-300">
                        <ShoppingCart size={48} className="mb-2 opacity-20" />
                        <p className="text-sm font-black uppercase tracking-widest">কোন পণ্য যোগ করা হয়নি</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          
          <div className="p-6 bg-slate-50/50 border-t border-slate-100">
            <textarea
              placeholder="অতিরিক্ত নোট..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full p-6 bg-white border border-slate-200 rounded-2xl outline-none text-xs font-bold min-h-[100px] focus:ring-2 focus:ring-indigo-600 shadow-sm transition-all"
            />
          </div>
        </div>
      </div>

      {/* Summary Section */}
      <div className="xl:col-span-1 space-y-6 shrink-0">
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-8 h-fit sticky top-6">
          <h3 className="font-black text-slate-900 uppercase tracking-tight text-sm flex items-center gap-2 border-b border-slate-100 pb-4">
            <ShoppingCart size={18} className="text-indigo-600" />
            পেমেন্ট সামারি
          </h3>
          
          <div className="space-y-6">
            <div className="flex justify-between text-xs font-black text-slate-500 uppercase tracking-widest">
              <span>সাবটোটাল</span>
              <span className="text-slate-900">{toBanglaNumber(subtotal)} ৳</span>
            </div>
            {vatAmount > 0 && (
              <div className="flex justify-between text-xs font-black text-slate-500 uppercase tracking-widest">
                <span>ভ্যাট ({toBanglaNumber(settings.vatRate)}%)</span>
                <span className="text-slate-900">{toBanglaNumber(vatAmount)} ৳</span>
              </div>
            )}
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-slate-500 uppercase tracking-widest">ডিসকাউন্ট</span>
              <div className="relative">
                <input
                  type="number"
                  min="0"
                  value={discount}
                  onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
                  className="w-28 px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-right font-black focus:outline-none focus:ring-2 focus:ring-indigo-600 transition-all text-sm"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-black text-slate-400">৳</span>
              </div>
            </div>
            
            <div className="h-px bg-slate-100" />
            
            <div className="bg-indigo-600 text-white p-6 rounded-2xl shadow-lg transform hover:scale-[1.02] transition-all">
              <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-80 mb-1">সর্বমোট টাকা</p>
              <div className="flex items-baseline justify-between">
                <h4 className="text-3xl font-black">{toBanglaNumber(grandTotal)}</h4>
                <span className="text-xl font-bold">৳</span>
              </div>
            </div>
            
            <div className="space-y-4 pt-4">
               <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">জমার পরিমাণ (পরিশোধ)</label>
                  <div className="relative">
                    <input
                      type="number"
                      min="0"
                      value={paidAmount}
                      onChange={(e) => setPaidAmount(parseFloat(e.target.value) || 0)}
                      className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-black text-2xl focus:outline-none focus:ring-2 focus:ring-green-500 transition-all shadow-inner"
                    />
                    <span className="absolute right-6 top-1/2 -translate-y-1/2 text-lg font-black text-slate-300">৳</span>
                  </div>
               </div>
               <div className="flex justify-between px-2 items-center">
                 <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">বাকি টাকা</span>
                 <span className={`text-xl font-black ${dueAmount > 0 ? 'text-red-600' : 'text-green-600'}`}>
                   {toBanglaNumber(dueAmount)} ৳
                 </span>
               </div>
            </div>
          </div>

          <div className="space-y-4 pt-6">
            <AnimatePresence>
              {isSuccess && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: 20 }}
                  className="bg-green-600 text-white p-4 rounded-2xl flex items-center justify-center gap-3 text-sm font-black shadow-lg shadow-green-200"
                >
                  <CheckCircle2 size={20} />
                  রশিদ সংরক্ষিত হয়েছে!
                </motion.div>
              )}
            </AnimatePresence>

            <button
              onClick={() => handleSaveAndPrint(false)}
              className="w-full bg-slate-900 text-white rounded-2xl h-14 font-black uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-slate-800 transition-all shadow-lg active:scale-95 text-xs"
            >
              <Save size={18} />
              শুধুমাত্র সেভ করুন
            </button>
            <button
              onClick={() => handleSaveAndPrint(true)}
              className="w-full bg-white border-2 border-indigo-600 text-indigo-600 rounded-2xl h-14 font-black uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-indigo-50 transition-all active:scale-95 text-xs shadow-md shadow-indigo-100"
            >
              <Printer size={18} />
              সেভ এবং প্রিন্ট করুন
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
