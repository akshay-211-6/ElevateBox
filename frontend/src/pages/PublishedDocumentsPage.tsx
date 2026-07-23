import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Document } from '../types';
import { documentService } from '../services/document.service';
import DocumentTable from '../components/DocumentTable';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';

interface PublishedDocumentsPageProps {
  onEdit: (doc: Document) => void;
  onWorkflowAction: (doc: Document, action: 'SUBMIT' | 'APPROVE' | 'REJECT' | 'PUBLISH' | 'ARCHIVE') => void;
  onViewHistory: (doc: Document) => void;
  onView?: (doc: Document) => void;
  refreshKey?: number;
}

export const PublishedDocumentsPage: React.FC<PublishedDocumentsPageProps> = ({
  onEdit,
  onWorkflowAction,
  onViewHistory,
  onView,
  refreshKey,
}) => {
  const { user } = useAuth();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPublishedDocuments = async () => {
    setLoading(true);
    setError(null);
    try {
      const allDocs = await documentService.getDocuments();
      const publishedDocs = allDocs.filter((d) => d.status === 'Published');
      setDocuments(publishedDocs);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch published documents');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPublishedDocuments();
  }, [user, refreshKey]);

  return (
    <div
      style={{
        background: 'var(--card-bg)',
        border: '1px solid var(--border-color)',
        borderRadius: '12px',
        padding: '1.5rem 2rem',
      }}
    >
      <div style={{ marginBottom: '1.5rem' }}>
        <h3 style={{ color: 'var(--text-color)' }}>Published Documents</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.2rem' }}>
          Official published knowledge repository ({documents.length})
        </p>
      </div>

      <ErrorMessage message={error} onDismiss={() => setError(null)} />

      {loading ? (
        <LoadingSpinner message="Loading published documents..." />
      ) : (
        <DocumentTable
          documents={documents}
          currentUser={user}
          onEdit={onEdit}
          onWorkflowAction={onWorkflowAction}
          onViewHistory={onViewHistory}
          onView={onView}
        />
      )}
    </div>
  );
};

export default PublishedDocumentsPage;
