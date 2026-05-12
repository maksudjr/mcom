import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Login from './components/Login';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import Inventory from './components/Inventory';
import ReceiptGenerator from './components/ReceiptGenerator';
import History from './components/History';
import Settings from './components/Settings';
import PrintView from './components/PrintView';
import { getReceipts } from './services/storageService';
import { Receipt } from './types';

function AppContent() {
  const { auth } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [printReceipt, setPrintReceipt] = useState<Receipt | null>(null);

  const handlePrint = (receipt: Receipt) => {
    setPrintReceipt(receipt);
    setTimeout(() => {
      window.print();
    }, 100);
  };

  // Security measures
  useEffect(() => {
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      // Disable Inspect Element shortcuts
      if (
        (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'J' || e.key === 'C')) ||
        (e.ctrlKey && e.key === 'U') ||
        e.key === 'F12'
      ) {
        e.preventDefault();
      }
    };

    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Update last receipt for printing
  useEffect(() => {
    if (!printReceipt) {
      const receipts = getReceipts();
      if (receipts.length > 0) {
        setPrintReceipt(receipts[receipts.length - 1]);
      }
    }
  }, [activeTab]);

  // Inactivity Timeout
  useEffect(() => {
    let timeoutId: NodeJS.Timeout;

    const resetTimer = () => {
      clearTimeout(timeoutId);
      // Logout after 30 minutes of inactivity
      timeoutId = setTimeout(() => {
        if (auth.isAuthenticated) {
          window.location.reload(); // Force reload will trigger auth check and logout if token expired or we can call logout()
        }
      }, 30 * 60 * 1000);
    };

    if (auth.isAuthenticated) {
      window.addEventListener('mousemove', resetTimer);
      window.addEventListener('keypress', resetTimer);
      resetTimer();
    }

    return () => {
      window.removeEventListener('mousemove', resetTimer);
      window.removeEventListener('keypress', resetTimer);
      clearTimeout(timeoutId);
    };
  }, [auth.isAuthenticated]);

  if (!auth.isAuthenticated) {
    return <Login />;
  }

  return (
    <>
      <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
        {activeTab === 'dashboard' && <Dashboard />}
        {activeTab === 'inventory' && <Inventory />}
        {activeTab === 'generator' && <ReceiptGenerator onPrint={handlePrint} />}
        {activeTab === 'history' && <History onPrint={handlePrint} />}
        {activeTab === 'settings' && <Settings />}
      </Layout>
      <PrintView receipt={printReceipt} />
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
