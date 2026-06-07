import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Layout from './components/Layout';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import UsersPage from './pages/UsersPage';
import UserDetail from './pages/UserDetail';
import StoresPage from './pages/StoresPage';
import AddUserPage from './pages/AddUserPage';
import AddStorePage from './pages/AddStorePage';
import SettingsPage from './pages/SettingsPage';
import MyStorePage from './pages/MyStorePage';
import './index.css';

function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', color: 'var(--text-muted)' }}>
      Loading...
    </div>
  );

  if (!user) return (
    <Routes>
      <Route path="*" element={<AuthPage />} />
    </Routes>
  );

  const defaultPath = user.role === 'admin' ? '/dashboard' : user.role === 'store_owner' ? '/my-store' : '/stores';

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Navigate to={defaultPath} />} />
        {user.role === 'admin' && <>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/users" element={<UsersPage />} />
          <Route path="/users/:id" element={<UserDetail />} />
          <Route path="/stores" element={<StoresPage />} />
          <Route path="/add-user" element={<AddUserPage />} />
          <Route path="/add-store" element={<AddStorePage />} />
        </>}
        {user.role === 'user' && <>
          <Route path="/stores" element={<StoresPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </>}
        {user.role === 'store_owner' && <>
          <Route path="/my-store" element={<MyStorePage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </>}
        <Route path="*" element={<Navigate to={defaultPath} />} />
      </Routes>
    </Layout>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
