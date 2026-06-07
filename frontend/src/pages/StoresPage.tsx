import React, { useEffect, useState } from 'react';
import { storesAPI, ratingsAPI } from '../api';
import { useAuth } from '../contexts/AuthContext';
import StarRating from '../components/StarRating';
import Spinner from '../components/Spinner';

type SortDir = 'ASC' | 'DESC';

export default function StoresPage() {
  const { user }              = useAuth();
  const [stores, setStores]   = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');
  const [filters, setFilters] = useState({ name: '', address: '', email: '' });
  const [sort, setSort]       = useState({ field: 'name', dir: 'ASC' as SortDir });
  const [ratingStore, setRatingStore] = useState<any>(null);
  const [ratingVal, setRatingVal]     = useState(0);
  const [ratingLoading, setRatingLoading] = useState(false);
  const [msg, setMsg] = useState('');

  const load = (s = sort) => {
    setLoading(true);
    setError('');
    storesAPI.getAll({ ...filters, sortBy: s.field, sortOrder: s.dir })
      .then(r => setStores(r.data))
      .catch(() => setError('Failed to load stores.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []); // eslint-disable-line

  const toggleSort = (field: string) => {
    const newSort = { field, dir: (sort.field === field && sort.dir === 'ASC' ? 'DESC' : 'ASC') as SortDir };
    setSort(newSort);
    load(newSort);
  };

  const sortIcon = (f: string) => sort.field === f ? (sort.dir === 'ASC' ? ' ↑' : ' ↓') : ' ↕';

  const openRating = (store: any) => {
    setRatingStore(store);
    setRatingVal(store.user_rating?.value || 0);
    setMsg('');
  };

  const submitRating = async () => {
    if (!ratingVal) return;
    setRatingLoading(true);
    try {
      await ratingsAPI.submit(ratingStore.id, ratingVal);
      setMsg('✅ Rating submitted successfully!');
      setRatingStore(null);
      load();
    } catch (e: any) {
      setMsg(e.response?.data?.message || '❌ Error submitting rating');
    }
    setRatingLoading(false);
  };

  const isUser = user?.role === 'user';

  return (
    <div>
      <div className="page-header">
        <h1>Stores</h1>
        <p>{isUser ? 'Browse and rate stores' : 'All registered stores'}</p>
      </div>

      {msg && (
        <div className={`alert ${msg.startsWith('✅') ? 'alert-success' : 'alert-error'}`}
          style={{ cursor: 'pointer' }} onClick={() => setMsg('')}>{msg}</div>
      )}

      <div className="search-bar">
        <input className="form-input" placeholder="Search by name" value={filters.name}
          onChange={e => setFilters(p => ({ ...p, name: e.target.value }))} />
        <input className="form-input" placeholder="Search by address" value={filters.address}
          onChange={e => setFilters(p => ({ ...p, address: e.target.value }))} />
        {user?.role === 'admin' && (
          <input className="form-input" placeholder="Search by email" value={filters.email}
            onChange={e => setFilters(p => ({ ...p, email: e.target.value }))} />
        )}
        <button className="btn btn-primary" onClick={() => load()}>Search</button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? <Spinner text="Loading stores..." /> : isUser ? (
        /* ── Card view for normal users ── */
        <div className="store-grid">
          {stores.map(s => (
            <div key={s.id} className="store-card">
              <h3>{s.name}</h3>
              <div className="address">{s.address}</div>

              <div className="flex items-center gap-2 mb-2">
                <StarRating value={Math.round(Number(s.avg_rating) || 0)} readOnly size="1rem" />
                <span className="text-sm text-muted">
                  {s.avg_rating ? Number(s.avg_rating).toFixed(1) : 'No ratings'}
                  {s.rating_count > 0 && ` (${s.rating_count})`}
                </span>
              </div>

              <div className="rating-section">
                {s.user_rating && (
                  <div className="mb-2">
                    <div className="rating-label">Your rating</div>
                    <StarRating value={s.user_rating.value} readOnly size="1rem" />
                  </div>
                )}
                <button className="btn btn-primary" style={{ fontSize: '0.85rem', padding: '8px 16px' }}
                  onClick={() => openRating(s)}>
                  {s.user_rating ? '✏️ Modify Rating' : '⭐ Submit Rating'}
                </button>
              </div>
            </div>
          ))}
          {stores.length === 0 && (
            <p className="text-muted" style={{ gridColumn: '1/-1', padding: 32 }}>No stores found.</p>
          )}
        </div>
      ) : (
        /* ── Table view for admin ── */
        <div className="table-container">
          <table>
            <thead>
              <tr>
                {[['name','Name'],['email','Email'],['address','Address'],['avg_rating','Rating']].map(([f,l]) => (
                  <th key={f} onClick={() => toggleSort(f)}>{l}{sortIcon(f)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {stores.map(s => (
                <tr key={s.id}>
                  <td style={{ fontWeight: 500 }}>{s.name}</td>
                  <td>{s.email}</td>
                  <td className="text-muted text-sm">{s.address}</td>
                  <td>
                    <div className="flex items-center gap-2">
                      <StarRating value={Math.round(Number(s.avg_rating) || 0)} readOnly size="0.9rem" />
                      <span className="text-sm text-accent">
                        {s.avg_rating ? Number(s.avg_rating).toFixed(1) : '—'}
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
              {stores.length === 0 && (
                <tr><td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 32 }}>No stores found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* ── Rating Modal ── */}
      {ratingStore && (
        <div className="modal-overlay" onClick={() => setRatingStore(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>Rate Store</h2>
            <p style={{ color: 'var(--accent)', fontWeight: 600, marginBottom: 4 }}>{ratingStore.name}</p>
            <p className="text-muted text-sm mb-4">{ratingStore.address}</p>

            <div style={{ marginBottom: 24 }}>
              <div className="rating-label" style={{ marginBottom: 12 }}>
                {ratingVal ? `Your rating: ${ratingVal}/5` : 'Click a star to rate'}
              </div>
              <StarRating value={ratingVal} onChange={setRatingVal} size="2.5rem" />
            </div>

            <div className="modal-actions">
              <button className="btn btn-ghost" onClick={() => setRatingStore(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={submitRating}
                disabled={!ratingVal || ratingLoading}>
                {ratingLoading ? 'Submitting...' : 'Submit Rating'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
