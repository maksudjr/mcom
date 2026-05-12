import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { 
  LayoutDashboard, 
  Package, 
  ReceiptText, 
  History, 
  Settings, 
  LogOut,
  Menu,
  X,
  User
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function Layout({ children, activeTab, setActiveTab }: LayoutProps) {
  const { auth, logout } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const menuItems = [
    { id: 'dashboard', label: 'ড্যাশবোর্ড', icon: LayoutDashboard },
    { id: 'inventory', label: 'ইনভেন্টরি', icon: Package },
    { id: 'generator', label: 'রশিদ তৈরী', icon: ReceiptText },
    { id: 'history', label: 'ইতিহাস', icon: History },
    { id: 'settings', label: 'সেটিংস', icon: Settings },
  ];

  return (
    <div className="flex min-h-screen bg-slate-50 overflow-hidden text-slate-800">
      {/* Sidebar Overlay for Mobile */}
      <AnimatePresence>
        {!isSidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsSidebarOpen(true)}
            className="fixed inset-0 bg-slate-900/40 z-20 md:hidden backdrop-blur-sm"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        animate={{ width: isSidebarOpen ? 280 : 0 }}
        className="bg-slate-900 text-slate-300 relative z-30 flex flex-col h-screen border-r border-slate-800 shadow-2xl"
      >
        <div className="p-6 border-b border-slate-800">
          {isSidebarOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col"
            >
              <h1 className="text-xl font-bold text-white truncate">মাকসুদ কম্পিউটার্স</h1>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">ম্যানেজমেন্ট সিস্টেম v2.0</p>
            </motion.div>
          )}
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 hover:bg-slate-800 rounded-lg md:hidden text-slate-400 absolute right-4 top-6"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          {isSidebarOpen && menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-6 py-3.5 rounded-xl transition-all font-bold ${
                activeTab === item.id 
                  ? 'bg-indigo-600 text-white shadow-lg border-r-4 border-indigo-400' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <item.icon size={18} />
              <span className="text-sm">{item.label}</span>
            </button>
          ))}
        </nav>

        {isSidebarOpen && (
          <div className="p-6 bg-slate-800/30 border-t border-slate-800">
            <div className="flex items-center gap-3 p-3 mb-4 bg-slate-800/50 rounded-2xl border border-slate-700">
              <div className="w-10 h-10 bg-indigo-500 rounded-full flex items-center justify-center text-white font-black shadow-inner">
                {auth.username[0].toUpperCase()}
              </div>
              <div className="flex-1 overflow-hidden">
                <p className="text-sm font-bold text-white truncate">{auth.username}</p>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tighter">মাকসুদুর রহমান</p>
              </div>
            </div>
            <button
              onClick={logout}
              className="w-full flex items-center justify-center gap-3 px-4 py-2.5 text-slate-400 hover:bg-red-600 hover:text-white rounded-xl transition-all text-xs font-bold border border-slate-700"
            >
              <LogOut size={16} />
              <span>লগআউট</span>
            </button>
          </div>
        )}
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between shrink-0 shadow-sm z-10">
          <div className="flex items-center gap-6">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 hover:bg-slate-50 rounded-xl text-slate-400 transition-colors"
            >
              <Menu size={20} />
            </button>
            <div className="flex flex-col">
              <h2 className="text-sm font-black text-slate-900 uppercase tracking-tight">
                {menuItems.find(i => i.id === activeTab)?.label}
              </h2>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-400">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span className="hidden sm:inline">সিস্টেম একটিভ</span>
            </div>
            <div className="text-xs font-bold text-slate-500 bg-slate-100 px-3 py-1.5 rounded-full border border-slate-200">
              {new Date().toLocaleDateString('bn-BD', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-y-auto bg-slate-50 p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
