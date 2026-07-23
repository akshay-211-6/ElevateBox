import React from 'react';
import { Document, User } from '../types';

interface DocumentTableProps {
  documents: Document[];
  currentUser: User | null;
  onEdit: (doc: Document) => void;
  onWorkflowAction: (doc: Document, action: 'SUBMIT' | 'APPROVE' | 'REJECT' | 'PUBLISH' | 'ARCHIVE') => void;
  onViewHistory: (doc: Document) => void;
  onView?: (doc: Document) => void;
}

export const DocumentTable: React.FC<DocumentTableProps> = ({
  documents,
  currentUser,
  onEdit,
  onWorkflowAction,
  onViewHistory,
  onView,
}) => {
  if (documents.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted)', background: '#0f172a', borderRadius: '8px' }}>
        No documents available.
      </div>
    );
  }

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

  const userRole = currentUser?.role;

  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            <th style={{ padding: '0.75rem 1rem' }}>TITLE</th>
            <th style={{ padding: '0.75rem 1rem' }}>AUTHOR</th>
            <th style={{ padding: '0.75rem 1rem' }}>STATUS</th>
            <th style={{ padding: '0.75rem 1rem' }}>VERSION</th>
            <th style={{ padding: '0.75rem 1rem' }}>UPDATED AT</th>
            <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>ACTIONS</th>
          </tr>
        </thead>
        <tbody>
          {documents.map((doc) => {
            const isOwner = currentUser?.id === doc.authorId;

            // Strict Role & Ownership Action Permission Rules
            const canEdit = isOwner && (doc.status === 'Draft' || doc.status === 'Rejected') && (userRole === 'author' || userRole === 'admin');
            const canSubmit = isOwner && doc.status === 'Draft' && (userRole === 'author' || userRole === 'admin');
            const canApprove = !isOwner && doc.status === 'Submitted' && (userRole === 'reviewer' || userRole === 'admin');
            const canReject = !isOwner && doc.status === 'Submitted' && (userRole === 'reviewer' || userRole === 'admin');
            const canPublish = doc.status === 'Approved' && (userRole === 'reviewer' || userRole === 'admin');
            const canArchive = doc.status !== 'Archived' && userRole === 'admin';

            return (
              <tr
                key={doc.id}
                style={{
                  borderBottom: '1px solid var(--border-color)',
                  transition: 'background 0.15s',
                }}
              >
                <td style={{ padding: '1rem', fontWeight: 600 }}>
                  {onView ? (
                    <span
                      onClick={() => onView(doc)}
                      style={{ cursor: 'pointer', color: 'var(--accent-color)', textDecoration: 'none' }}
                      title="Click to view document"
                    >
                      {doc.title}
                    </span>
                  ) : (
                    doc.title
                  )}
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 400, marginTop: '0.2rem' }}>
                    {doc.body.length > 60 ? `${doc.body.substring(0, 60)}...` : doc.body}
                  </div>
                </td>
                <td style={{ padding: '1rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                  {doc.author ? `${doc.author.name} (${doc.author.role})` : doc.authorId}
                </td>
                <td style={{ padding: '1rem' }}>
                  <span
                    style={{
                      padding: '0.25rem 0.6rem',
                      borderRadius: '12px',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      ...getStatusBadgeStyle(doc.status),
                    }}
                  >
                    {doc.status}
                  </span>
                </td>
                <td style={{ padding: '1rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                  v{doc.version}
                </td>
                <td style={{ padding: '1rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  {new Date(doc.updatedAt).toLocaleDateString()}
                </td>
                <td style={{ padding: '1rem', textAlign: 'right' }}>
                  <div style={{ display: 'flex', gap: '0.4rem', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                    {onView && (
                      <button
                        onClick={() => onView(doc)}
                        style={{
                          padding: '0.35rem 0.7rem',
                          borderRadius: '6px',
                          background: 'var(--accent-color)',
                          color: '#0f172a',
                          border: 'none',
                          cursor: 'pointer',
                          fontWeight: 700,
                          fontSize: '0.8rem',
                        }}
                      >
                        View
                      </button>
                    )}

                    <button
                      onClick={() => onViewHistory(doc)}
                      style={{
                        padding: '0.35rem 0.7rem',
                        borderRadius: '6px',
                        background: 'transparent',
                        color: 'var(--text-muted)',
                        border: '1px solid var(--border-color)',
                        cursor: 'pointer',
                        fontWeight: 600,
                        fontSize: '0.8rem',
                      }}
                    >
                      History
                    </button>

                    {canEdit && (
                      <button
                        onClick={() => onEdit(doc)}
                        style={{
                          padding: '0.35rem 0.7rem',
                          borderRadius: '6px',
                          background: 'transparent',
                          color: 'var(--accent-color)',
                          border: '1px solid var(--accent-color)',
                          cursor: 'pointer',
                          fontWeight: 600,
                          fontSize: '0.8rem',
                        }}
                      >
                        Edit
                      </button>
                    )}

                    {canSubmit && (
                      <button
                        onClick={() => onWorkflowAction(doc, 'SUBMIT')}
                        style={{
                          padding: '0.35rem 0.7rem',
                          borderRadius: '6px',
                          background: '#f59e0b',
                          color: '#0f172a',
                          border: 'none',
                          cursor: 'pointer',
                          fontWeight: 700,
                          fontSize: '0.8rem',
                        }}
                      >
                        Submit
                      </button>
                    )}

                    {canApprove && (
                      <button
                        onClick={() => onWorkflowAction(doc, 'APPROVE')}
                        style={{
                          padding: '0.35rem 0.7rem',
                          borderRadius: '6px',
                          background: '#22c55e',
                          color: '#0f172a',
                          border: 'none',
                          cursor: 'pointer',
                          fontWeight: 700,
                          fontSize: '0.8rem',
                        }}
                      >
                        Approve
                      </button>
                    )}

                    {canReject && (
                      <button
                        onClick={() => onWorkflowAction(doc, 'REJECT')}
                        style={{
                          padding: '0.35rem 0.7rem',
                          borderRadius: '6px',
                          background: '#ef4444',
                          color: '#ffffff',
                          border: 'none',
                          cursor: 'pointer',
                          fontWeight: 700,
                          fontSize: '0.8rem',
                        }}
                      >
                        Reject
                      </button>
                    )}

                    {canPublish && (
                      <button
                        onClick={() => onWorkflowAction(doc, 'PUBLISH')}
                        style={{
                          padding: '0.35rem 0.7rem',
                          borderRadius: '6px',
                          background: '#38bdf8',
                          color: '#0f172a',
                          border: 'none',
                          cursor: 'pointer',
                          fontWeight: 700,
                          fontSize: '0.8rem',
                        }}
                      >
                        Publish
                      </button>
                    )}

                    {canArchive && (
                      <button
                        onClick={() => onWorkflowAction(doc, 'ARCHIVE')}
                        style={{
                          padding: '0.35rem 0.7rem',
                          borderRadius: '6px',
                          background: 'transparent',
                          color: 'var(--text-muted)',
                          border: '1px solid var(--border-color)',
                          cursor: 'pointer',
                          fontWeight: 600,
                          fontSize: '0.8rem',
                        }}
                      >
                        Archive
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default DocumentTable;
