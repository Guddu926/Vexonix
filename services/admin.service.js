import Task from '../models/Task.model.js';
import Plan from '../models/Plan.model.js';
import User from '../models/User.model.js';
import TaskCompletion from '../models/TaskCompletion.model.js';
import AdminLog from '../models/AdminLog.model.js';
import Notification from '../models/Notification.model.js';
import Withdrawal from '../models/Withdrawal.model.js';
import Wallet from '../models/Wallet.model.js';
import Transaction from '../models/Transaction.model.js';
import PaymentRequest from '../models/PaymentRequest.model.js';
import * as planService from './plan.service.js';
import ApiError from '../utils/ApiError.js';
import { emitToUser, emitToAdmins } from '../utils/socketEmitter.js';
import { forceLogoutUser } from './session.service.js';

// ===============================
// HELPER: Extract Client IP
// ===============================
const getClientIp = (req) => {
  if (!req) return null;
  return (
    req.headers?.['x-forwarded-for']?.split(',')[0]?.trim() ||
    req.ip ||
    req.connection?.remoteAddress ||
    req.socket?.remoteAddress ||
    null
  );
};

// ===============================
// HELPER: Admin Action Log (with IP)
// ===============================
const logAdminAction = async (
  adminId,
  action,
  targetModel,
  targetId,
  changes = {},
  description = '',
  ipAddress = null
) => {
  try {
    await AdminLog.create({
      admin: adminId,
      action,
      targetModel,
      targetId,
      changes,
      description,
      ipAddress,
    });
  } catch (err) {
    console.error('AdminLog failed:', err.message);
  }
};

// ===============================
// TASK MANAGEMENT
// ===============================
export const getAllTasks = async () => {
  return await Task.find()
    .populate('planRequired', 'name price')
    .sort({ order: 1 });
};

export const createTask = async (adminId, data, req = null) => {
  const { title, description, type, reward, planRequired, isDaily, order } = data;

  if (!title || !description || reward === undefined) {
    throw new ApiError(400, 'Title, description and reward are required');
  }
  if (reward < 0) {
    throw new ApiError(400, 'Reward cannot be negative');
  }

  let planId = null;
  if (planRequired) {
    const plan = await Plan.findById(planRequired);
    if (!plan) throw new ApiError(404, 'Required plan not found');
    planId = plan._id;
  }

  const task = await Task.create({
    title: title.trim(),
    description: description.trim(),
    type: type || 'daily',
    reward,
    planRequired: planId,
    isActive: true,
    isDaily: isDaily !== false,
    order: order || 0,
  });

  await logAdminAction(
    adminId,
    'CREATE_TASK',
    'Task',
    task._id,
    { title: task.title, reward: task.reward },
    `Created task: ${task.title}`,
    getClientIp(req)
  );

  return task.populate('planRequired', 'name price');
};

export const updateTask = async (adminId, taskId, data, req = null) => {
  const task = await Task.findById(taskId);
  if (!task) throw new ApiError(404, 'Task not found');

  const allowedFields = [
    'title', 'description', 'type', 'reward',
    'planRequired', 'isActive', 'isDaily', 'order',
  ];

  const before = task.toObject();

  allowedFields.forEach((field) => {
    if (data[field] !== undefined) {
      task[field] = data[field];
    }
  });

  await task.save();

  await logAdminAction(
    adminId,
    'UPDATE_TASK',
    'Task',
    task._id,
    { before, after: task.toObject() },
    `Updated task: ${task.title}`,
    getClientIp(req)
  );

  return task.populate('planRequired', 'name price');
};

export const toggleTaskStatus = async (adminId, taskId, req = null) => {
  const task = await Task.findById(taskId);
  if (!task) throw new ApiError(404, 'Task not found');

  task.isActive = !task.isActive;
  await task.save();

  await logAdminAction(
    adminId,
    'TOGGLE_TASK',
    'Task',
    task._id,
    { isActive: task.isActive },
    `Task ${task.isActive ? 'activated' : 'deactivated'}: ${task.title}`,
    getClientIp(req)
  );

  return task;
};

export const deleteTask = async (adminId, taskId, req = null) => {
  const task = await Task.findByIdAndDelete(taskId);
  if (!task) throw new ApiError(404, 'Task not found');

  await logAdminAction(
    adminId,
    'DELETE_TASK',
    'Task',
    task._id,
    { title: task.title },
    `Deleted task: ${task.title}`,
    getClientIp(req)
  );

  return task;
};

// ===============================
// PLAN MANAGEMENT
// ===============================
export const getAllPlans = async () => {
  return await Plan.find().sort({ order: 1 });
};

export const createPlan = async (adminId, data, req = null) => {
  const { name, price, dailyAmount, features, order } = data;

  if (!name || price === undefined || dailyAmount === undefined) {
    throw new ApiError(400, 'Name, price and dailyAmount are required');
  }

  const existing = await Plan.findOne({ name });
  if (existing) throw new ApiError(400, 'Plan with this name already exists');

  const plan = await Plan.create({
    name,
    price,
    dailyAmount,
    features: features || [],
    order: order || 0,
    isActive: true,
  });

  await logAdminAction(
    adminId,
    'CREATE_PLAN',
    'Plan',
    plan._id,
    { name: plan.name, price: plan.price },
    `Created plan: ${plan.name}`,
    getClientIp(req)
  );

  return plan;
};

export const updatePlan = async (adminId, planId, data, req = null) => {
  const plan = await Plan.findByIdAndUpdate(planId, data, {
    new: true,
    runValidators: true,
  });
  if (!plan) throw new ApiError(404, 'Plan not found');

  await logAdminAction(
    adminId,
    'UPDATE_PLAN',
    'Plan',
    plan._id,
    { after: plan.toObject() },
    `Updated plan: ${plan.name}`,
    getClientIp(req)
  );

  return plan;
};

export const deletePlan = async (adminId, planId, req = null) => {
  const plan = await Plan.findByIdAndDelete(planId);
  if (!plan) throw new ApiError(404, 'Plan not found');

  await logAdminAction(
    adminId,
    'DELETE_PLAN',
    'Plan',
    plan._id,
    { name: plan.name },
    `Deleted plan: ${plan.name}`,
    getClientIp(req)
  );

  return plan;
};

// ===============================
// USER MANAGEMENT
// ===============================
export const getAllUsers = async () => {
  return await User.find()
    .select('-password -refreshToken')
    .populate('plan', 'name price')
    .sort({ createdAt: -1 });
};

export const updateUserRole = async (adminId, userId, role, req = null) => {
  if (!['member', 'admin'].includes(role)) {
    throw new ApiError(400, 'Invalid role. Must be member or admin');
  }

  const user = await User.findByIdAndUpdate(
    userId,
    { role },
    { new: true }
  ).select('-password');

  if (!user) throw new ApiError(404, 'User not found');

  await logAdminAction(
    adminId,
    'UPDATE_USER_ROLE',
    'User',
    user._id,
    { role },
    `Changed role of ${user.email} to ${role}`,
    getClientIp(req)
  );

  emitToUser(user._id, 'user:role-updated', {
    role,
    message: `Your role has been updated to ${role}`,
  });

  return user;
};

export const toggleUserStatus = async (adminId, userId, req = null) => {
  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, 'User not found');

  user.isActive = !user.isActive;
  await user.save();

  await logAdminAction(
    adminId,
    'TOGGLE_USER',
    'User',
    user._id,
    { isActive: user.isActive },
    `User ${user.email} ${user.isActive ? 'activated' : 'deactivated'}`,
    getClientIp(req)
  );

  emitToUser(user._id, 'user:status-updated', {
    isActive: user.isActive,
    message: `Your account has been ${user.isActive ? 'activated' : 'deactivated'}`,
  });

  return user;
};

export const adminForceLogout = async (adminId, userId, req = null) => {
  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, 'User not found');

  await forceLogoutUser(userId);

  await logAdminAction(
    adminId,
    'FORCE_LOGOUT',
    'User',
    userId,
    {},
    `Force logout user: ${user.email}`,
    getClientIp(req)
  );

  emitToUser(userId, 'user:force-logout', {
    message: 'You have been logged out by admin',
  });

  return { message: 'User force logged out successfully' };
};

// ===============================
// WITHDRAWAL MANAGEMENT
// ===============================
export const getAllWithdrawals = async (status = null) => {
  const query = status ? { status } : {};
  return await Withdrawal.find(query)
    .populate('user', 'name email')
    .populate('processedBy', 'name email')
    .sort({ createdAt: -1 });
};

export const approveWithdrawal = async (adminId, withdrawalId, transactionId = null, req = null) => {
  const withdrawal = await Withdrawal.findById(withdrawalId);
  if (!withdrawal) throw new ApiError(404, 'Withdrawal not found');
  if (withdrawal.status !== 'pending') {
    throw new ApiError(400, `Cannot approve withdrawal with status: ${withdrawal.status}`);
  }

  const wallet = await Wallet.findById(withdrawal.wallet);
  if (!wallet) throw new ApiError(404, 'Wallet not found');
  if (wallet.balance < withdrawal.amount) {
    throw new ApiError(400, 'Insufficient wallet balance');
  }

  wallet.balance -= withdrawal.amount;
  wallet.totalWithdrawn += withdrawal.amount;
  await wallet.save();

  await Transaction.create({
    user: withdrawal.user,
    wallet: wallet._id,
    type: 'debit',
    amount: withdrawal.amount,
    balanceAfter: wallet.balance,
    description: `Withdrawal approved (${withdrawal.method})`,
    reference: withdrawal._id.toString(),
    status: 'completed',
  });

  withdrawal.status = 'approved';
  withdrawal.processedBy = adminId;
  withdrawal.processedAt = new Date();
  withdrawal.transactionId = transactionId;
  await withdrawal.save();

  const notif = await Notification.create({
    user: withdrawal.user,
    title: 'Withdrawal Approved',
    message: `Your withdrawal of ₹${withdrawal.amount} has been approved.`,
    type: 'withdrawal',
    referenceId: withdrawal._id,
    referenceModel: 'Withdrawal',
  });

  await logAdminAction(
    adminId,
    'APPROVE_WITHDRAWAL',
    'Withdrawal',
    withdrawal._id,
    {},
    `Approved ₹${withdrawal.amount}`,
    getClientIp(req)
  );

  emitToUser(withdrawal.user, 'wallet:updated', {
    balance: wallet.balance,
    totalWithdrawn: wallet.totalWithdrawn,
    message: `Withdrawal approved: ₹${withdrawal.amount}`,
  });

  emitToUser(withdrawal.user, 'withdrawal:status', {
    withdrawalId: withdrawal._id,
    status: 'approved',
    amount: withdrawal.amount,
    transactionId,
  });

  emitToUser(withdrawal.user, 'notification:new', {
    _id: notif._id,
    title: notif.title,
    message: notif.message,
    type: notif.type,
    createdAt: notif.createdAt,
  });

  emitToAdmins('admin:withdrawal-processed', {
    withdrawalId: withdrawal._id,
    status: 'approved',
  });

  return withdrawal;
};

export const rejectWithdrawal = async (adminId, withdrawalId, reason, req = null) => {
  const withdrawal = await Withdrawal.findById(withdrawalId);
  if (!withdrawal) throw new ApiError(404, 'Withdrawal not found');
  if (withdrawal.status !== 'pending') {
    throw new ApiError(400, `Cannot reject withdrawal with status: ${withdrawal.status}`);
  }

  withdrawal.status = 'rejected';
  withdrawal.processedBy = adminId;
  withdrawal.processedAt = new Date();
  withdrawal.rejectionReason = reason;
  await withdrawal.save();

  const notif = await Notification.create({
    user: withdrawal.user,
    title: 'Withdrawal Rejected',
    message: `Your withdrawal of ₹${withdrawal.amount} was rejected. Reason: ${reason}`,
    type: 'withdrawal',
    referenceId: withdrawal._id,
    referenceModel: 'Withdrawal',
  });

  await logAdminAction(
    adminId,
    'REJECT_WITHDRAWAL',
    'Withdrawal',
    withdrawal._id,
    { reason },
    `Rejected ₹${withdrawal.amount}: ${reason}`,
    getClientIp(req)
  );

  emitToUser(withdrawal.user, 'withdrawal:status', {
    withdrawalId: withdrawal._id,
    status: 'rejected',
    amount: withdrawal.amount,
    reason,
  });

  emitToUser(withdrawal.user, 'notification:new', {
    _id: notif._id,
    title: notif.title,
    message: notif.message,
    type: notif.type,
    createdAt: notif.createdAt,
  });

  emitToAdmins('admin:withdrawal-processed', {
    withdrawalId: withdrawal._id,
    status: 'rejected',
  });

  return withdrawal;
};

// ===============================
// PAYMENT REQUESTS (Admin)
// ===============================
export const getAllPaymentRequests = async (status = null) => {
  const query = status ? { status } : {};
  return await PaymentRequest.find(query)
    .populate('user', 'name email sponsorId')
    .populate('plan', 'name price dailyAmount')
    .populate('processedBy', 'name email')
    .sort({ createdAt: -1 });
};

export const approvePaymentRequest = async (adminId, paymentId, req = null) => {
  const request = await PaymentRequest.findById(paymentId)
    .populate('plan')
    .populate('user');

  if (!request) throw new ApiError(404, 'Payment request not found');
  if (request.status !== 'pending') {
    throw new ApiError(400, `Cannot approve payment with status: ${request.status}`);
  }

  await planService.activatePlan(request.user._id, request.plan._id);

  request.status = 'approved';
  request.processedBy = adminId;
  request.processedAt = new Date();
  await request.save();

  const notif = await Notification.create({
    user: request.user._id,
    title: 'Plan Activated',
    message: `Your ${request.plan.name} plan has been activated successfully.`,
    type: 'system',
    referenceId: request._id,
    referenceModel: 'Plan',
  });

  await logAdminAction(
    adminId,
    'APPROVE_PAYMENT',
    'PaymentRequest',
    request._id,
    { amount: request.amount },
    `Approved payment for ${request.plan.name} plan (₹${request.amount})`,
    getClientIp(req)
  );

  emitToUser(request.user._id, 'payment:status', {
    requestId: request._id,
    status: 'approved',
    planName: request.plan.name,
    amount: request.amount,
  });

  emitToUser(request.user._id, 'notification:new', {
    _id: notif._id,
    title: notif.title,
    message: notif.message,
    type: notif.type,
    createdAt: notif.createdAt,
  });

  emitToAdmins('admin:payment-processed', {
    requestId: request._id,
    status: 'approved',
  });

  return request;
};

export const rejectPaymentRequest = async (adminId, paymentId, reason, req = null) => {
  const request = await PaymentRequest.findById(paymentId);
  if (!request) throw new ApiError(404, 'Payment request not found');
  if (request.status !== 'pending') {
    throw new ApiError(400, `Cannot reject payment with status: ${request.status}`);
  }

  request.status = 'rejected';
  request.processedBy = adminId;
  request.processedAt = new Date();
  request.rejectionReason = reason;
  await request.save();

  const notif = await Notification.create({
    user: request.user,
    title: 'Payment Rejected',
    message: `Your payment request was rejected. Reason: ${reason}`,
    type: 'system',
    referenceId: request._id,
    referenceModel: 'Plan',
  });

  await logAdminAction(
    adminId,
    'REJECT_PAYMENT',
    'PaymentRequest',
    request._id,
    { reason },
    `Rejected payment for plan: ${reason}`,
    getClientIp(req)
  );

  emitToUser(request.user, 'payment:status', {
    requestId: request._id,
    status: 'rejected',
    reason,
  });

  emitToUser(request.user, 'notification:new', {
    _id: notif._id,
    title: notif.title,
    message: notif.message,
    type: notif.type,
    createdAt: notif.createdAt,
  });

  emitToAdmins('admin:payment-processed', {
    requestId: request._id,
    status: 'rejected',
  });

  return request;
};

// ===============================
// ADMIN LOGS
// ===============================
export const getAdminLogs = async (limit = 50) => {
  return await AdminLog.find()
    .populate('admin', 'name email')
    .sort({ createdAt: -1 })
    .limit(limit);
};

// ===============================
// PLATFORM ANALYTICS (ENHANCED)
// ===============================
export const getPlatformAnalytics = async () => {
  const [
    totalUsers,
    activeUsers,
    totalTasks,
    totalPlans,
    totalCompletions,
    pendingWithdrawals,
    pendingPayments,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ isActive: true }),
    Task.countDocuments({ isActive: true }),
    Plan.countDocuments({ isActive: true }),
    TaskCompletion.countDocuments(),
    Withdrawal.countDocuments({ status: 'pending' }),
    PaymentRequest.countDocuments({ status: 'pending' }),
  ]);

  const revenueByPlan = await User.aggregate([
    { $match: { plan: { $ne: null } } },
    {
      $lookup: {
        from: 'plans',
        localField: 'plan',
        foreignField: '_id',
        as: 'planData',
      },
    },
    { $unwind: '$planData' },
    {
      $group: {
        _id: '$planData._id',
        planName: { $first: '$planData.name' },
        price: { $first: '$planData.price' },
        usersCount: { $sum: 1 },
        revenue: { $sum: '$planData.price' },
      },
    },
    { $sort: { revenue: -1 } },
  ]);

  const totalRevenue = revenueByPlan.reduce((sum, p) => sum + p.revenue, 0);

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const dailyRegistrations = await User.aggregate([
    { $match: { createdAt: { $gte: sevenDaysAgo } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  const dailyCompletions = await TaskCompletion.aggregate([
    { $match: { createdAt: { $gte: sevenDaysAgo } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  const withdrawalStats = await Withdrawal.aggregate([
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        totalAmount: { $sum: '$amount' },
      },
    },
  ]);

  const paymentStats = await PaymentRequest.aggregate([
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        totalAmount: { $sum: '$amount' },
      },
    },
  ]);

  const topReferrers = await User.aggregate([
    { $match: { referredBy: { $ne: null } } },
    { $group: { _id: '$referredBy', referralsCount: { $sum: 1 } } },
    { $sort: { referralsCount: -1 } },
    { $limit: 5 },
    {
      $lookup: {
        from: 'users',
        localField: '_id',
        foreignField: '_id',
        as: 'user',
      },
    },
    { $unwind: '$user' },
    {
      $project: {
        _id: 0,
        userId: '$user._id',
        name: '$user.name',
        email: '$user.email',
        referralsCount: 1,
      },
    },
  ]);

  return {
    totalUsers,
    activeUsers,
    totalTasks,
    totalPlans,
    totalCompletions,
    pendingWithdrawals,
    pendingPayments,
    totalRevenue,
    revenueByPlan,
    dailyRegistrations,
    dailyCompletions,
    withdrawalStats,
    paymentStats,
    topReferrers,
  };
};