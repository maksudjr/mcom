import React, { useMemo } from 'react';
import { getProducts, getReceipts } from '../services/storageService';
import { toBanglaNumber } from '../utils/banglaUtils';
import { 
  Users, 
  Package, 
  ShoppingCart, 
  TrendingUp, 
  AlertTriangle 
} from 'lucide-react';

export default function Dashboard() {
  const products = getProducts();
  const receipts = getReceipts();

  const stats = useMemo(() => {
    const totalSales = receipts.reduce((acc, r) => acc + r.grandTotal, 0);
    const lowStockCount = products.filter(p => p.stock <= 5).length;
    const totalStockValue = products.reduce((acc, p) => acc + (p.price * p.stock), 0);
    const dailySales = receipts
      .filter(r => new Date(r.date).toDateString() === new Date().toDateString())
      .reduce((acc, r) => acc + r.grandTotal, 0);

    return [
      { label: 'মোট বিক্রয় (আজ)', value: `${toBanglaNumber(dailySales)} ৳`, icon: TrendingUp, color: 'bg-green-50 text-green-600' },
      { label: 'মোট বিক্রয় (আজ পর্যন্ত)', value: `${toBanglaNumber(totalSales)} ৳`, icon: ShoppingCart, color: 'bg-blue-50 text-blue-600' },
      { label: 'মোট আইটেম', value: toBanglaNumber(products.length), icon: Package, color: 'bg-indigo-50 text-indigo-600' },
      { label: 'স্টক ভ্যালু', value: `${toBanglaNumber(totalStockValue)} ৳`, icon: ShoppingCart, color: 'bg-orange-50 text-orange-600' },
      { label: 'লো স্টক অ্যালার্ট', value: toBanglaNumber(lowStockCount), icon: AlertTriangle, color: 'bg-red-50 text-red-600', alert: lowStockCount > 0 },
    ];
  }, [products, receipts]);

  return (
    <div className="space-y-8">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-6">
        {stats.map((stat, idx) => (
          <div key={idx} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all group">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110 ${stat.color}`}>
              <stat.icon size={24} />
            </div>
            <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-1">{stat.label}</p>
            <p className={`text-2xl font-black ${stat.alert ? 'text-red-600 animate-pulse' : 'text-slate-900'}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Bento Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Recent Receipts - Bento Large */}
        <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <h3 className="font-black text-slate-900 uppercase tracking-tight text-sm">সাম্প্রতিক মেমো রশিদসমূহ</h3>
            <button className="text-[10px] font-black text-indigo-600 uppercase hover:underline">সব মেমো দেখুন</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50 text-[10px] text-slate-500 uppercase font-black tracking-widest">
                  <th className="px-6 py-4">মেমো নং</th>
                  <th className="px-6 py-4">গ্রাহকের নাম</th>
                  <th className="px-6 py-4 text-right">মোট টাকা</th>
                  <th className="px-6 py-4 text-center">অবস্থা</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {receipts.slice(-5).reverse().map((r, i) => (
                  <tr key={i} className="hover:bg-slate-50 transition-colors cursor-pointer group">
                    <td className="px-6 py-4 text-xs font-bold text-slate-500">#{toBanglaNumber(r.receiptNo)}</td>
                    <td className="px-6 py-4 text-sm font-bold text-slate-900 group-hover:text-indigo-600">{r.customerName}</td>
                    <td className="px-6 py-4 text-sm font-black text-right">{toBanglaNumber(r.grandTotal)} ৳</td>
                    <td className="px-6 py-4 text-center">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase ${r.dueAmount > 0 ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
                        {r.dueAmount > 0 ? 'বাকি' : 'পরিশোধিত'}
                      </span>
                    </td>
                  </tr>
                ))}
                {receipts.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-slate-400 text-sm font-medium italic">
                      এখনো কোন মেমো তৈরি করা হয়নি
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Low Stock Items - Bento Small */}
        <div className="lg:col-span-4 bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <h3 className="font-black text-slate-900 uppercase tracking-tight text-sm">স্টক ইনভেন্টরি এলার্ট</h3>
          </div>
          <div className="p-6 space-y-4 flex-1">
            {products.filter(p => p.stock <= 5).slice(0, 5).map((p, i) => (
              <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 group hover:border-red-200 transition-all">
                <div className="space-y-1">
                  <p className="text-sm font-bold text-slate-900">{p.name}</p>
                  <p className="text-[10px] font-black text-slate-400 uppercase">{p.category}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-black text-red-600">{toBanglaNumber(p.stock)} {p.unit}</p>
                  <span className="text-[8px] font-black text-red-400 uppercase tracking-tighter animate-pulse">রি-স্টক করুন</span>
                </div>
              </div>
            ))}
            {products.filter(p => p.stock <= 5).length === 0 && (
              <div className="flex flex-col items-center justify-center h-full text-center space-y-2 py-12">
                <div className="w-12 h-12 bg-green-50 text-green-600 rounded-full flex items-center justify-center">
                  <CheckCircle2 size={24} />
                </div>
                <p className="text-sm font-bold text-slate-400">স্টক নিয়ে কোন চিন্তা নেই</p>
              </div>
            )}
          </div>
          <div className="p-4 border-t border-slate-100 bg-slate-50/50 text-center">
             <button className="text-[10px] font-black text-slate-400 uppercase hover:text-slate-900">ইনভেন্টরি রিপোর্ট দেখুন</button>
          </div>
        </div>
      </div>
    </div>
  );
}
