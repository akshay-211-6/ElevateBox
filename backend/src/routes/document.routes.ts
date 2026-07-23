import { Router } from 'express';
import {
  getDocuments,
  getDocumentById,
  getDocumentHistory,
  createDocument,
  updateDocument,
  submitDocument,
  approveDocument,
  rejectDocument,
  publishDocument,
  archiveDocument,
} from '../controllers/document.controller';
import { authenticateUser, requireRole } from '../middleware/auth.middleware';

const router = Router();

// Protect all document routes with authentication
router.use(authenticateUser);

router.get('/', getDocuments);
router.get('/:id', getDocumentById);
router.get('/:id/history', getDocumentHistory);
router.post('/', requireRole('author', 'admin'), createDocument);
router.put('/:id', updateDocument);

// Workflow action routes
router.post('/:id/submit', submitDocument);
router.post('/:id/approve', approveDocument);
router.post('/:id/reject', rejectDocument);
router.post('/:id/publish', publishDocument);
router.post('/:id/archive', archiveDocument);

export default router;
