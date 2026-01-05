import { Router } from 'express';
import productRoutes from './productRoutes.js';
import layerRoutes from './layerRoutes.js';
import orderRoutes from './orderRoutes.js';
import inventoryRoutes from './inventoryRoutes.js';
import vipRoutes from './vipRoutes.js';
import iotRoutes from './iotRoutes.js';
import uploadRoutes from './uploadRoutes.js';
import adminRoutes from './adminRoutes.js';
import userRoutes from './userRoutes.js';
import retailerRoutes from './retailerRoutes.js';
import authRoutes from './authRoutes.js';

const router = Router();

router.get('/health', (req, res) => res.json({ status: 'ok' }));

router.use('/auth', authRoutes);
router.use('/products', productRoutes);
router.use('/layers', layerRoutes);
router.use('/orders', orderRoutes);
router.use('/inventory', inventoryRoutes);
router.use('/vip', vipRoutes);
router.use('/iot', iotRoutes);
router.use('/uploads', uploadRoutes);
router.use('/admin', adminRoutes);
router.use('/users', userRoutes);
router.use('/retailer', retailerRoutes);

export default router;
