import { Router } from 'express';
import { register, login, getProfile, updateProfile, verifyToken, verifyOTP, resendOTP } from '../controllers/authController.js';

const router = Router();

// Public routes
router.post('/register', register);
router.post('/login', login);
router.post('/verify-otp', verifyOTP);
router.post('/resend-otp', resendOTP);

// Protected routes
router.get('/profile', verifyToken, getProfile);
router.put('/profile', verifyToken, updateProfile);

export default router;
