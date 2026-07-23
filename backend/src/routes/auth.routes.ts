import { Router } from 'express';
import { getSeededUsers, login, logout, getCurrentUser } from '../controllers/auth.controller';
import { authenticateUser } from '../middleware/auth.middleware';

const router = Router();

router.get('/users', getSeededUsers);
router.post('/login', login);
router.post('/logout', logout);
router.get('/me', authenticateUser, getCurrentUser);

export default router;
