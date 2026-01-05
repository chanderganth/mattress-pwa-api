import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { fold, unfold, changeSize, raiseBed, lowerBed, adjustFirmness } from '../controllers/iotController.js';

const router = Router();

router.post('/fold', requireAuth('ADMIN'), fold);
router.post('/unfold', requireAuth('ADMIN'), unfold);
router.post('/change-size', requireAuth('ADMIN'), changeSize);
router.post('/raise-bed', requireAuth('ADMIN'), raiseBed);
router.post('/lower-bed', requireAuth('ADMIN'), lowerBed);
router.post('/firmness', requireAuth('ADMIN'), adjustFirmness);

export default router;