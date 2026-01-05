import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { listInventory, createInventoryItem, updateInventoryItem, deleteInventoryItem } from '../controllers/inventoryController.js';

const router = Router();

router.get('/', requireAuth('ADMIN'), listInventory);
router.post('/', requireAuth('ADMIN'), createInventoryItem);
router.put('/:id', requireAuth('ADMIN'), updateInventoryItem);
router.delete('/:id', requireAuth('ADMIN'), deleteInventoryItem);

export default router;