import Plan from '../models/Plan.model.js';
import User from '../models/User.model.js';
import Wallet from '../models/Wallet.model.js';
import Transaction from '../models/Transaction.model.js';
import Notification from '../models/Notification.model.js';
import PaymentRequest from '../models/PaymentRequest.model.js';
import ApiError from '../utils/ApiError.js';
import { emitToUser, emitToAdmins } from '../utils/socketEmitter.js';

// Referral commission %
const REFERRAL_COMMISSION_PERCENT = 10;

// ===============================
// CREATE PURCHASE REQUEST (User)
// ===============================
export const createPurchaseRequest = async (userId, planId, { amount, method, paymentDetails }) => {
  const plan = await Plan.findById(planId);
  if (!plan || !plan.isActive) throw new ApiError(404, 'Plan not found or inactive');

  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, 'User not found');

  const pending = await PaymentRequest.findOne({ user: userId, status: 'pending' });
  if (pending) {
    throw new ApiError(400, 'You already have a pending payment request');
  }

  const request = await PaymentRequest.create({
    user: userId,
    plan: planId,
    amount: Number(amount),
    method,
    paymentDetails: paymentDetails || {},
    status: 'pending',
  });

  const notification = await Notification.create({
    user: userId,
    title: 'Payment Request Submitted',
    message: `Your payment request of ₹${amount} for ${plan.name} plan is pending admin approval.`,
    type: 'system',
    referenceId: request._id,
    referenceModel: 'Plan',
  });

  // ✅ Real-time events
  emitToUser(userId, 'payment:requested', {
    requestId: request._id,
    planName: plan.name,
    amount: Number(amount),
    status: 'pending',
  });

  emitToUser(userId, 'notification:new', {
    _id: notification._id,
    title: notification.title,
    message: notification.message,
    type: notification.type,
    createdAt: notification.createdAt,
  });

  emitToAdmins('admin:payment-request', {
    requestId: request._id,
    userId,
    userName: user.name,
    planName: plan.name,
    amount: Number(amount),
  });

  return request;
};

// ===============================
// GET USER PURCHASE REQUESTS
// ===============================
export const getUserPurchaseRequests = async (userId, status = null) => {
  const query = { user: userId };
  if (status) query.status = status;
  return await PaymentRequest.find(query)
    .populate('plan', 'name price dailyAmount')
    .sort({ createdAt: -1 });
};

// ===============================
// GET ALL PLANS
// ===============================
export const getAllPlans = async () => {
  return await Plan.find({ isActive: true }).sort({ order: 1 });
};

export const getPlanById = async (planId) => {
  const plan = await Plan.findById(planId);
  if (!plan) throw new ApiError(404, 'Plan not found');
  return plan;
};

// ===============================
// ACTIVATE PLAN + REFERRAL COMMISSION
// ===============================
export const activatePlan = async (userId, planId) => {
  const plan = await Plan.findById(planId);
  if (!plan || !plan.isActive) throw new ApiError(404, 'Plan not found or inactive');

  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, 'User not found');

  user.plan = plan._id;
  user.planActivatedAt = new Date();
  await user.save();

  // ✅ Plan activated events
  emitToUser(userId, 'plan:activated', {
    planId: plan._id,
    planName: plan.name,
    dailyAmount: plan.dailyAmount,
  });

  emitToAdmins('admin:plan-activated', {
    userId,
    userName: user.name,
    planName: plan.name,
    price: plan.price,
  });

  // ✅ Referral commission to sponsor
  if (user.referredBy) {
    try {
      const sponsor = await User.findById(user.referredBy);
      if (sponsor) {
        const commission = Math.round((plan.price * REFERRAL_COMMISSION_PERCENT) / 100);
        const sponsorWallet = await Wallet.findOne({ user: sponsor._id });

        if (sponsorWallet && commission > 0) {
          sponsorWallet.balance += commission;
          sponsorWallet.totalEarned += commission;
          await sponsorWallet.save();

          await Transaction.create({
            user: sponsor._id,
            wallet: sponsorWallet._id,
            type: 'credit',
            amount: commission,
            balanceAfter: sponsorWallet.balance,
            description: `Referral commission from ${user.name} (${plan.name} plan)`,
            reference: user._id.toString(),
          });

          const sponsorNotif = await Notification.create({
            user: sponsor._id,
            title: 'Referral Commission',
            message: `You earned ₹${commission} from ${user.name}'s ${plan.name} plan purchase.`,
            type: 'reward',
            referenceId: user._id,
            referenceModel: 'User',
          });

          // ✅ Sponsor real-time events
          emitToUser(sponsor._id, 'wallet:updated', {
            balance: sponsorWallet.balance,
            totalEarned: sponsorWallet.totalEarned,
            message: `Referral commission ₹${commission}`,
          });

          emitToUser(sponsor._id, 'referral:commission', {
            fromUser: user.name,
            planName: plan.name,
            commission,
            newBalance: sponsorWallet.balance,
          });

          emitToUser(sponsor._id, 'notification:new', {
            _id: sponsorNotif._id,
            title: sponsorNotif.title,
            message: sponsorNotif.message,
            type: sponsorNotif.type,
            createdAt: sponsorNotif.createdAt,
          });
        }
      }
    } catch (err) {
      console.error('Referral commission failed:', err.message);
    }
  }

  return await user.populate('plan');
};