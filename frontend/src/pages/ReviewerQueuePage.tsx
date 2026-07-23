import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Document } from '../types';
import { documentService } from '../services/document.service';
import DocumentTable from '../components/DocumentTable';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';

interface ReviewerQueuePageProps {
  onEdit: (doc: Document) => void;
  onWorkflowAction: (doc: Document, action: 'SUBMIT' | 'APPROVE' | 'REJECT' | 'PUBLISH' | 'ARCHIVE') => void;
  onViewHistory: (doc: Document) => void;
  onView?: (doc: Document) => void;
  refreshKey?: number;
}

export const ReviewerQueuePage: React.FC<ReviewerQueuePageProps> = ({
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

  const fetchReviewQueue = async () => {
    setLoading(true);
    setError(null);
    try {
      const allDocs = await documentService.getDocuments();
      const submittedDocs = allDocs.filter((d) => d.status === 'Submitted');
      setDocuments(submittedDocs);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch review queue');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviewQueue();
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
        <h3 style={{ color: 'var(--text-color)' }}>Reviewer Queue</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.2rem' }}>
          Documents pending review and approval ({documents.length})
        </p>
      </div>

      <ErrorMessage message={error} onDismiss={() => setError(null)} />

      {loading ? (
        <LoadingSpinner message="Loading review queue..." />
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

export default ReviewerQueuePage;
