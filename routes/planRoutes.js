import express from 'express';
import { getPlans, purchasePlan } from '../controllers/planController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getPlans);
router.post('/purchase', protect, purchasePlan);

export default router;