import { body } from 'express-validator';

export const purchaseValidator = [
  body('amount')
    .notEmpty().withMessage('Amount is required')
    .isNumeric().withMessage('Amount must be a number')
    .custom((value) => value > 0).withMessage('Amount must be positive'),

  body('method')
    .notEmpty().withMessage('Payment method is required')
    .isIn(['upi', 'bank', 'paytm', 'crypto'])
    .withMessage('Invalid payment method'),

  body('paymentDetails')
    .notEmpty().withMessage('Payment details are required')
    .isObject().withMessage('Payment details must be an object'),
];