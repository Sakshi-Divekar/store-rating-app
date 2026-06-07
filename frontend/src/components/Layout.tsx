import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const navItems: Record<string, { label: string; path: string; icon: string }[]> = {
  admin: [
    { label: 'Dashboard', path: '/dashboard', icon: '⊞' },
    { label: 'Users', path: '/users', icon: '👥' },
    { label: 'Stores', path: '/stores', icon: '🏪' },
    { label: 'Add User', path: '/add-user', icon: '➕' },
    { label: 'Add Store', path: '/add-store', icon: '➕' },
  ],
  user: [
    { label: 'Stores', path: '/stores', icon: '🏪' },
    { label: 'Settings', path: '/settings', icon: '⚙️' },
  ],
  store_owner: [
    { label: 'My Store', path: '/my-store', icon: '🏪' },
    { label: 'Settings', path: '/settings', icon: '⚙️' },
  ],
};

export default function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const items = navItems[user?.role || 'user'] || [];

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          RateStore
          <span>{user?.name}</span>
        </div>
        {items.map(item => (
          <button
            key={item.path}
            className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
            onClick={() => navigate(item.path)}
          >
            <span>{item.icon}</span>
            {item.label}
          </button>
        ))}
        <div style={{ marginTop: 'auto' }}>
          <button className="nav-item" onClick={logout}>
            <span>🚪</span> Logout
          </button>
        </div>
      </aside>
      <main className="main-content">{children}</main>
    </div>
  );
}
