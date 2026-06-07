import React, { useState } from 'react';
import { authAPI } from '../api';
import { useAuth } from '../contexts/AuthContext';

export default function SettingsPage() {
  const { user } = useAuth();
  const [form, setForm]     = useState({ newPassword: '', confirm: '' });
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
    const p = form.newPassword;
    if (p.length < 8 || p.length > 16)                              errs.newPassword = '8–16 characters required';
    else if (!/[A-Z]/.test(p))                                      errs.newPassword = 'Must contain at least one uppercase letter';
    else if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(p))    errs.newPassword = 'Must contain at least one special character';
    if (form.newPassword !== form.confirm)                           errs.confirm     = 'Passwords do not match';
    setErrors(errs);
    return !Object.keys(errs).length;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      await authAPI.updatePassword({ newPassword: form.newPassword });
      setMsg('success:Password updated successfully!');
      setForm({ newPassword: '', confirm: '' });
    } catch (e: any) {
      setMsg('error:' + (e.response?.data?.message || 'Error updating password'));
    }
    setLoading(false);
  };

  const isSuccess = msg.startsWith('success:');
  const msgText   = msg.replace(/^(success|error):/, '');

  return (
    <div>
      <div className="page-header">
        <h1>Settings</h1>
        <p>Manage your account preferences</p>
      </div>

      {/* Account info card */}
      <div className="card" style={{ maxWidth: 520, marginBottom: 24 }}>
        <h3 style={{ marginBottom: 16 }}>Account Info</h3>
        <div style={{ display: 'grid', gap: 12 }}>
          {[['Name', user?.name], ['Email', user?.email], ['Role', user?.role]].map(([k, v]) => (
            <div key={k} className="flex justify-between">
              <span className="text-muted text-sm">{k}</span>
              <span style={{ fontWeight: 500 }}>
                {k === 'Role' ? <span className={`badge badge-${v}`}>{v}</span> : v}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Change password card */}
      <div className="card" style={{ maxWidth: 520 }}>
        <h3 style={{ marginBottom: 20 }}>Change Password</h3>

        {msg && <div className={`alert ${isSuccess ? 'alert-success' : 'alert-error'}`}>{msgText}</div>}

        <div className="form-group">
          <label className="form-label">New Password</label>
          <input className="form-input" type="password" value={form.newPassword}
            placeholder="8–16 chars, 1 uppercase, 1 special char"
            onChange={e => set('newPassword', e.target.value)} />
          {errors.newPassword && <div className="form-error">{errors.newPassword}</div>}
        </div>

        <div className="form-group">
          <label className="form-label">Confirm New Password</label>
          <input className="form-input" type="password" value={form.confirm}
            placeholder="Repeat the new password"
            onChange={e => set('confirm', e.target.value)} />
          {errors.confirm && <div className="form-error">{errors.confirm}</div>}
        </div>

        <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}
          style={{ width: '100%', justifyContent: 'center', padding: 12 }}>
          {loading ? 'Updating...' : 'Update Password'}
        </button>
      </div>
    </div>
  );
}
