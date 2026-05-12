import React, { useState, useEffect } from 'react';
import { getReceipts, saveReceipts } from '../services/storageService';
import { Receipt } from '../types';
import { toBanglaNumber } from '../utils/banglaUtils';
import { Search, Printer, Trash2, Eye, Calendar, User, ShoppingBag } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function History({ onPrint }: { onPrint: (r: Receipt) => void }) {
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedReceipt, setSelectedReceipt] = useState<Receipt | null>(null);

  useEffect(() => {
    setReceipts(getReceipts());
  }, []);

  const handleDelete = (id: string) => {
    if (window.confirm('আপনি কি নিশ্চিত যে এই রশিদটি মুছে ফেলতে চান? (এটি স্টক পুনরুদ্ধার করবে না)')) {
      const updated = receipts.filter(r => r.id !== id);
      setReceipts(updated);
      saveReceipts(updated);
    }
  };

  const filteredReceipts = receipts.filter(r => 
    r.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.receiptNo.includes(searchTerm) ||
    r.customerMobile.includes(searchTerm)
  ).reverse();

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="রশিদ নং, নাম বা মোবাইল দিয়ে খুঁজুন..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white transition-all text-xs font-bold"
          />
        </div>
      </div>

      {/* Receipts List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredReceipts.map((receipt) => (
          <motion.div
            layout
            key={receipt.id}
            className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-6 hover:shadow-xl transition-all relative group"
          >
            <div className="flex justify-between items-start">
              <div className="space-y-1">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  #{toBanglaNumber(receipt.receiptNo)}
                </span>
                <h4 className="font-black text-lg text-slate-900 group-hover:text-indigo-600 transition-colors uppercase tracking-tight">{receipt.customerName}</h4>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-black text-slate-400 mb-1 flex items-center justify-end gap-1 uppercase">
                  <Calendar size={12} />
                  {new Date(receipt.date).toLocaleDateString('bn-BD')}
                </p>
                <p className="text-xl font-black text-slate-900">{toBanglaNumber(receipt.grandTotal)} ৳</p>
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-slate-50">
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-black text-slate-500 flex items-center gap-2 uppercase tracking-tight">
                  <ShoppingBag size={14} className="text-indigo-400" />
                  {toBanglaNumber(receipt.items.length)} টি আইটেম
                </p>
                {receipt.dueAmount > 0 ? (
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase bg-red-50 text-red-600 border border-red-100">
                    বাকি: {toBanglaNumber(receipt.dueAmount)} ৳
                  </span>
                ) : (
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase bg-green-50 text-green-600 border border-green-100">
                    পরিশোধিত
                  </span>
                )}
              </div>
            </div>

            <div className="pt-4 flex gap-2">
              <button 
                onClick={() => setSelectedReceipt(receipt)}
                className="flex-1 btn-secondary text-[10px] uppercase h-10 tracking-widest"
              >
                <Eye size={16} />
                বিস্তারিত
              </button>
              <button 
                onClick={() => onPrint(receipt)}
                className="btn-secondary px-3 h-10 border-indigo-100 text-indigo-600"
              >
                <Printer size={16} />
              </button>
              <button 
                onClick={() => handleDelete(receipt.id)}
                className="btn-secondary px-3 h-10 text-red-600 hover:bg-red-50 border-red-100"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </motion.div>
        ))}

        {filteredReceipts.length === 0 && (
          <div className="col-span-full py-20 text-center text-gray-400 space-y-4">
             <div className="flex justify-center">
               <History size={48} className="opacity-10" />
             </div>
             <p className="italic">কোন রশিদের ইতিহাস পাওয়া যায়নি</p>
          </div>
        )}
      </div>

      {/* Details Modal */}
      <AnimatePresence>
        {selectedReceipt && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedReceipt(null)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative bg-white w-full max-w-2xl rounded-2xl shadow-xl max-h-[90vh] overflow-hidden flex flex-col"
            >
              <div className="p-6 border-b border-gray-100 flex items-center justify-between shrink-0">
                <h3 className="text-xl font-bold font-bangla">রশিদ নং: #{toBanglaNumber(selectedReceipt.receiptNo)}</h3>
                <button 
                  onClick={() => setSelectedReceipt(null)}
                  className="p-2 hover:bg-gray-100 rounded-lg"
                >
                  <Eye size={20} className="rotate-180" />
                </button>
              </div>
              
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                <div className="grid grid-cols-2 gap-4 text-sm">
                   <div>
                     <p className="text-gray-400 uppercase font-bold text-[10px] tracking-widest mb-1">ক্রেতার তথ্য</p>
                     <p className="font-bold text-lg">{selectedReceipt.customerName}</p>
                     <p className="text-gray-600">{selectedReceipt.customerMobile}</p>
                     <p className="text-gray-600">{selectedReceipt.customerAddress}</p>
                   </div>
                   <div className="text-right">
                     <p className="text-gray-400 uppercase font-bold text-[10px] tracking-widest mb-1">তারিখ</p>
                     <p className="font-medium">{new Date(selectedReceipt.date).toLocaleString('bn-BD')}</p>
                   </div>
                </div>

                <div className="bg-gray-50 rounded-xl overflow-hidden">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="px-4 py-3">পণ্যের নাম</th>
                        <th className="px-4 py-3">দর</th>
                        <th className="px-4 py-3">পরিমাণ</th>
                        <th className="px-4 py-3 text-right">মোট</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedReceipt.items.map((item, idx) => (
                        <tr key={idx} className="border-b border-gray-100 last:border-0">
                          <td className="px-4 py-3">{item.name}</td>
                          <td className="px-4 py-3">{toBanglaNumber(item.price)} ৳</td>
                          <td className="px-4 py-3">{toBanglaNumber(item.quantity)}</td>
                          <td className="px-4 py-3 text-right font-bold">{toBanglaNumber(item.total)} ৳</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="space-y-2 border-t border-gray-100 pt-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">সাবটোটাল</span>
                    <span>{toBanglaNumber(selectedReceipt.subtotal)} ৳</span>
                  </div>
                  {selectedReceipt.vat > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">ভ্যাট</span>
                      <span>{toBanglaNumber(selectedReceipt.vat)} ৳</span>
                    </div>
                  )}
                  {selectedReceipt.discount > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">ডিসকাউন্ট</span>
                      <span>- {toBanglaNumber(selectedReceipt.discount)} ৳</span>
                    </div>
                  )}
                  <div className="flex justify-between font-black text-xl pt-2 border-t border-gray-100">
                    <span>সর্বমোট</span>
                    <span>{toBanglaNumber(selectedReceipt.grandTotal)} ৳</span>
                  </div>
                  <div className="flex justify-between text-sm text-green-600 font-bold">
                    <span>পরিশোধিত</span>
                    <span>{toBanglaNumber(selectedReceipt.paidAmount)} ৳</span>
                  </div>
                  {selectedReceipt.dueAmount > 0 && (
                    <div className="flex justify-between text-sm text-red-600 font-bold bg-red-50 p-2 rounded-lg">
                      <span>বাকি</span>
                      <span>{toBanglaNumber(selectedReceipt.dueAmount)} ৳</span>
                    </div>
                  )}
                </div>

                {selectedReceipt.notes && (
                  <div className="bg-yellow-50 p-4 rounded-xl space-y-1">
                    <p className="text-[10px] font-bold text-yellow-600 uppercase tracking-widest">নোট</p>
                    <p className="text-sm italic text-yellow-800">{selectedReceipt.notes}</p>
                  </div>
                )}
              </div>

              <div className="p-6 border-t border-gray-100 shrink-0 flex gap-4">
                <button 
                  onClick={() => onPrint(selectedReceipt)}
                  className="flex-1 btn-primary flex items-center justify-center gap-2"
                >
                  <Printer size={18} />
                  প্রিন্ট করুন
                </button>
                <button 
                  onClick={() => setSelectedReceipt(null)}
                  className="flex-1 btn-secondary"
                >
                  বন্ধ করুন
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
