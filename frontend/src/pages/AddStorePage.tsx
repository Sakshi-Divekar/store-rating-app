import React, { useState } from 'react';
import { adminAPI } from '../api';

export default function AddStorePage() {
  const [form, setForm]       = useState({ name: '', email: '', address: '', owner_id: '' });
  const [errors, setErrors]   = useState<any>({});
  const [msg, setMsg]         = useState('');
  const [loading, setLoading] = useState(false);

  const set = (f: string, v: string) => {
    setForm(p => ({ ...p, [f]: v }));
    setErrors((e: any) => ({ ...e, [f]: '' }));
    setMsg('');
  };

  const validate = () => {
    const errs: any = {};
    if (form.name.length < 20)  errs.name    = 'Min 20 characters';
    if (form.name.length > 60)  errs.name    = 'Max 60 characters';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Invalid email address';
    if (!form.address)          errs.address = 'Address is required';
    if (form.address.length > 400) errs.address = 'Max 400 characters';
    if (form.owner_id && isNaN(Number(form.owner_id))) errs.owner_id = 'Must be a valid User ID number';
    setErrors(errs);
    return !Object.keys(errs).length;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      await adminAPI.createStore({
        ...form,
        owner_id: form.owner_id ? Number(form.owner_id) : undefined,
      });
      setMsg('success:Store created successfully!');
      setForm({ name: '', email: '', address: '', owner_id: '' });
    } catch (e: any) {
      setMsg('error:' + (e.response?.data?.message || 'Error creating store'));
    }
    setLoading(false);
  };

  const isSuccess = msg.startsWith('success:');
  const msgText   = msg.replace(/^(success|error):/, '');

  return (
    <div>
      <div className="page-header">
        <h1>Add Store</h1>
        <p>Register a new store on the platform</p>
      </div>

      <div className="card" style={{ maxWidth: 520 }}>
        {msg && <div className={`alert ${isSuccess ? 'alert-success' : 'alert-error'}`}>{msgText}</div>}

        <div className="form-group">
          <label className="form-label">Store Name</label>
          <input className="form-input" placeholder="Minimum 20 characters"
            value={form.name} onChange={e => set('name', e.target.value)} />
          {errors.name && <div className="form-error">{errors.name}</div>}
        </div>

        <div className="form-group">
          <label className="form-label">Email</label>
          <input className="form-input" type="email" placeholder="store@example.com"
            value={form.email} onChange={e => set('email', e.target.value)} />
          {errors.email && <div className="form-error">{errors.email}</div>}
        </div>

        <div className="form-group">
          <label className="form-label">Address</label>
          <input className="form-input" placeholder="Full store address (max 400 chars)"
            value={form.address} onChange={e => set('address', e.target.value)} />
          {errors.address && <div className="form-error">{errors.address}</div>}
        </div>

        <div className="form-group">
          <label className="form-label">
            Owner User ID <span className="text-muted">(optional)</span>
          </label>
          <input className="form-input" type="number" placeholder="Enter the User ID of the store owner"
            value={form.owner_id} onChange={e => set('owner_id', e.target.value)} />
          {errors.owner_id && <div className="form-error">{errors.owner_id}</div>}
          <p className="text-muted text-sm" style={{ marginTop: 6 }}>
            Create a Store Owner user first, then come back and enter their ID here.
          </p>
        </div>

        <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}
          style={{ width: '100%', justifyContent: 'center', padding: 12 }}>
          {loading ? 'Creating...' : 'Create Store'}
        </button>
      </div>
    </div>
  );
}
