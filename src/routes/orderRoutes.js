import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { createCustomOrder, createStandardOrder, createBulkOrder, listOrders, updateOrderStatus } from '../controllers/orderController.js';

const router = Router();

router.post('/custom', requireAuth(), createCustomOrder);
router.post('/standard', requireAuth(), createStandardOrder);
router.post('/bulk', requireAuth(), createBulkOrder);
router.get('/', requireAuth(), listOrders);
router.put('/:id/status', requireAuth('ADMIN'), updateOrderStatus);

export default router;
