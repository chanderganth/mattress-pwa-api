import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { analytics } from '../controllers/adminController.js';

const router = Router();

router.get('/analytics', requireAuth('ADMIN'), analytics);

export default router;