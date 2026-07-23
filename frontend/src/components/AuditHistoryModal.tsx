import React, { useEffect, useState } from 'react';
import { AuditLog, Document } from '../types';
import { documentService } from '../services/document.service';

interface AuditHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  document: Document | null;
}

export const AuditHistoryModal: React.FC<AuditHistoryModalProps> = ({
  isOpen,
  onClose,
  document,
}) => {
  const [history, setHistory] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && document) {
      setLoading(true);
      setError(null);
      documentService
        .getDocumentHistory(document.id)
        .then((logs) => setHistory(logs))
        .catch((err) => setError(err.message || 'Failed to load audit history'))
        .finally(() => setLoading(false));
    }
  }, [isOpen, document]);

  if (!isOpen || !document) return null;

  const getActionBadgeStyle = (action: string) => {
    switch (action) {
      case 'Created':
        return { background: 'rgba(56, 189, 248, 0.15)', color: '#38bdf8', border: '1px solid #38bdf8' };
      case 'Edited':
        return { background: 'rgba(168, 85, 247, 0.15)', color: '#c084fc', border: '1px solid #a855f7' };
      case 'Submitted':
        return { background: 'rgba(245, 158, 11, 0.15)', color: '#fde047', border: '1px solid #f59e0b' };
      case 'Approved':
        return { background: 'rgba(59, 130, 246, 0.15)', color: '#93c5fd', border: '1px solid #3b82f6' };
      case 'Rejected':
        return { background: 'rgba(239, 68, 68, 0.15)', color: '#fca5a5', border: '1px solid #ef4444' };
      case 'Published':
        return { background: 'rgba(34, 197, 94, 0.15)', color: '#86efac', border: '1px solid #22c55e' };
      case 'Archived':
        return { background: 'rgba(148, 163, 184, 0.15)', color: '#cbd5e1', border: '1px solid #94a3b8' };
      default:
        return { background: 'rgba(148, 163, 184, 0.15)', color: '#cbd5e1', border: '1px solid #94a3b8' };
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.75)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        padding: '1rem',
      }}
    >
      <div
        style={{
          background: 'var(--card-bg)',
          border: '1px solid var(--border-color)',
          borderRadius: '12px',
          padding: '2rem',
          width: '100%',
          maxWidth: '640px',
          maxHeight: '85vh',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.6)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <div>
            <h3 style={{ color: 'var(--text-color)' }}>Audit History Timeline</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.2rem' }}>
              Document: <strong>{document.title}</strong>
            </p>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'transparent',
              color: 'var(--text-muted)',
              border: 'none',
              fontSize: '1.5rem',
              cursor: 'pointer',
              lineHeight: 1,
            }}
          >
            &times;
          </button>
        </div>

        {error && (
          <div
            style={{
              background: 'rgba(239, 68, 68, 0.15)',
              border: '1px solid #ef4444',
              color: '#fca5a5',
              padding: '0.75rem',
              borderRadius: '6px',
              marginBottom: '1rem',
            }}
          >
            {error}
          </div>
        )}

        <div style={{ flex: 1, overflowY: 'auto', paddingRight: '0.5rem' }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
              Loading audit logs...
            </div>
          ) : history.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
              No audit logs recorded for this document.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {history.map((log) => (
                <div
                  key={log.id}
                  style={{
                    background: '#0f172a',
                    border: '1px solid var(--border-color)',
                    borderRadius: '8px',
                    padding: '1rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.5rem',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span
                      style={{
                        padding: '0.2rem 0.6rem',
                        borderRadius: '12px',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        ...getActionBadgeStyle(log.action),
                      }}
                    >
                      {log.action}
                    </span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {new Date(log.createdAt).toLocaleString()}
                    </span>
                  </div>

                  <div style={{ fontSize: '0.9rem', color: 'var(--text-color)' }}>
                    <strong>Actor:</strong> {log.actor ? `${log.actor.name} (${log.actor.email}) [${log.actor.role}]` : log.actorId}
                  </div>

                  {(log.oldStatus || log.newStatus) && (
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      Transition:{' '}
                      <span style={{ color: '#fca5a5' }}>{log.oldStatus || 'None'}</span> &rarr;{' '}
                      <span style={{ color: '#86efac' }}>{log.newStatus || 'None'}</span>
                    </div>
                  )}

                  {log.comment && (
                    <div style={{ fontSize: '0.85rem', fontStyle: 'italic', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                      "{log.comment}"
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ marginTop: '1.5rem', textAlign: 'right' }}>
          <button
            onClick={onClose}
            style={{
              padding: '0.6rem 1.2rem',
              borderRadius: '6px',
              background: 'var(--card-bg)',
              color: 'var(--text-color)',
              border: '1px solid var(--border-color)',
              cursor: 'pointer',
              fontWeight: 600,
            }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default AuditHistoryModal;
