import { Router } from 'express';
import authRoutes from './auth.routes';
import documentRoutes from './document.routes';
import { login, logout, getCurrentUser } from '../controllers/auth.controller';
import {
  submitDocument,
  approveDocument,
  rejectDocument,
  publishDocument,
  archiveDocument,
} from '../controllers/document.controller';
import { authenticateUser } from '../middleware/auth.middleware';

const router = Router();

// Auth routes namespace
router.use('/auth', authRoutes);

// Direct auth endpoint aliases
router.post('/login', login);
router.post('/logout', logout);
router.get('/me', authenticateUser, getCurrentUser);

// Direct workflow endpoint aliases (POST /submit, POST /approve, POST /reject, POST /publish, POST /archive)
router.post('/submit', authenticateUser, submitDocument);
router.post('/approve', authenticateUser, approveDocument);
router.post('/reject', authenticateUser, rejectDocument);
router.post('/publish', authenticateUser, publishDocument);
router.post('/archive', authenticateUser, archiveDocument);

// Document routes namespace
router.use('/documents', documentRoutes);

export default router;
