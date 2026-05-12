import React from 'react';
import { Receipt, BusinessSettings } from '../types';
import { toBanglaNumber, toBanglaWords } from '../utils/banglaUtils';
import { getSettings } from '../services/storageService';

interface PrintViewProps {
  receipt: Receipt | null;
}

export default function PrintView({ receipt }: PrintViewProps) {
  const settings = getSettings();
  if (!receipt) return null;

  return (
    <div className="hidden print:block fixed inset-0 bg-white z-[9999] p-8 font-bangla text-black print-area">
      <div className="max-w-[1000px] mx-auto border-2 border-black p-8 relative min-h-[1200px] flex flex-col">
        {/* Header */}
        <div className="text-center space-y-2 mb-8">
          <p className="text-sm font-medium">বিসমিল্লাহির রাহমানির রাহিম</p>
          <h1 className="text-6xl font-black tracking-tighter uppercase mb-2">মাকসুদ কম্পিউটার্স</h1>
          <div className="inline-block bg-black text-white px-4 py-1 rounded-md text-lg font-bold">
            প্রোঃ মোঃ মাকসুদুর রহমান
          </div>
          <p className="text-lg font-bold">{settings.address}</p>
          <p className="text-lg">মোবাইল নং: {toBanglaNumber(settings.mobile.split(',')[0])}, {toBanglaNumber(settings.mobile.split(',')[1] || '')}</p>
          <p className="text-lg">ইমেইল: {settings.email}</p>
          <div className="w-full h-0.5 bg-black mt-4" />
        </div>

        {/* Receipt Info */}
        <div className="flex justify-between items-end mb-6">
          <div className="space-y-4 flex-1">
            <div className="flex items-center gap-2">
              <span className="text-xl font-bold">রশিদ নং:</span>
              <span className="border-b border-dotted border-black flex-1 text-xl">{toBanglaNumber(receipt.receiptNo)}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-bold">নাম:</span>
              <span className="border-b border-dotted border-black flex-1 text-xl px-2">{receipt.customerName}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-bold">ঠিকানা:</span>
              <span className="border-b border-dotted border-black flex-1 text-xl px-2">{receipt.customerAddress}</span>
            </div>
          </div>
          <div className="w-64 ml-8 flex items-center gap-2">
             <span className="text-xl font-bold">তারিখ:</span>
             <span className="border-b border-dotted border-black flex-1 text-xl text-center">
               {new Date(receipt.date).toLocaleDateString('bn-BD')}
             </span>
          </div>
        </div>

        {/* Product Table */}
        <div className="flex-1">
          <table className="w-full border-collapse border-2 border-black border-r-0 border-l-0">
            <thead>
              <tr className="bg-black text-white text-xl">
                <th className="border-r border-white py-2 w-16">ক্রঃ নং</th>
                <th className="border-r border-white py-2 text-left px-4">পণ্যের নাম</th>
                <th className="border-r border-white py-2 w-32">দর</th>
                <th className="border-r border-white py-2 w-28">পরিমাণ</th>
                <th className="py-2 w-40">সর্বমোট</th>
              </tr>
            </thead>
            <tbody className="text-xl">
              {receipt.items.map((item, idx) => (
                <tr key={idx} className="h-12">
                  <td className="border-r border-black text-center">{toBanglaNumber(idx + 1)}</td>
                  <td className="border-r border-black px-4">{item.name}</td>
                  <td className="border-r border-black text-center">{toBanglaNumber(item.price)}</td>
                  <td className="border-r border-black text-center">{toBanglaNumber(item.quantity)}</td>
                  <td className="text-center font-bold">{toBanglaNumber(item.total)}</td>
                </tr>
              ))}
              {/* Fill gap */}
              {[...Array(Math.max(0, 15 - receipt.items.length))].map((_, i) => (
                 <tr key={i} className="h-12">
                    <td className="border-r border-black"></td>
                    <td className="border-r border-black"></td>
                    <td className="border-r border-black"></td>
                    <td className="border-r border-black"></td>
                    <td></td>
                 </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div className="mt-4 space-y-4">
          <div className="flex justify-end pr-4">
            <div className="flex items-center gap-4 text-2xl font-bold">
               <span>সর্বমোট:</span>
               <span className="border-b-2 border-black min-w-[200px] text-right">
                 {toBanglaNumber(receipt.grandTotal)} ৳
               </span>
            </div>
          </div>
          
          <div className="flex items-start gap-4">
            <span className="text-xl font-bold whitespace-nowrap">কথায়:</span>
            <span className="text-xl italic border-b border-dotted border-black flex-1">
              {toBanglaWords(receipt.grandTotal)}
            </span>
          </div>

          <div className="flex justify-between mt-24 pt-12">
             <div className="w-64 border-t border-black text-center text-xl font-bold pt-2">
               ক্রেতার স্বাক্ষর
             </div>
             <div className="w-64 border-t border-black text-center text-xl font-bold pt-2">
               বিক্রেতার স্বাক্ষর
             </div>
          </div>
        </div>

        {/* Watermark */}
        <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none -rotate-15 select-none">
           <h1 className="text-[180px] font-black uppercase text-center leading-none">মাকসুদ<br/>কম্পিউটার্স</h1>
        </div>
      </div>
    </div>
  );
}
