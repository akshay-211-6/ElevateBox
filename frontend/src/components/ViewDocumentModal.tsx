import React from 'react';
import { Document } from '../types';

interface ViewDocumentModalProps {
  isOpen: boolean;
  onClose: () => void;
  document: Document | null;
}

export const ViewDocumentModal: React.FC<ViewDocumentModalProps> = ({
  isOpen,
  onClose,
  document,
}) => {
  if (!isOpen || !document) return null;

  const getStatusBadgeStyle = (status: string) => {
    switch (status) {
      case 'Draft':
        return { background: 'rgba(56, 189, 248, 0.15)', color: '#38bdf8', border: '1px solid #38bdf8' };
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
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
          <div>
            <h2 style={{ color: 'var(--text-color)', margin: 0, fontSize: '1.4rem' }}>{document.title}</h2>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginTop: '0.5rem' }}>
              <span
                style={{
                  padding: '0.2rem 0.6rem',
                  borderRadius: '12px',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  ...getStatusBadgeStyle(document.status),
                }}
              >
                {document.status}
              </span>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Version {document.version}
              </span>
            </div>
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

        {/* Metadata */}
        <div
          style={{
            background: '#0f172a',
            borderRadius: '6px',
            padding: '0.75rem 1rem',
            marginBottom: '1.25rem',
            fontSize: '0.85rem',
            color: 'var(--text-muted)',
            display: 'flex',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.5rem',
          }}
        >
          <div>
            <strong>Author:</strong>{' '}
            {document.author ? `${document.author.name} (${document.author.email})` : document.authorId}
          </div>
          <div>
            <strong>Updated:</strong> {new Date(document.updatedAt).toLocaleString()}
          </div>
        </div>

        {/* Body Content */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            background: '#0f172a',
            border: '1px solid var(--border-color)',
            borderRadius: '8px',
            padding: '1.25rem',
            color: 'var(--text-color)',
            lineHeight: 1.6,
            whiteSpace: 'pre-wrap',
            fontSize: '0.95rem',
          }}
        >
          {document.body}
        </div>

        {/* Footer */}
        <div style={{ marginTop: '1.5rem', textAlign: 'right' }}>
          <button
            onClick={onClose}
            style={{
              padding: '0.6rem 1.4rem',
              borderRadius: '6px',
              background: 'var(--accent-color)',
              color: '#0f172a',
              border: 'none',
              cursor: 'pointer',
              fontWeight: 700,
              fontSize: '0.9rem',
            }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default ViewDocumentModal;
