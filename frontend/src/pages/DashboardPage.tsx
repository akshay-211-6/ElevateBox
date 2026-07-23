import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Document } from '../types';
import { documentService } from '../services/document.service';
import DocumentTable from '../components/DocumentTable';
import { StatCard } from '../components/common/Card';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';

interface DashboardPageProps {
  onEdit: (doc: Document) => void;
  onWorkflowAction: (doc: Document, action: 'SUBMIT' | 'APPROVE' | 'REJECT' | 'PUBLISH' | 'ARCHIVE') => void;
  onViewHistory: (doc: Document) => void;
  onView?: (doc: Document) => void;
  refreshKey?: number;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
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

  const fetchDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      const docs = await documentService.getDocuments();
      setDocuments(docs);
    } catch (err: any) {
      setError(err.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [user, refreshKey]);

  const totalCount = documents.length;
  const myDraftsCount = documents.filter((d) => d.authorId === user?.id && d.status === 'Draft').length;
  const pendingReviewCount = documents.filter((d) => d.status === 'Submitted').length;
  const publishedCount = documents.filter((d) => d.status === 'Published').length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Metric Cards Grid */}
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
        <StatCard title="TOTAL DOCUMENTS" value={totalCount} color="var(--accent-color)" />
        <StatCard title="MY DRAFTS" value={myDraftsCount} color="#38bdf8" />
        <StatCard title="PENDING REVIEW" value={pendingReviewCount} color="#f59e0b" />
        <StatCard title="PUBLISHED" value={publishedCount} color="#22c55e" />
      </div>

      {/* Main Recent Activity Table */}
      <div
        style={{
          background: 'var(--card-bg)',
          border: '1px solid var(--border-color)',
          borderRadius: '12px',
          padding: '1.5rem 2rem',
        }}
      >
        <div style={{ marginBottom: '1.5rem' }}>
          <h3 style={{ color: 'var(--text-color)' }}>Recent Documents</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.2rem' }}>
            System overview and recent activity
          </p>
        </div>

        <ErrorMessage message={error} onDismiss={() => setError(null)} />

        {loading ? (
          <LoadingSpinner message="Loading dashboard documents..." />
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
    </div>
  );
};

export default DashboardPage;
