import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { User } from '../types';
import { authService } from '../services/auth.service';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const [seededUsers, setSeededUsers] = useState<User[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [fetching, setFetching] = useState<boolean>(true);

  useEffect(() => {
    authService
      .getSeededUsers()
      .then((users) => {
        setSeededUsers(users);
        if (users.length > 0) {
          setSelectedUserId(users[0].id);
        }
      })
      .catch((err) => {
        setError(err.message || 'Failed to load seeded accounts');
      })
      .finally(() => {
        setFetching(false);
      });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserId) {
      setError('Please select an account');
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      await login(selectedUserId);
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: '440px', margin: '4rem auto', padding: '0 1rem' }}>
      <div
        style={{
          background: 'var(--card-bg)',
          border: '1px solid var(--border-color)',
          borderRadius: '12px',
          padding: '2rem',
          boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.3)',
        }}
      >
        <h2 style={{ textAlign: 'center', marginBottom: '0.5rem', color: 'var(--text-color)' }}>
          System Login
        </h2>
        <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
          Select a seeded user account to authenticate
        </p>

        {error && (
          <div
            style={{
              background: 'rgba(239, 68, 68, 0.15)',
              border: '1px solid #ef4444',
              color: '#fca5a5',
              padding: '0.75rem',
              borderRadius: '6px',
              fontSize: '0.875rem',
              marginBottom: '1rem',
            }}
          >
            {error}
          </div>
        )}

        {fetching ? (
          <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '1rem' }}>
            Loading seeded accounts...
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '1.5rem' }}>
              <label
                htmlFor="user-select"
                style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600 }}
              >
                Select Account
              </label>
              <select
                id="user-select"
                value={selectedUserId}
                onChange={(e) => setSelectedUserId(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  borderRadius: '6px',
                  background: '#0f172a',
                  color: 'var(--text-color)',
                  border: '1px solid var(--border-color)',
                  fontSize: '0.95rem',
                  outline: 'none',
                }}
              >
                {seededUsers.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} — ({u.email}) [{u.role.toUpperCase()}]
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              disabled={submitting || !selectedUserId}
              style={{
                width: '100%',
                padding: '0.75rem',
                borderRadius: '6px',
                background: 'var(--accent-color)',
                color: '#0f172a',
                border: 'none',
                fontWeight: 700,
                fontSize: '1rem',
                cursor: submitting ? 'not-allowed' : 'pointer',
                opacity: submitting ? 0.7 : 1,
                transition: 'background 0.2s',
              }}
            >
              {submitting ? 'Logging in...' : 'Login'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default LoginPage;
