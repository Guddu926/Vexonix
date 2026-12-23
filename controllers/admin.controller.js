import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/ApiResponse.js';
import * as adminService from '../services/admin.service.js';
import * as payoutService from '../services/payout.service.js';
// ===============================
// TASK CONTROLLERS
// ===============================
export const getAllTasks = asyncHandler(async (req, res) => {
  const tasks = await adminService.getAllTasks();
  res.json(new ApiResponse(200, tasks, 'All tasks fetched'));
});

export const createTask = asyncHandler(async (req, res) => {
  const task = await adminService.createTask(req.user._id, req.body);
  res.status(201).json(new ApiResponse(201, task, 'Task created successfully'));
});

export const updateTask = asyncHandler(async (req, res) => {
  const task = await adminService.updateTask(req.user._id, req.params.id, req.body);
  res.json(new ApiResponse(200, task, 'Task updated successfully'));
});

export const toggleTask = asyncHandler(async (req, res) => {
  const task = await adminService.toggleTaskStatus(req.user._id, req.params.id);
  res.json(
    new ApiResponse(
      200,
      task,
      `Task ${task.isActive ? 'activated' : 'deactivated'}`
    )
  );
});

export const deleteTask = asyncHandler(async (req, res) => {
  await adminService.deleteTask(req.user._id, req.params.id);
  res.json(new ApiResponse(200, null, 'Task deleted successfully'));
});

// ===============================
// PLAN CONTROLLERS
// ===============================
export const getAllPlans = asyncHandler(async (req, res) => {
  const plans = await adminService.getAllPlans();
  res.json(new ApiResponse(200, plans, 'All plans fetched'));
});

export const createPlan = asyncHandler(async (req, res) => {
  const plan = await adminService.createPlan(req.user._id, req.body);
  res.status(201).json(new ApiResponse(201, plan, 'Plan created'));
});

export const updatePlan = asyncHandler(async (req, res) => {
  const plan = await adminService.updatePlan(req.user._id, req.params.id, req.body);
  res.json(new ApiResponse(200, plan, 'Plan updated'));
});

export const deletePlan = asyncHandler(async (req, res) => {
  await adminService.deletePlan(req.user._id, req.params.id);
  res.json(new ApiResponse(200, null, 'Plan deleted'));
});

// ===============================
// USER CONTROLLERS
// ===============================
export const getAllUsers = asyncHandler(async (req, res) => {
  const users = await adminService.getAllUsers();
  res.json(new ApiResponse(200, users, 'Users fetched'));
});

export const updateUserRole = asyncHandler(async (req, res) => {
  const user = await adminService.updateUserRole(req.user._id, req.params.id, req.body.role);
  res.json(new ApiResponse(200, user, 'User role updated'));
});

export const toggleUser = asyncHandler(async (req, res) => {
  const user = await adminService.toggleUserStatus(req.user._id, req.params.id);
  res.json(
    new ApiResponse(
      200,
      user,
      `User ${user.isActive ? 'activated' : 'deactivated'}`
    )
  );
});

// ===============================
// WITHDRAWAL CONTROLLERS
// ===============================
export const getWithdrawals = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const withdrawals = await adminService.getAllWithdrawals(status);
  res.json(new ApiResponse(200, withdrawals, 'Withdrawals fetched'));
});

export const approveWithdrawal = asyncHandler(async (req, res) => {
  const withdrawal = await adminService.approveWithdrawal(
    req.user._id,
    req.params.id,
    req.body.transactionId
  );
  res.json(new ApiResponse(200, withdrawal, 'Withdrawal approved'));
});

export const rejectWithdrawal = asyncHandler(async (req, res) => {
  const withdrawal = await adminService.rejectWithdrawal(
    req.user._id,
    req.params.id,
    req.body.reason
  );
  res.json(new ApiResponse(200, withdrawal, 'Withdrawal rejected'));
});

// ===============================
// ADMIN LOGS
// ===============================
export const getAdminLogs = asyncHandler(async (req, res) => {
  const logs = await adminService.getAdminLogs(Number(req.query.limit) || 50);
  res.json(new ApiResponse(200, logs, 'Admin logs fetched'));
});

// ===============================
// ANALYTICS
// ===============================
export const getAnalytics = asyncHandler(async (req, res) => {
  const analytics = await adminService.getPlatformAnalytics();
  res.json(new ApiResponse(200, analytics, 'Analytics fetched'));
});

export const triggerDailyPayout = asyncHandler(async (req, res) => {
  const result = await payoutService.runDailyPayout('admin');
  res.json(new ApiResponse(200, result, 'Daily payout triggered'));
});

export const getPayoutLogs = asyncHandler(async (req, res) => {
  const logs = await payoutService.getPayoutLogs(Number(req.query.limit) || 30);
  res.json(new ApiResponse(200, logs, 'Payout logs fetched'));
});

export const getPaymentRequests = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const requests = await adminService.getAllPaymentRequests(status);
  res.json(new ApiResponse(200, requests, 'Payment requests fetched'));
});

export const approvePayment = asyncHandler(async (req, res) => {
  const request = await adminService.approvePaymentRequest(req.user._id, req.params.id);
  res.json(new ApiResponse(200, request, 'Payment approved & plan activated'));
});

export const rejectPayment = asyncHandler(async (req, res) => {
  const request = await adminService.rejectPaymentRequest(
    req.user._id,
    req.params.id,
    req.body.reason
  );
  res.json(new ApiResponse(200, request, 'Payment rejected'));
});