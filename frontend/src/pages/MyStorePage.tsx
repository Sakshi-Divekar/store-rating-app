import React, { useEffect, useState } from 'react';
import { storesAPI } from '../api';
import StarRating from '../components/StarRating';
import Spinner from '../components/Spinner';

type SortDir = 'ASC' | 'DESC';

export default function MyStorePage() {
  const [store, setStore]     = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');
  const [sort, setSort]       = useState({ field: 'user_name', dir: 'ASC' as SortDir });

  useEffect(() => {
    storesAPI.getMyStore()
      .then(r => setStore(r.data))
      .catch(e => {
        if (e.response?.status === 404) {
          setError('No store has been assigned to your account yet. Contact an administrator.');
        } else {
          setError('Failed to load store data.');
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const toggleSort = (field: string) => {
    setSort(s => ({ field, dir: s.field === field && s.dir === 'ASC' ? 'DESC' : 'ASC' }));
  };

  const sortIcon = (f: string) => sort.field === f ? (sort.dir === 'ASC' ? ' ↑' : ' ↓') : ' ↕';

  const sortedRatings = store?.ratings ? [...store.ratings].sort((a: any, b: any) => {
    const aVal = sort.field === 'value' ? a.value : a.user_name || '';
    const bVal = sort.field === 'value' ? b.value : b.user_name || '';
    return sort.dir === 'ASC' ? (aVal > bVal ? 1 : -1) : (aVal < bVal ? 1 : -1);
  }) : [];

  return (
    <div>
      <div className="page-header">
        <h1>{store ? store.name : 'My Store'}</h1>
        {store && <p className="text-muted">{store.address}</p>}
      </div>

      {loading && <Spinner text="Loading your store..." />}
      {error   && <div className="alert alert-error">{error}</div>}

      {store && (
        <>
          {/* Stats */}
          <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(2,1fr)', marginBottom: 32 }}>
            <div className="stat-card">
              <div className="stat-value">{store.rating_count ?? 0}</div>
              <div className="stat-label">Total Ratings</div>
            </div>
            <div className="stat-card">
              <div className="flex items-center gap-2" style={{ marginBottom: 8 }}>
                <div className="stat-value">
                  {store.avg_rating ? Number(store.avg_rating).toFixed(1) : '—'}
                </div>
                {store.avg_rating > 0 && (
                  <StarRating value={Math.round(Number(store.avg_rating))} readOnly />
                )}
              </div>
              <div className="stat-label">Average Rating</div>
            </div>
          </div>

          {/* Ratings table */}
          <h2 style={{ marginBottom: 16 }}>Customer Ratings</h2>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th onClick={() => toggleSort('user_name')}>Customer{sortIcon('user_name')}</th>
                  <th>Email</th>
                  <th onClick={() => toggleSort('value')}>Rating{sortIcon('value')}</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {sortedRatings.map((r: any) => (
                  <tr key={r.id}>
                    <td style={{ fontWeight: 500 }}>{r.user_name}</td>
                    <td className="text-muted">{r.user_email}</td>
                    <td><StarRating value={r.value} readOnly size="0.9rem" /></td>
                    <td className="text-muted text-sm">
                      {new Date(r.updated_at).toLocaleDateString('en-IN', {
                        day: '2-digit', month: 'short', year: 'numeric'
                      })}
                    </td>
                  </tr>
                ))}
                {sortedRatings.length === 0 && (
                  <tr>
                    <td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 32 }}>
                      No ratings yet — share your store with customers!
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
