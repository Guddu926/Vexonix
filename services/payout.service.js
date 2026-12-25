import User from '../models/User.model.js';
import Plan from '../models/Plan.model.js';
import Wallet from '../models/Wallet.model.js';
import Transaction from '../models/Transaction.model.js';
import Notification from '../models/Notification.model.js';
import PayoutLog from '../models/PayoutLog.model.js';
import ApiError from '../utils/ApiError.js';
import { emitToUser, emitToAdmins } from '../utils/socketEmitter.js';

// ===============================
// GET TODAY DATE (local YYYY-MM-DD)
// ===============================
const getTodayDate = () => {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  const localDate = new Date(now.getTime() - offset);
  return localDate.toISOString().split('T')[0];
};

// ===============================
// RUN DAILY PAYOUT (called by cron)
// ===============================
export const runDailyPayout = async (triggeredBy = 'cron') => {
  const today = getTodayDate();
  const results = {
    date: today,
    triggeredBy,
    totalUsers: 0,
    processed: 0,
    skipped: 0,
    failed: 0,
    totalAmount: 0,
    errors: [],
  };

  // Check if payout already ran today
  const existing = await PayoutLog.findOne({ date: today, status: 'completed' });
  if (existing) {
    return { ...results, message: `Payout already completed for ${today}` };
  }

  // Create/update payout log
  let payoutLog = await PayoutLog.findOne({ date: today });
  if (!payoutLog) {
    payoutLog = await PayoutLog.create({
      date: today,
      status: 'running',
      triggeredBy,
      startedAt: new Date(),
    });
  }

  // Find all active users with an active plan
  const users = await User.find({
    isActive: true,
    plan: { $ne: null },
  }).populate('plan wallet');

  results.totalUsers = users.length;

  for (const user of users) {
    try {
      if (!user.plan || !user.plan.isActive) {
        results.skipped++;
        continue;
      }

      const dailyAmount = user.plan.dailyAmount || 0;
      if (dailyAmount <= 0) {
        results.skipped++;
        continue;
      }

      const wallet = await Wallet.findOne({ user: user._id });
      if (!wallet) {
        results.failed++;
        results.errors.push({ userId: user._id, error: 'Wallet not found' });
        continue;
      }

      // ✅ Credit daily amount
      wallet.balance += dailyAmount;
      wallet.totalEarned += dailyAmount;
      await wallet.save();

      // Create transaction
      await Transaction.create({
        user: user._id,
        wallet: wallet._id,
        type: 'credit',
        amount: dailyAmount,
        balanceAfter: wallet.balance,
        description: `Daily plan payout - ${user.plan.name} plan`,
        reference: `PAYOUT-${today}`,
        status: 'completed',
      });

      // Create notification
      const notification = await Notification.create({
        user: user._id,
        title: 'Daily Payout Credited',
        message: `₹${dailyAmount} daily payout from your ${user.plan.name} plan has been credited.`,
        type: 'reward',
        referenceId: user.plan._id,
        referenceModel: 'Plan',
      });

      // ✅ Real-time events to user
      emitToUser(user._id, 'wallet:updated', {
        balance: wallet.balance,
        totalEarned: wallet.totalEarned,
        message: `Daily payout ₹${dailyAmount}`,
      });

      emitToUser(user._id, 'payout:credited', {
        amount: dailyAmount,
        planName: user.plan.name,
        date: today,
        newBalance: wallet.balance,
      });

      emitToUser(user._id, 'notification:new', {
        _id: notification._id,
        title: notification.title,
        message: notification.message,
        type: notification.type,
        createdAt: notification.createdAt,
      });

      results.processed++;
      results.totalAmount += dailyAmount;
    } catch (err) {
      results.failed++;
      results.errors.push({ userId: user._id, error: err.message });
    }
  }

  // Update payout log
  payoutLog.status = 'completed';
  payoutLog.totalUsers = results.totalUsers;
  payoutLog.processed = results.processed;
  payoutLog.skipped = results.skipped;
  payoutLog.failed = results.failed;
  payoutLog.totalAmount = results.totalAmount;
  payoutLog.errors = results.errors;
  payoutLog.completedAt = new Date();
  await payoutLog.save();

  // ✅ Real-time event to admins
  emitToAdmins('admin:payout-completed', {
    date: today,
    triggeredBy,
    totalUsers: results.totalUsers,
    processed: results.processed,
    failed: results.failed,
    totalAmount: results.totalAmount,
  });

  return results;
};

// ===============================
// GET PAYOUT LOGS (admin)
// ===============================
export const getPayoutLogs = async (limit = 30) => {
  return await PayoutLog.find()
    .sort({ date: -1 })
    .limit(limit);
};