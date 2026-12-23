import { body } from 'express-validator';

export const withdrawValidator = [
  body('amount')
    .notEmpty().withMessage('Amount is required')
    .isNumeric().withMessage('Amount must be a number')
    .custom((value) => value >= 100).withMessage('Minimum withdrawal is ₹100'),

  body('method')
    .notEmpty().withMessage('Payment method is required')
    .isIn(['upi', 'bank', 'paytm', 'crypto'])
    .withMessage('Invalid payment method'),

  body('paymentDetails')
    .notEmpty().withMessage('Payment details are required')
    .isObject().withMessage('Payment details must be an object'),
];

export const rejectWithdrawalValidator = [
  body('reason')
    .trim()
    .notEmpty().withMessage('Rejection reason is required')
    .isLength({ min: 5, max: 200 }).withMessage('Reason must be 5-200 characters'),
];