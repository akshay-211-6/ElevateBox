import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import Badge from './common/Badge';
import Button from './common/Button';

export type TabType = 'dashboard' | 'my-documents' | 'reviewer-queue' | 'published';

interface NavbarProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  onOpenCreateModal?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onTabChange,
  onOpenCreateModal,
}) => {
  const { user, logout } = useAuth();
  const role = user?.role;

  const isViewer = role === 'viewer';
  const isAuthor = role === 'author';
  const isReviewer = role === 'reviewer';
  const isAdmin = role === 'admin';

  const canCreate = isAuthor || isAdmin;

  return (
    <header
      style={{
        background: 'var(--card-bg)',
        borderBottom: '1px solid var(--border-color)',
        padding: '1rem 2rem',
        marginBottom: '2rem',
      }}
    >
      <div
        style={{
          maxWidth: '1100px',
          margin: '0 auto',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        {/* Logo & Title */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <h2 style={{ color: 'var(--accent-color)', margin: 0, fontSize: '1.4rem' }}>
            ElevateBox
          </h2>
          {role && <Badge label={role} variant="role" />}
        </div>

        {/* Navigation Tabs */}
        {!isViewer && (
          <nav style={{ display: 'flex', gap: '0.5rem' }}>
            {(isAuthor || isReviewer || isAdmin) && (
              <button
                onClick={() => onTabChange('dashboard')}
                style={{
                  padding: '0.5rem 1rem',
                  borderRadius: '6px',
                  background: activeTab === 'dashboard' ? 'var(--accent-color)' : 'transparent',
                  color: activeTab === 'dashboard' ? '#0f172a' : 'var(--text-muted)',
                  border: 'none',
                  fontWeight: 700,
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                }}
              >
                Dashboard
              </button>
            )}

            {(isAuthor || isAdmin) && (
              <button
                onClick={() => onTabChange('my-documents')}
                style={{
                  padding: '0.5rem 1rem',
                  borderRadius: '6px',
                  background: activeTab === 'my-documents' ? 'var(--accent-color)' : 'transparent',
                  color: activeTab === 'my-documents' ? '#0f172a' : 'var(--text-muted)',
                  border: 'none',
                  fontWeight: 700,
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                }}
              >
                My Documents
              </button>
            )}

            {(isReviewer || isAdmin) && (
              <button
                onClick={() => onTabChange('reviewer-queue')}
                style={{
                  padding: '0.5rem 1rem',
                  borderRadius: '6px',
                  background: activeTab === 'reviewer-queue' ? 'var(--accent-color)' : 'transparent',
                  color: activeTab === 'reviewer-queue' ? '#0f172a' : 'var(--text-muted)',
                  border: 'none',
                  fontWeight: 700,
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                }}
              >
                Reviewer Queue
              </button>
            )}

            <button
              onClick={() => onTabChange('published')}
              style={{
                padding: '0.5rem 1rem',
                borderRadius: '6px',
                background: activeTab === 'published' ? 'var(--accent-color)' : 'transparent',
                color: activeTab === 'published' ? '#0f172a' : 'var(--text-muted)',
                border: 'none',
                fontWeight: 700,
                fontSize: '0.9rem',
                cursor: 'pointer',
              }}
            >
              Published
            </button>
          </nav>
        )}

        {/* User Profile & Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {canCreate && onOpenCreateModal && (
            <Button variant="primary" size="sm" onClick={onOpenCreateModal}>
              + Create Document
            </Button>
          )}

          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textAlign: 'right' }}>
            <div>{user?.name}</div>
            <div style={{ fontSize: '0.75rem', opacity: 0.8 }}>{user?.email}</div>
          </div>

          <Button variant="danger" size="sm" onClick={logout}>
            Logout
          </Button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
