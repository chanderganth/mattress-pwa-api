import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { listLayers, adminListLayers, createLayer, updateLayer, deleteLayer } from '../controllers/layerController.js';

const router = Router();

router.get('/', listLayers);
router.get('/admin', requireAuth('ADMIN'), adminListLayers);
router.post('/', requireAuth('ADMIN'), createLayer);
router.put('/:id', requireAuth('ADMIN'), updateLayer);
router.delete('/:id', requireAuth('ADMIN'), deleteLayer);

export default router;