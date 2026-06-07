import React, { useEffect, useState } from 'react';
import { adminAPI } from '../api';
import Spinner from '../components/Spinner';

export default function Dashboard() {
  const [stats, setStats]     = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  useEffect(() => {
    adminAPI.getDashboard()
      .then(r => setStats(r.data))
      .catch(() => setError('Failed to load dashboard stats.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="page-header">
        <h1>Dashboard</h1>
        <p>Platform overview at a glance</p>
      </div>

      {loading && <Spinner text="Loading stats..." />}
      {error   && <div className="alert alert-error">{error}</div>}

      {stats && (
        <div className="stats-grid">
          {[
            { label: 'Total Users',   value: stats.total_users },
            { label: 'Total Stores',  value: stats.total_stores },
            { label: 'Total Ratings', value: stats.total_ratings },
          ].map(({ label, value }) => (
            <div className="stat-card" key={label}>
              <div className="stat-value">{value ?? '—'}</div>
              <div className="stat-label">{label}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
