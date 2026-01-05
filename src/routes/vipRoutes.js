import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { getVIPContent, listVIPCustomers, setVIP } from '../controllers/vipController.js';

const router = Router();

router.get('/content', requireAuth(), getVIPContent);
router.get('/customers', requireAuth('ADMIN'), listVIPCustomers);
router.put('/customers/:uid/vip', requireAuth('ADMIN'), setVIP);

export default router;