import { Router } from 'express';
import * as walletController from '../controllers/wallet.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import validate from '../middleware/validate.middleware.js';
import { withdrawValidator } from '../validators/wallet.validator.js';

const router = Router();

router.get('/', protect, walletController.getWallet);
router.get('/transactions', protect, walletController.getTransactions);

// ✅ Withdrawal routes
router.post('/withdraw', protect, withdrawValidator, validate, walletController.createWithdrawal);
router.get('/withdrawals', protect, walletController.getWithdrawals);
router.get('/withdrawals/:id', protect, walletController.getWithdrawalById);

export default router;