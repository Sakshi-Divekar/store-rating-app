import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const VALIDATIONS = {
  name: (v: string) => v.length < 20 ? 'Min 20 characters' : v.length > 60 ? 'Max 60 characters' : '',
  email: (v: string) => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? 'Invalid email' : '',
  address: (v: string) => v.length > 400 ? 'Max 400 characters' : '',
  password: (v: string) => {
    if (v.length < 8 || v.length > 16) return '8-16 characters required';
    if (!/[A-Z]/.test(v)) return 'Must contain uppercase letter';
    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(v)) return 'Must contain special character';
    return '';
  },
};

export default function AuthPage() {
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [form, setForm] = useState({ name: '', email: '', address: '', password: '' });
  const [errors, setErrors] = useState<any>({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const set = (field: string, value: string) => {
    setForm(f => ({ ...f, [field]: value }));
    setErrors((e: any) => ({ ...e, [field]: '' }));
  };

  const validate = () => {
    const errs: any = {};
    if (tab === 'register') {
      errs.name = VALIDATIONS.name(form.name);
      errs.address = VALIDATIONS.address(form.address);
    }
    errs.email = VALIDATIONS.email(form.email);
    errs.password = VALIDATIONS.password(form.password);
    setErrors(errs);
    return !Object.values(errs).some(Boolean);
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setLoading(true);
    setApiError('');
    try {
      if (tab === 'login') {
        await login(form.email, form.password);
        navigate('/');
      } else {
        await register(form);
        setTab('login');
        setForm(f => ({ ...f, name: '', address: '' }));
        setApiError('');
        alert('Registration successful! Please login.');
      }
    } catch (e: any) {
      setApiError(e.response?.data?.message || 'Something went wrong');
    }
    setLoading(false);
  };

  return (
    <div className="auth-page">
      <div className="auth-box">
        <div className="auth-logo">
          <h1>RateStore</h1>
          <p>Your platform for store ratings</p>
        </div>
        <div className="card">
          <div className="auth-tabs">
            <button className={`auth-tab ${tab === 'login' ? 'active' : ''}`} onClick={() => setTab('login')}>Login</button>
            <button className={`auth-tab ${tab === 'register' ? 'active' : ''}`} onClick={() => setTab('register')}>Register</button>
          </div>

          {apiError && <div className="alert alert-error">{apiError}</div>}

          {tab === 'register' && (
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input className="form-input" value={form.name} onChange={e => set('name', e.target.value)} placeholder="Min 20 characters" />
              {errors.name && <div className="form-error">{errors.name}</div>}
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Email</label>
            <input className="form-input" type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="you@example.com" />
            {errors.email && <div className="form-error">{errors.email}</div>}
          </div>

          {tab === 'register' && (
            <div className="form-group">
              <label className="form-label">Address</label>
              <input className="form-input" value={form.address} onChange={e => set('address', e.target.value)} placeholder="Your address" />
              {errors.address && <div className="form-error">{errors.address}</div>}
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Password</label>
            <input className="form-input" type="password" value={form.password} onChange={e => set('password', e.target.value)} placeholder="8-16 chars, uppercase + special" />
            {errors.password && <div className="form-error">{errors.password}</div>}
          </div>

          <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '12px' }} onClick={handleSubmit} disabled={loading}>
            {loading ? 'Please wait...' : tab === 'login' ? 'Login' : 'Create Account'}
          </button>
        </div>
      </div>
    </div>
  );
}
