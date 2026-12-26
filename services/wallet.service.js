import Wallet from '../models/Wallet.model.js';
import Transaction from '../models/Transaction.model.js';
import Withdrawal from '../models/Withdrawal.model.js';
import Notification from '../models/Notification.model.js';
import AdminLog from '../models/AdminLog.model.js';
import KYC from '../models/KYC.model.js';
import ApiError from '../utils/ApiError.js';
import { emitToUser, emitToAdmins } from '../utils/socketEmitter.js';

// ===============================
// GET WALLET
// ===============================
export const getWallet = async (userId) => {
  const wallet = await Wallet.findOne({ user: userId });
  if (!wallet) throw new ApiError(404, 'Wallet not found');
  return wallet;
};

// ===============================
// GET TRANSACTIONS
// ===============================
export const getTransactions = async (userId, limit = 50, page = 1) => {
  const skip = (page - 1) * limit;
  const [transactions, total] = await Promise.all([
    Transaction.find({ user: userId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Transaction.countDocuments({ user: userId }),
  ]);
  return { transactions, total, page, limit };
};

// ===============================
// CREATE WITHDRAWAL REQUEST (User)
// ===============================
export const createWithdrawal = async (userId, { amount, method, paymentDetails }) => {
  // ✅ KYC check — withdrawal ke liye mandatory
  const kyc = await KYC.findOne({ user: userId, status: 'approved' });
  if (!kyc) {
    throw new ApiError(
      403,
      'KYC verification required for withdrawal. Please submit KYC first.'
    );
  }

  const wallet = await Wallet.findOne({ user: userId });
  if (!wallet) throw new ApiError(404, 'Wallet not found');

  // Validate amount
  const numAmount = Number(amount);
  if (isNaN(numAmount) || numAmount <= 0) {
    throw new ApiError(400, 'Invalid amount');
  }
  if (numAmount < 100) {
    throw new ApiError(400, 'Minimum withdrawal amount is ₹100');
  }
  if (wallet.balance < numAmount) {
    throw new ApiError(400, `Insufficient balance. Available: ₹${wallet.balance}`);
  }

  // Check existing pending withdrawal
  const pending = await Withdrawal.findOne({ user: userId, status: 'pending' });
  if (pending) {
    throw new ApiError(400, 'You already have a pending withdrawal request');
  }

  // Create withdrawal
  const withdrawal = await Withdrawal.create({
    user: userId,
    wallet: wallet._id,
    amount: numAmount,
    method,
    paymentDetails: paymentDetails || {},
    status: 'pending',
  });

  // Create Notification
  const notification = await Notification.create({
    user: userId,
    title: 'Withdrawal Request Submitted',
    message: `Your withdrawal request of ₹${numAmount} via ${method.toUpperCase()} is pending admin approval.`,
    type: 'withdrawal',
    referenceId: withdrawal._id,
    referenceModel: 'Withdrawal',
  });

  // ✅ Real-time events to user
  emitToUser(userId, 'withdrawal:created', {
    withdrawalId: withdrawal._id,
    amount: numAmount,
    method,
    status: 'pending',
  });

  emitToUser(userId, 'notification:new', {
    _id: notification._id,
    title: notification.title,
    message: notification.message,
    type: notification.type,
    createdAt: notification.createdAt,
  });

  // ✅ Real-time event to admins
  emitToAdmins('admin:withdrawal-request', {
    withdrawalId: withdrawal._id,
    userId,
    amount: numAmount,
    method,
  });

  return withdrawal;
};

// ===============================
// GET USER WITHDRAWALS
// ===============================
export const getWithdrawals = async (userId, status = null) => {
  const query = { user: userId };
  if (status) query.status = status;

  return await Withdrawal.find(query)
    .sort({ createdAt: -1 })
    .populate('processedBy', 'name email');
};

// ===============================
// GET SINGLE WITHDRAWAL
// ===============================
export const getWithdrawalById = async (userId, withdrawalId) => {
  const withdrawal = await Withdrawal.findOne({
    _id: withdrawalId,
    user: userId,
  }).populate('processedBy', 'name email');

  if (!withdrawal) throw new ApiError(404, 'Withdrawal not found');
  return withdrawal;
};