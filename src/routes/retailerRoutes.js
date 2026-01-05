import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { listRetailerProducts, createBulkOrders, downloadInvoice } from '../controllers/retailerController.js';

const router = Router();

router.get('/products', requireAuth('RETAILER'), listRetailerProducts);
router.post('/orders/bulk', requireAuth('RETAILER'), createBulkOrders);
router.get('/orders/:id/invoice', requireAuth('RETAILER'), downloadInvoice);

export default router;