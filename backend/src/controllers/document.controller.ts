import { Response } from 'express';
import { AuthRequest } from '../types';
import { documentService } from '../services/document.service';
import { WorkflowAction } from '../utils/workflow.engine';

export async function getDocuments(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Authentication required' });
      return;
    }
    const documents = await documentService.getDocuments(req.user);
    res.json({ documents });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({ message: error.message || 'Failed to fetch documents' });
  }
}

export async function getDocumentById(req: AuthRequest, res: Response): Promise<void> {
  try {
    const id = req.params.id as string;
    const document = await documentService.getDocumentById(id, req.user);
    res.json({ document });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({ message: error.message || 'Failed to fetch document' });
  }
}

export async function getDocumentHistory(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Authentication required' });
      return;
    }
    const id = req.params.id as string;
    const history = await documentService.getDocumentHistory(id, req.user);
    res.json({ history });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({ message: error.message || 'Failed to fetch document history' });
  }
}

export async function createDocument(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Authentication required' });
      return;
    }
    const { title, body } = req.body;
    const document = await documentService.createDocument(req.user, { title, body });
    res.status(201).json({ document });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({ message: error.message || 'Failed to create document' });
  }
}

export async function updateDocument(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Authentication required' });
      return;
    }
    const id = req.params.id as string;
    const { title, body, expectedVersion, version } = req.body;
    const targetVersion = expectedVersion !== undefined ? expectedVersion : version;

    const document = await documentService.updateDocument(id, req.user, {
      title,
      body,
      expectedVersion: targetVersion !== undefined ? Number(targetVersion) : undefined,
    });
    res.json({ document });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({ message: error.message || 'Failed to update document' });
  }
}

async function handleWorkflowAction(req: AuthRequest, res: Response, action: WorkflowAction): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Authentication required' });
      return;
    }
    const id = (req.params.id || req.body.documentId || req.body.id) as string;
    if (!id) {
      res.status(400).json({ message: 'Document ID is required' });
      return;
    }
    const expectedVersion = req.body.expectedVersion !== undefined ? req.body.expectedVersion : req.body.version;
    const targetVersion = expectedVersion !== undefined ? Number(expectedVersion) : undefined;

    const document = await documentService.performWorkflowAction(id, action, req.user, targetVersion);
    res.json({ message: `Document action '${action}' successful`, document });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({ message: error.message || `Failed to perform action '${action}'` });
  }
}

export async function submitDocument(req: AuthRequest, res: Response): Promise<void> {
  return handleWorkflowAction(req, res, 'SUBMIT');
}

export async function approveDocument(req: AuthRequest, res: Response): Promise<void> {
  return handleWorkflowAction(req, res, 'APPROVE');
}

export async function rejectDocument(req: AuthRequest, res: Response): Promise<void> {
  return handleWorkflowAction(req, res, 'REJECT');
}

export async function publishDocument(req: AuthRequest, res: Response): Promise<void> {
  return handleWorkflowAction(req, res, 'PUBLISH');
}

export async function archiveDocument(req: AuthRequest, res: Response): Promise<void> {
  return handleWorkflowAction(req, res, 'ARCHIVE');
}
