import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './pages/Dashboard';
import { ManagePrices } from './pages/ManagePrices';
import { Users } from './pages/Users';
import { Sponsors } from './pages/Sponsors';
import { BroadcastAlert } from './pages/BroadcastAlert';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Toaster position="top-right" />
      <div className="flex min-h-screen bg-slate-50">
        <Sidebar />
        <main className="flex-1 p-8 overflow-y-auto max-w-7xl">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/prices" element={<ManagePrices />} />
            <Route path="/users" element={<Users />} />
            <Route path="/sponsors" element={<Sponsors />} />
            <Route path="/alerts" element={<BroadcastAlert />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
};

export default App;

