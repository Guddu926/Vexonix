import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/ApiResponse.js';
import * as adminService from '../services/admin.service.js';
import * as payoutService from '../services/payout.service.js';
import * as kycService from '../services/kyc.service.js';
import * as announcementService from '../services/announcement.service.js';
import * as supportTicketService from '../services/supportTicket.service.js';

// ===============================
// TASK CONTROLLERS
// ===============================
export const getAllTasks = asyncHandler(async (req, res) => {
  const tasks = await adminService.getAllTasks();
  res.json(new ApiResponse(200, tasks, 'All tasks fetched'));
});

export const createTask = asyncHandler(async (req, res) => {
  const task = await adminService.createTask(req.user._id, req.body, req);
  res.status(201).json(new ApiResponse(201, task, 'Task created successfully'));
});

export const updateTask = asyncHandler(async (req, res) => {
  const task = await adminService.updateTask(req.user._id, req.params.id, req.body, req);
  res.json(new ApiResponse(200, task, 'Task updated successfully'));
});

export const toggleTask = asyncHandler(async (req, res) => {
  const task = await adminService.toggleTaskStatus(req.user._id, req.params.id, req);
  res.json(
    new ApiResponse(
      200,
      task,
      `Task ${task.isActive ? 'activated' : 'deactivated'}`
    )
  );
});

export const deleteTask = asyncHandler(async (req, res) => {
  await adminService.deleteTask(req.user._id, req.params.id, req);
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
  const plan = await adminService.createPlan(req.user._id, req.body, req);
  res.status(201).json(new ApiResponse(201, plan, 'Plan created'));
});

export const updatePlan = asyncHandler(async (req, res) => {
  const plan = await adminService.updatePlan(req.user._id, req.params.id, req.body, req);
  res.json(new ApiResponse(200, plan, 'Plan updated'));
});

export const deletePlan = asyncHandler(async (req, res) => {
  await adminService.deletePlan(req.user._id, req.params.id, req);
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
  const user = await adminService.updateUserRole(
    req.user._id,
    req.params.id,
    req.body.role,
    req
  );
  res.json(new ApiResponse(200, user, 'User role updated'));
});

export const toggleUser = asyncHandler(async (req, res) => {
  const user = await adminService.toggleUserStatus(req.user._id, req.params.id, req);
  res.json(
    new ApiResponse(
      200,
      user,
      `User ${user.isActive ? 'activated' : 'deactivated'}`
    )
  );
});

export const forceLogoutUser = asyncHandler(async (req, res) => {
  const result = await adminService.adminForceLogout(req.user._id, req.params.id, req);
  res.json(new ApiResponse(200, result, 'User force logged out'));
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
    req.body.transactionId,
    req
  );
  res.json(new ApiResponse(200, withdrawal, 'Withdrawal approved'));
});

export const rejectWithdrawal = asyncHandler(async (req, res) => {
  const withdrawal = await adminService.rejectWithdrawal(
    req.user._id,
    req.params.id,
    req.body.reason,
    req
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

// ===============================
// PAYOUT
// ===============================
export const triggerDailyPayout = asyncHandler(async (req, res) => {
  const result = await payoutService.runDailyPayout('admin');
  res.json(new ApiResponse(200, result, 'Daily payout triggered'));
});

export const getPayoutLogs = asyncHandler(async (req, res) => {
  const logs = await payoutService.getPayoutLogs(Number(req.query.limit) || 30);
  res.json(new ApiResponse(200, logs, 'Payout logs fetched'));
});

// ===============================
// PAYMENT REQUESTS
// ===============================
export const getPaymentRequests = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const requests = await adminService.getAllPaymentRequests(status);
  res.json(new ApiResponse(200, requests, 'Payment requests fetched'));
});

export const approvePayment = asyncHandler(async (req, res) => {
  const request = await adminService.approvePaymentRequest(
    req.user._id,
    req.params.id,
    req
  );
  res.json(new ApiResponse(200, request, 'Payment approved & plan activated'));
});

export const rejectPayment = asyncHandler(async (req, res) => {
  const request = await adminService.rejectPaymentRequest(
    req.user._id,
    req.params.id,
    req.body.reason,
    req
  );
  res.json(new ApiResponse(200, request, 'Payment rejected'));
});

// ===============================
// KYC
// ===============================
export const getAllKYC = asyncHandler(async (req, res) => {
  const kycList = await kycService.getAllKYC(req.query.status);
  res.json(new ApiResponse(200, kycList, 'KYC list fetched'));
});

export const approveKYC = asyncHandler(async (req, res) => {
  const kyc = await kycService.approveKYC(req.user._id, req.params.id);
  res.json(new ApiResponse(200, kyc, 'KYC approved'));
});

export const rejectKYC = asyncHandler(async (req, res) => {
  const kyc = await kycService.rejectKYC(req.user._id, req.params.id, req.body.reason);
  res.json(new ApiResponse(200, kyc, 'KYC rejected'));
});

// ===============================
// ANNOUNCEMENTS
// ===============================
export const createAnnouncement = asyncHandler(async (req, res) => {
  const announcement = await announcementService.createAnnouncement(
    req.user._id,
    req.body
  );
  res.status(201).json(new ApiResponse(201, announcement, 'Announcement created'));
});

export const getAllAnnouncements = asyncHandler(async (req, res) => {
  const announcements = await announcementService.getAllAnnouncements(
    Number(req.query.limit) || 50
  );
  res.json(new ApiResponse(200, announcements, 'Announcements fetched'));
});

export const updateAnnouncement = asyncHandler(async (req, res) => {
  const announcement = await announcementService.updateAnnouncement(
    req.params.id,
    req.body
  );
  res.json(new ApiResponse(200, announcement, 'Announcement updated'));
});

export const deleteAnnouncement = asyncHandler(async (req, res) => {
  await announcementService.deleteAnnouncement(req.params.id);
  res.json(new ApiResponse(200, null, 'Announcement deleted'));
});

// ===============================
// SUPPORT TICKETS (Admin)
// ===============================
export const getAllTickets = asyncHandler(async (req, res) => {
  const tickets = await supportTicketService.getAllTickets(
    req.query.status,
    req.query.priority
  );
  res.json(new ApiResponse(200, tickets, 'All tickets fetched'));
});

export const updateTicketStatus = asyncHandler(async (req, res) => {
  const ticket = await supportTicketService.updateTicketStatus(
    req.params.id,
    req.body.status,
    req.user._id
  );
  res.json(new ApiResponse(200, ticket, 'Ticket status updated'));
});