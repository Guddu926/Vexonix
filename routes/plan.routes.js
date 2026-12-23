import { Router } from 'express';
import * as planController from '../controllers/plan.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import validate from '../middleware/validate.middleware.js';
import { purchaseValidator } from '../validators/payment.validator.js';

const router = Router();

router.get('/', planController.getPlans);
router.get('/purchases', protect, planController.getMyPurchases);  // ✅ User purchases
router.get('/:id', planController.getPlan);
router.post('/:id/activate', protect, planController.activatePlan);
router.post('/:id/purchase', protect, purchaseValidator, validate, planController.createPurchase);  // ✅ New

export default router;