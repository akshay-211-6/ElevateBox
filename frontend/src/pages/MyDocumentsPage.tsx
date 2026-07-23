import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Document } from '../types';
import { documentService } from '../services/document.service';
import DocumentTable from '../components/DocumentTable';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import Button from '../components/common/Button';

interface MyDocumentsPageProps {
  onEdit: (doc: Document) => void;
  onWorkflowAction: (doc: Document, action: 'SUBMIT' | 'APPROVE' | 'REJECT' | 'PUBLISH' | 'ARCHIVE') => void;
  onViewHistory: (doc: Document) => void;
  onCreateClick: () => void;
  onView?: (doc: Document) => void;
  refreshKey?: number;
}

export const MyDocumentsPage: React.FC<MyDocumentsPageProps> = ({
  onEdit,
  onWorkflowAction,
  onViewHistory,
  onCreateClick,
  onView,
  refreshKey,
}) => {
  const { user } = useAuth();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMyDocuments = async () => {
    setLoading(true);
    setError(null);
    try {
      const allDocs = await documentService.getDocuments();
      const myDocs = allDocs.filter((d) => d.authorId === user?.id);
      setDocuments(myDocs);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch my documents');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyDocuments();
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
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h3 style={{ color: 'var(--text-color)' }}>My Documents</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.2rem' }}>
            Documents created and authored by you
          </p>
        </div>

        <Button variant="primary" onClick={onCreateClick}>
          + Create Document
        </Button>
      </div>

      <ErrorMessage message={error} onDismiss={() => setError(null)} />

      {loading ? (
        <LoadingSpinner message="Loading your documents..." />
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

export default MyDocumentsPage;
