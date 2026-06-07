import React, { useEffect, useState } from 'react';
import { usersAPI } from '../api';
import { useNavigate } from 'react-router-dom';
import Spinner from '../components/Spinner';

type SortDir = 'ASC' | 'DESC';

export default function UsersPage() {
  const [users, setUsers]     = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');
  const [filters, setFilters] = useState({ name: '', email: '', address: '', role: '' });
  const [sort, setSort]       = useState({ field: 'name', dir: 'ASC' as SortDir });
  const navigate = useNavigate();

  const load = (s = sort) => {
    setLoading(true);
    setError('');
    usersAPI.getAll({ ...filters, sortBy: s.field, sortOrder: s.dir })
      .then(r => setUsers(r.data))
      .catch(() => setError('Failed to load users.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []); // eslint-disable-line

  const toggleSort = (field: string) => {
    const newSort = { field, dir: (sort.field === field && sort.dir === 'ASC' ? 'DESC' : 'ASC') as SortDir };
    setSort(newSort);
    load(newSort);
  };

  const sortIcon = (field: string) => sort.field === field ? (sort.dir === 'ASC' ? ' ↑' : ' ↓') : ' ↕';

  return (
    <div>
      <div className="page-header">
        <h1>Users</h1>
        <p>All registered users on the platform</p>
      </div>

      <div className="search-bar">
        {(['name', 'email', 'address'] as const).map(f => (
          <input key={f} className="form-input" placeholder={`Filter by ${f}`}
            value={filters[f]}
            onChange={e => setFilters(p => ({ ...p, [f]: e.target.value }))} />
        ))}
        <select className="form-input" style={{ maxWidth: 160 }} value={filters.role}
          onChange={e => setFilters(p => ({ ...p, role: e.target.value }))}>
          <option value="">All Roles</option>
          <option value="admin">Admin</option>
          <option value="user">User</option>
          <option value="store_owner">Store Owner</option>
        </select>
        <button className="btn btn-primary" onClick={() => load()}>Search</button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? <Spinner text="Loading users..." /> : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                {[['name','Name'],['email','Email'],['address','Address'],['role','Role']].map(([f,l]) => (
                  <th key={f} onClick={() => toggleSort(f)}>{l}{sortIcon(f)}</th>
                ))}
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id}>
                  <td style={{ fontWeight: 500 }}>{u.name}</td>
                  <td>{u.email}</td>
                  <td className="text-muted text-sm">{u.address}</td>
                  <td><span className={`badge badge-${u.role}`}>{u.role}</span></td>
                  <td>
                    <button className="btn btn-ghost" style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                      onClick={() => navigate(`/users/${u.id}`)}>View</button>
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 32 }}>No users found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
