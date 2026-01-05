import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { listProducts, getProduct, createProduct, updateProduct, deleteProduct } from '../controllers/productController.js';

const router = Router();

router.get('/', listProducts);
router.get('/:id', getProduct);

// Admin only
router.post('/', requireAuth('ADMIN'), createProduct);
router.put('/:id', requireAuth('ADMIN'), updateProduct);
router.delete('/:id', requireAuth('ADMIN'), deleteProduct);

export default router;
