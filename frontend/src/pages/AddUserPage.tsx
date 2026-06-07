import React, { useState } from 'react';
import { adminAPI } from '../api';

const rules: Record<string, (v: string) => string> = {
  name:     v => v.length < 20 ? 'Min 20 characters' : v.length > 60 ? 'Max 60 characters' : '',
  email:    v => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? 'Invalid email address' : '',
  address:  v => !v ? 'Address is required' : v.length > 400 ? 'Max 400 characters' : '',
  password: v => {
    if (v.length < 8 || v.length > 16) return '8–16 characters required';
    if (!/[A-Z]/.test(v))              return 'Must contain at least one uppercase letter';
    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(v)) return 'Must contain at least one special character';
    return '';
  },
};

export default function AddUserPage() {
  const [form, setForm]     = useState({ name: '', email: '', address: '', password: '', role: 'user' });
  const [errors, setErrors] = useState<any>({});
  const [msg, setMsg]       = useState('');
  const [loading, setLoading] = useState(false);

  const set = (f: string, v: string) => {
    setForm(p => ({ ...p, [f]: v }));
    setErrors((e: any) => ({ ...e, [f]: '' }));
    setMsg('');
  };

  const validate = () => {
    const errs: any = {};
    Object.keys(rules).forEach(k => { errs[k] = rules[k]((form as any)[k]); });
    setErrors(errs);
    return !Object.values(errs).some(Boolean);
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setLoading(true);
    setMsg('');
    try {
      await adminAPI.createUser(form);
      setMsg('success:User created successfully!');
      setForm({ name: '', email: '', address: '', password: '', role: 'user' });
    } catch (e: any) {
      setMsg('error:' + (e.response?.data?.message || 'Error creating user'));
    }
    setLoading(false);
  };

  const isSuccess = msg.startsWith('success:');
  const msgText   = msg.replace(/^(success|error):/, '');

  return (
    <div>
      <div className="page-header">
        <h1>Add User</h1>
        <p>Create a new user account on the platform</p>
      </div>

      <div className="card" style={{ maxWidth: 520 }}>
        {msg && <div className={`alert ${isSuccess ? 'alert-success' : 'alert-error'}`}>{msgText}</div>}

        {[
          { f: 'name',     l: 'Full Name', t: 'text',     p: 'Minimum 20 characters' },
          { f: 'email',    l: 'Email',     t: 'email',    p: 'user@example.com' },
          { f: 'address',  l: 'Address',   t: 'text',     p: 'Full address (max 400 chars)' },
          { f: 'password', l: 'Password',  t: 'password', p: '8–16 chars, uppercase + special character' },
        ].map(({ f, l, t, p }) => (
          <div className="form-group" key={f}>
            <label className="form-label">{l}</label>
            <input className="form-input" type={t} placeholder={p}
              value={(form as any)[f]} onChange={e => set(f, e.target.value)} />
            {errors[f] && <div className="form-error">{errors[f]}</div>}
          </div>
        ))}

        <div className="form-group">
          <label className="form-label">Role</label>
          <select className="form-input" value={form.role} onChange={e => set('role', e.target.value)}>
            <option value="user">Normal User</option>
            <option value="admin">Administrator</option>
            <option value="store_owner">Store Owner</option>
          </select>
        </div>

        <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}
          style={{ width: '100%', justifyContent: 'center', padding: 12 }}>
          {loading ? 'Creating...' : 'Create User'}
        </button>
      </div>
    </div>
  );
}
