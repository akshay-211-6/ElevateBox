import React, { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { MyDocumentsPage } from './pages/MyDocumentsPage';
import { ReviewerQueuePage } from './pages/ReviewerQueuePage';
import { PublishedDocumentsPage } from './pages/PublishedDocumentsPage';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Navbar, TabType } from './components/Navbar';
import { DocumentModal } from './components/DocumentModal';
import { AuditHistoryModal } from './components/AuditHistoryModal';
import { ViewDocumentModal } from './components/ViewDocumentModal';
import { ConfirmModal } from './components/common/ConfirmModal';
import { ErrorMessage } from './components/common/ErrorMessage';
import { Document } from './types';
import { documentService } from './services/document.service';
import './styles/global.css';

const MainContent: React.FC = () => {
  const { user, loading } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState<number>(0);

  const triggerRefresh = () => setRefreshKey((prev) => prev + 1);

  // Modals state
  const [isDocModalOpen, setIsDocModalOpen] = useState<boolean>(false);
  const [editingDoc, setEditingDoc] = useState<Document | null>(null);

  const [isHistoryOpen, setIsHistoryOpen] = useState<boolean>(false);
  const [historyDoc, setHistoryDoc] = useState<Document | null>(null);

  const [isViewOpen, setIsViewOpen] = useState<boolean>(false);
  const [viewingDoc, setViewingDoc] = useState<Document | null>(null);

  // Confirm Modal state
  const [isConfirmOpen, setIsConfirmOpen] = useState<boolean>(false);
  const [confirmConfig, setConfirmConfig] = useState<{
    title: string;
    message: string;
    confirmText: string;
    confirmVariant: 'primary' | 'danger' | 'success' | 'warning';
    action: () => Promise<void>;
  } | null>(null);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <p style={{ color: 'var(--text-muted)' }}>Loading application session...</p>
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  // Adjust active tab if user is viewer
  const isViewer = user.role === 'viewer';
  const effectiveTab = isViewer ? 'published' : activeTab;

  const handleOpenCreate = () => {
    setEditingDoc(null);
    setIsDocModalOpen(true);
  };

  const handleOpenEdit = (doc: Document) => {
    setEditingDoc(doc);
    setIsDocModalOpen(true);
  };

  const handleOpenHistory = (doc: Document) => {
    setHistoryDoc(doc);
    setIsHistoryOpen(true);
  };

  const handleOpenView = (doc: Document) => {
    setViewingDoc(doc);
    setIsViewOpen(true);
  };

  const handleSaveDocument = async (data: { title: string; body: string; expectedVersion?: number }) => {
    setGlobalError(null);
    try {
      if (editingDoc) {
        await documentService.updateDocument(editingDoc.id, {
          title: data.title,
          body: data.body,
          expectedVersion: data.expectedVersion,
        });
      } else {
        await documentService.createDocument({
          title: data.title,
          body: data.body,
        });
      }
      triggerRefresh();
    } catch (err: any) {
      setGlobalError(err.message || 'Operation failed');
      throw err;
    }
  };

  const executeWorkflowAction = async (
    doc: Document,
    action: 'SUBMIT' | 'APPROVE' | 'REJECT' | 'PUBLISH' | 'ARCHIVE'
  ) => {
    setGlobalError(null);
    try {
      switch (action) {
        case 'SUBMIT':
          await documentService.submitDocument(doc.id, doc.version);
          break;
        case 'APPROVE':
          await documentService.approveDocument(doc.id, doc.version);
          break;
        case 'REJECT':
          await documentService.rejectDocument(doc.id, doc.version);
          break;
        case 'PUBLISH':
          await documentService.publishDocument(doc.id, doc.version);
          break;
        case 'ARCHIVE':
          await documentService.archiveDocument(doc.id, doc.version);
          break;
      }
      triggerRefresh();
    } catch (err: any) {
      setGlobalError(err.message || `Failed to perform action '${action}'`);
      throw err;
    }
  };

  const handleWorkflowActionTrigger = (
    doc: Document,
    action: 'SUBMIT' | 'APPROVE' | 'REJECT' | 'PUBLISH' | 'ARCHIVE'
  ) => {
    // Show confirmation modal for critical actions like REJECT or ARCHIVE
    if (action === 'REJECT') {
      setConfirmConfig({
        title: 'Confirm Document Rejection',
        message: `Are you sure you want to reject "${doc.title}"? The author will be notified to make updates.`,
        confirmText: 'Reject Document',
        confirmVariant: 'danger',
        action: () => executeWorkflowAction(doc, 'REJECT'),
      });
      setIsConfirmOpen(true);
      return;
    }

    if (action === 'ARCHIVE') {
      setConfirmConfig({
        title: 'Confirm Document Archival',
        message: `Are you sure you want to archive "${doc.title}"? Archived documents cannot be edited or submitted.`,
        confirmText: 'Archive Document',
        confirmVariant: 'warning',
        action: () => executeWorkflowAction(doc, 'ARCHIVE'),
      });
      setIsConfirmOpen(true);
      return;
    }

    // Direct execution for SUBMIT, APPROVE, PUBLISH
    executeWorkflowAction(doc, action);
  };

  return (
    <ProtectedRoute>
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <Navbar
          activeTab={effectiveTab}
          onTabChange={setActiveTab}
          onOpenCreateModal={handleOpenCreate}
        />

        <main style={{ flex: 1, maxWidth: '1100px', width: '100%', margin: '0 auto 3rem auto', padding: '0 1rem' }}>
          <ErrorMessage message={globalError} onDismiss={() => setGlobalError(null)} />

          {effectiveTab === 'dashboard' && (
            <DashboardPage
              onEdit={handleOpenEdit}
              onWorkflowAction={handleWorkflowActionTrigger}
              onViewHistory={handleOpenHistory}
              onView={handleOpenView}
              refreshKey={refreshKey}
            />
          )}

          {effectiveTab === 'my-documents' && (
            <MyDocumentsPage
              onEdit={handleOpenEdit}
              onWorkflowAction={handleWorkflowActionTrigger}
              onViewHistory={handleOpenHistory}
              onCreateClick={handleOpenCreate}
              onView={handleOpenView}
              refreshKey={refreshKey}
            />
          )}

          {effectiveTab === 'reviewer-queue' && (
            <ReviewerQueuePage
              onEdit={handleOpenEdit}
              onWorkflowAction={handleWorkflowActionTrigger}
              onViewHistory={handleOpenHistory}
              onView={handleOpenView}
              refreshKey={refreshKey}
            />
          )}

          {effectiveTab === 'published' && (
            <PublishedDocumentsPage
              onEdit={handleOpenEdit}
              onWorkflowAction={handleWorkflowActionTrigger}
              onViewHistory={handleOpenHistory}
              onView={handleOpenView}
              refreshKey={refreshKey}
            />
          )}
        </main>

        {/* Reusable Modals */}
        <DocumentModal
          isOpen={isDocModalOpen}
          onClose={() => setIsDocModalOpen(false)}
          onSubmit={handleSaveDocument}
          initialData={editingDoc}
        />

        <ViewDocumentModal
          isOpen={isViewOpen}
          onClose={() => setIsViewOpen(false)}
          document={viewingDoc}
        />

        <AuditHistoryModal
          isOpen={isHistoryOpen}
          onClose={() => setIsHistoryOpen(false)}
          document={historyDoc}
        />

        {confirmConfig && (
          <ConfirmModal
            isOpen={isConfirmOpen}
            onClose={() => setIsConfirmOpen(false)}
            title={confirmConfig.title}
            message={confirmConfig.message}
            confirmText={confirmConfig.confirmText}
            confirmVariant={confirmConfig.confirmVariant}
            onConfirm={confirmConfig.action}
          />
        )}
      </div>
    </ProtectedRoute>
  );
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <MainContent />
    </AuthProvider>
  );
};

export default App;
