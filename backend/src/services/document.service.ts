import { prisma } from '../prisma/client';
import { documentRepository } from '../repositories/document.repository';
import { UserDTO } from '../types';
import { validateStateTransition, WorkflowAction } from '../utils/workflow.engine';

export class DocumentService {
  async getDocuments(user: UserDTO) {
    if (user.role === 'viewer') {
      return documentRepository.findAll({ status: 'Published' });
    }
    return documentRepository.findAll();
  }

  async getDocumentById(id: string, user?: UserDTO) {
    const document = await documentRepository.findById(id);
    if (!document) {
      const error: any = new Error('Document not found');
      error.statusCode = 404;
      throw error;
    }

    if (user && user.role === 'viewer' && document.status !== 'Published') {
      const error: any = new Error('Forbidden: Viewers can only view Published documents');
      error.statusCode = 403;
      throw error;
    }

    return document;
  }

  async getDocumentHistory(id: string, user: UserDTO) {
    const document = await this.getDocumentById(id, user);
    return documentRepository.getAuditLogsByDocumentId(document.id);
  }

  async createDocument(user: UserDTO, data: { title: string; body: string }) {
    if (user.role !== 'author' && user.role !== 'admin') {
      const error: any = new Error('Forbidden: Only authors can create documents');
      error.statusCode = 403;
      throw error;
    }

    if (!data.title || data.title.trim() === '') {
      const error: any = new Error('Title cannot be empty');
      error.statusCode = 400;
      throw error;
    }

    if (!data.body || data.body.trim() === '') {
      const error: any = new Error('Body cannot be empty');
      error.statusCode = 400;
      throw error;
    }

    return prisma.$transaction(async (tx) => {
      const doc = await documentRepository.create(
        {
          title: data.title.trim(),
          body: data.body.trim(),
          authorId: user.id,
          status: 'Draft',
        },
        tx
      );

      await documentRepository.createAuditLog(
        {
          documentId: doc.id,
          actorId: user.id,
          action: 'Created',
          oldStatus: null,
          newStatus: 'Draft',
          comment: 'Document created',
        },
        tx
      );

      return doc;
    });
  }

  async updateDocument(
    id: string,
    user: UserDTO,
    data: { title?: string; body?: string; expectedVersion?: number }
  ) {
    return prisma.$transaction(async (tx) => {
      const existingDoc = await documentRepository.findById(id, tx);
      if (!existingDoc) {
        const error: any = new Error('Document not found');
        error.statusCode = 404;
        throw error;
      }

      // Optimistic Concurrency Control check
      if (data.expectedVersion !== undefined && data.expectedVersion !== existingDoc.version) {
        const error: any = new Error(
          'This document has been modified by another user. Refresh and try again.'
        );
        error.statusCode = 409;
        throw error;
      }

      if (existingDoc.authorId !== user.id) {
        const error: any = new Error('Forbidden: Only the author can edit this document');
        error.statusCode = 403;
        throw error;
      }

      if (existingDoc.status !== 'Draft' && existingDoc.status !== 'Rejected') {
        const error: any = new Error(
          `Cannot edit document with status '${existingDoc.status}'. Only Draft or Rejected documents can be edited.`
        );
        error.statusCode = 400;
        throw error;
      }

      if (data.title !== undefined && (!data.title || data.title.trim() === '')) {
        const error: any = new Error('Title cannot be empty');
        error.statusCode = 400;
        throw error;
      }

      if (data.body !== undefined && (!data.body || data.body.trim() === '')) {
        const error: any = new Error('Body cannot be empty');
        error.statusCode = 400;
        throw error;
      }

      const updateData: { title?: string; body?: string; status?: string } = {};
      if (data.title !== undefined) updateData.title = data.title.trim();
      if (data.body !== undefined) updateData.body = data.body.trim();

      if (existingDoc.status === 'Rejected') {
        updateData.status = 'Draft';
      }

      // Update document & auto-increment version
      const updatedDoc = await documentRepository.update(id, updateData, tx, true);

      await documentRepository.createAuditLog(
        {
          documentId: id,
          actorId: user.id,
          action: 'Edited',
          oldStatus: existingDoc.status,
          newStatus: updatedDoc.status,
          comment: 'Document content updated',
        },
        tx
      );

      return updatedDoc;
    });
  }

  async performWorkflowAction(
    id: string,
    action: WorkflowAction,
    user: UserDTO,
    expectedVersion?: number
  ) {
    return prisma.$transaction(async (tx) => {
      const document = await documentRepository.findById(id, tx);
      if (!document) {
        const error: any = new Error('Document not found');
        error.statusCode = 404;
        throw error;
      }

      // Optimistic Concurrency Control check
      if (expectedVersion !== undefined && expectedVersion !== document.version) {
        const error: any = new Error(
          'This document has been modified by another user. Refresh and try again.'
        );
        error.statusCode = 409;
        throw error;
      }

      const targetStatus = validateStateTransition(
        document.status,
        action,
        user.role,
        user.id,
        document.authorId
      );

      // Update status & auto-increment version
      const updatedDoc = await documentRepository.update(id, { status: targetStatus }, tx, true);

      const actionNameMap: Record<WorkflowAction, string> = {
        SUBMIT: 'Submitted',
        APPROVE: 'Approved',
        REJECT: 'Rejected',
        PUBLISH: 'Published',
        ARCHIVE: 'Archived',
      };

      await documentRepository.createAuditLog(
        {
          documentId: id,
          actorId: user.id,
          action: actionNameMap[action],
          oldStatus: document.status,
          newStatus: targetStatus,
          comment: `Document status transitioned from ${document.status} to ${targetStatus}`,
        },
        tx
      );

      return updatedDoc;
    });
  }
}

export const documentService = new DocumentService();
