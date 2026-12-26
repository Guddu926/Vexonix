import { Router } from 'express';
import { protect } from '../middleware/auth.middleware.js';
import { uploadFields } from '../middleware/upload.middleware.js';
import * as kycController from '../controllers/kyc.controller.js';

const router = Router();

// KYC upload fields
const kycUpload = uploadFields([
  { name: 'aadhaarFront', maxCount: 1 },
  { name: 'aadhaarBack', maxCount: 1 },
  { name: 'panCard', maxCount: 1 },
  { name: 'selfie', maxCount: 1 },
]);

router.post('/submit', protect, kycUpload, kycController.submitKYC);
router.get('/me', protect, kycController.getMyKYC);

export default router;