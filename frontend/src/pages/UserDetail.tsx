import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { usersAPI } from '../api';
import StarRating from '../components/StarRating';
import Spinner from '../components/Spinner';

export default function UserDetail() {
  const { id } = useParams();
  const [user, setUser]       = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    usersAPI.getOne(Number(id))
      .then(r => setUser(r.data))
      .catch(() => setError('Failed to load user details.'))
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <div>
      <div className="page-header">
        <button className="btn btn-ghost" style={{ marginBottom: 16, fontSize: '0.85rem' }}
          onClick={() => navigate('/users')}>← Back to Users</button>
        <h1>{user?.name || 'User Detail'}</h1>
      </div>

      {loading && <Spinner text="Loading user..." />}
      {error   && <div className="alert alert-error">{error}</div>}

      {user && (
        <div className="card" style={{ maxWidth: 560 }}>
          <div style={{ display: 'grid', gap: 20 }}>
            {[
              ['Name',    user.name],
              ['Email',   user.email],
              ['Address', user.address],
              ['Role',    user.role],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between items-center"
                style={{ borderBottom: '1px solid var(--border)', paddingBottom: 16 }}>
                <span className="text-muted text-sm" style={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{k}</span>
                <span style={{ fontWeight: 500 }}>
                  {k === 'Role'
                    ? <span className={`badge badge-${v}`}>{v}</span>
                    : v}
                </span>
              </div>
            ))}

            {/* Store Owner: show their store's average rating */}
            {user.role === 'store_owner' && user.store_rating && (
              <div className="flex justify-between items-center">
                <span className="text-muted text-sm" style={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Store Rating</span>
                <div className="flex items-center gap-2">
                  <StarRating value={Math.round(Number(user.store_rating.avg_rating) || 0)} readOnly />
                  <span className="text-accent" style={{ fontWeight: 600 }}>
                    {user.store_rating.avg_rating
                      ? Number(user.store_rating.avg_rating).toFixed(1)
                      : 'No ratings yet'}
                  </span>
                  {user.store_rating.total_ratings > 0 && (
                    <span className="text-muted text-sm">({user.store_rating.total_ratings} reviews)</span>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
