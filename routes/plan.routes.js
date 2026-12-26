import { Router } from 'express';
import * as planController from '../controllers/plan.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { uploadSingle } from '../middleware/upload.middleware.js';

const router = Router();

// Public routes
router.get('/', planController.getPlans);

// Protected routes
router.get('/purchases', protect, planController.getMyPurchases);
router.get('/:id', planController.getPlan);
router.post('/:id/activate', protect, planController.activatePlan);

// ✅ Purchase route with Cloudinary file upload (multipart/form-data)
router.post(
  '/:id/purchase',
  protect,
  uploadSingle('paymentScreenshot'),
  planController.createPurchase
);

export default router;