import { Router } from 'express';
import * as authController from '../controllers/auth.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import validate from '../middleware/validate.middleware.js';
import { registerValidator, loginValidator } from '../validators/auth.validator.js';
import { authLimiter } from '../middleware/rateLimiter.middleware.js';

const router = Router();

// ===== Public Routes =====

// ✅ Sponsor verification
router.get('/verify-sponsor/:sponsorId', authController.verifySponsor);

// ✅ Auth (Register, Login, Refresh)
router.post('/register', authLimiter, registerValidator, validate, authController.register);
router.post('/login', authLimiter, loginValidator, validate, authController.login);
router.post('/refresh', authController.refresh);

// ✅ OTP Verification (NEW)
router.post('/verify-otp', authController.verifyEmailOtp);

// ✅ Legacy token verification (optional)
router.post('/verify-email/:token', authController.verifyEmail);

// ✅ Forgot / Reset password
router.post('/forgot-password', authLimiter, authController.forgotPassword);
router.post('/reset-password/:token', authController.resetPassword);

// ===== Protected Routes =====

router.post('/logout', protect, authController.logout);
router.get('/me', protect, authController.getMe);
router.post('/resend-verification', protect, authController.resendVerification);
router.post('/resend-otp', protect, authController.resendOtp);  // ✅ NEW
router.post('/change-password', protect, authController.changePassword);

export default router;