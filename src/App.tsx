import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './auth/AuthContext';
import BottomNav from './components/BottomNav';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import AddTransaction from './pages/AddTransaction';
import Installments from './pages/Installments';
import NewInstallment from './pages/NewInstallment';
import InstallmentDetail from './pages/InstallmentDetail';
import Subscriptions from './pages/Subscriptions';

function Shell() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <div className="app"><div className="spinner" /></div>;
  if (!user) return <div className="app"><Login /></div>;

  // ซ่อน bottom nav ในหน้าที่เป็นฟอร์ม/รายละเอียด
  const fullScreen = ['/add', '/installments/new'].includes(location.pathname) ||
    /^\/installments\/\d+$/.test(location.pathname);

  return (
    <div className="app">
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/transactions" element={<Transactions />} />
        <Route path="/add" element={<AddTransaction />} />
        <Route path="/installments" element={<Installments />} />
        <Route path="/installments/new" element={<NewInstallment />} />
        <Route path="/installments/:id" element={<InstallmentDetail />} />
        <Route path="/subscriptions" element={<Subscriptions />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {!fullScreen && <BottomNav />}
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Shell />
      </AuthProvider>
    </BrowserRouter>
  );
}
