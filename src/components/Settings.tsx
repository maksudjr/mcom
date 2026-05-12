import React, { useState, useEffect } from 'react';
import { getSettings, saveSettings, getProducts, getReceipts, saveProducts, saveReceipts } from '../services/storageService';
import { BusinessSettings } from '../types';
import { 
  Building2, 
  Save, 
  Download, 
  Upload, 
  RefreshCcw, 
  CheckCircle2,
  Lock,
  Mail,
  Phone,
  MapPin,
  Percent,
  FileText
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function Settings() {
  const [settings, setSettings] = useState<BusinessSettings>(getSettings());
  const [isSaved, setIsSaved] = useState(false);
  const [passwordForm, setPasswordForm] = useState({ old: '', new: '', confirm: '' });

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    saveSettings(settings);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  const exportData = () => {
    const data = {
      products: getProducts(),
      receipts: getReceipts(),
      settings: getSettings(),
      exportDate: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `maksud_computers_backup_${new Date().toLocaleDateString()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        if (data.products && data.receipts && data.settings) {
          if (confirm('আপনি কি নিশ্চিত যে আপনি এই ব্যাকআপটি ইম্পোর্ট করতে চান? বর্তমান ডাটা মুছে যাবে।')) {
            saveProducts(data.products);
            saveReceipts(data.receipts);
            saveSettings(data.settings);
            window.location.reload();
          }
        } else {
          alert('ভুল ব্যাকআপ ফাইল ফরম্যাট!');
        }
      } catch (err) {
        alert('ফাইল পড়তে সমস্যা হয়েছে!');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      {/* Business Info */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-100 bg-gray-50/50">
          <h3 className="text-lg font-bold flex items-center gap-2">
            <Building2 size={20} className="text-gray-400" />
            ব্যবসার তথ্য সংশোধন
          </h3>
        </div>
        <form onSubmit={handleSaveSettings} className="p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-400 uppercase">প্রতিষ্ঠানের নাম</label>
              <div className="relative">
                <Building2 size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={settings.name}
                  onChange={(e) => setSettings({ ...settings, name: e.target.value })}
                  className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-black outline-none transition-all"
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-400 uppercase">প্রোপ্রাইটর / মালিকের নাম</label>
              <div className="relative">
                <input
                  type="text"
                  value={settings.owner}
                  onChange={(e) => setSettings({ ...settings, owner: e.target.value })}
                  className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-black outline-none transition-all"
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-400 uppercase">মোবাইল নম্বর</label>
              <div className="relative">
                <Phone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={settings.mobile}
                  onChange={(e) => setSettings({ ...settings, mobile: e.target.value })}
                  className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-black outline-none transition-all"
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-400 uppercase">ইমেইল</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="email"
                  value={settings.email}
                  onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                  className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-black outline-none transition-all"
                />
              </div>
            </div>
            <div className="md:col-span-2 space-y-1">
              <label className="text-xs font-bold text-gray-400 uppercase">ঠিকানা</label>
              <div className="relative">
                <MapPin size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={settings.address}
                  onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                  className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-black outline-none transition-all"
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-400 uppercase">ভ্যাট হার (%)</label>
              <div className="relative">
                <Percent size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="number"
                  value={settings.vatRate}
                  onChange={(e) => setSettings({ ...settings, vatRate: parseFloat(e.target.value) || 0 })}
                  className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-black outline-none transition-all"
                />
              </div>
            </div>
            <div className="md:col-span-2 space-y-1">
              <label className="text-xs font-bold text-gray-400 uppercase">ফুটার নোট (রশিদের নিচে দেখাবে)</label>
              <div className="relative">
                <FileText size={16} className="absolute left-3 top-3 text-gray-400" />
                <textarea
                  value={settings.footerNote}
                  onChange={(e) => setSettings({ ...settings, footerNote: e.target.value })}
                  className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-black outline-none transition-all min-h-[80px]"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 pt-4">
            <button type="submit" className="flex-1 btn-primary flex items-center justify-center gap-2 py-3">
              <Save size={20} />
              পরিবর্তন সংরক্ষণ করুন
            </button>
            <AnimatePresence>
              {isSaved && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center gap-2 text-green-600 font-bold"
                >
                  <CheckCircle2 size={24} />
                  সেভ হয়েছে!
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </form>
      </div>

      {/* Backup & Restore */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Change Password Card */}
        <div className="bg-white p-8 rounded-2xl border border-gray-200 shadow-sm space-y-4">
          <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center mb-4">
            <Lock size={24} />
          </div>
          <h3 className="text-lg font-bold">পাসওয়ার্ড পরিবর্তন</h3>
          <p className="text-sm text-gray-500">নিরাপত্তার জন্য আপনার অ্যাডমিন পাসওয়ার্ড পরিবর্তন করুন।</p>
          <div className="space-y-4">
             <input type="password" placeholder="পুরানো পাসওয়ার্ড" className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white outline-none" />
             <input type="password" placeholder="নতুন পাসওয়ার্ড" className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white outline-none" />
             <button className="w-full btn-secondary text-sm font-bold py-2">আপডেট করুন</button>
             <p className="text-[10px] text-gray-400 font-medium">* বর্তমানে এটি একটি ডেমো সিস্টেম। পাসওয়ার্ড ডিফল্ট ভাবেই থাকবে।</p>
          </div>
        </div>

        <div className="bg-white p-8 rounded-2xl border border-gray-200 shadow-sm space-y-4">
          <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center mb-4">
            <Download size={24} />
          </div>
          <h3 className="text-lg font-bold">ডাটা ব্যাকআপ</h3>
          <p className="text-sm text-gray-500">আপনার সমস্ত ডাটা একটি ফাইল হিসেবে ডাউনলোড করে রাখুন। পরবর্তীতে এটি ব্যবহার করতে পারবেন।</p>
          <button 
            onClick={exportData}
            className="w-full btn-secondary flex items-center justify-center gap-2 py-3"
          >
            <Download size={18} />
            ব্যাকআপ ডাউনলোড করুন
          </button>
        </div>

        <div className="bg-white p-8 rounded-2xl border border-gray-200 shadow-sm space-y-4 relative">
          <div className="w-12 h-12 bg-orange-50 text-orange-600 rounded-xl flex items-center justify-center mb-4">
            <Upload size={24} />
          </div>
          <h3 className="text-lg font-bold">ডাটা রিস্টোর</h3>
          <p className="text-sm text-gray-500">আগে ডাউনলোড করা ব্যাকআপ ফাইল থেকে সমস্ত ডাটা পুনরায় ফিরে পেতে ফাইলটি সিলেক্ট করুন।</p>
          <label className="w-full btn-secondary flex items-center justify-center gap-2 py-3 cursor-pointer">
            <Upload size={18} />
            ফাইল সিলেক্ট করুন
            <input type="file" onChange={importData} className="hidden" accept=".json" />
          </label>
        </div>
      </div>

      {/* Dangerous Zone */}
      <div className="bg-red-50 p-8 rounded-2xl border border-red-100 space-y-4">
        <h3 className="text-lg font-bold text-red-600">বিপজ্জনক এলাকা</h3>
        <p className="text-sm text-red-500">সাফ করুন সমস্ত ডাটা। এটি অমোচনীয় এবং সমস্ত রশিদ ও পণ্য ডিলিট করে দেবে!</p>
        <button 
          onClick={() => {
            if (confirm('আপনি কি নিশ্চিত যে আপনি সমস্ত ডাটা ডিলিট করতে চান? এটি আর ফিরে পাওয়া যাবে না!')) {
              localStorage.clear();
              window.location.reload();
            }
          }}
          className="bg-red-600 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-red-700 transition-colors"
        >
          <RefreshCcw size={18} />
          ফ্যাক্টরি রিসেট করুন
        </button>
      </div>
    </div>
  );
}
