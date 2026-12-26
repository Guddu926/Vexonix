import { Router } from 'express';
import * as adminController from '../controllers/admin.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { adminOnly } from '../middleware/admin.middleware.js';

const router = Router();

// All routes require authentication + admin role
router.use(protect, adminOnly);

// ===== TASKS =====
router.get('/tasks', adminController.getAllTasks);
router.post('/tasks', adminController.createTask);
router.put('/tasks/:id', adminController.updateTask);
router.patch('/tasks/:id/toggle', adminController.toggleTask);
router.delete('/tasks/:id', adminController.deleteTask);

// ===== PLANS =====
router.get('/plans', adminController.getAllPlans);
router.post('/plans', adminController.createPlan);
router.put('/plans/:id', adminController.updatePlan);
router.delete('/plans/:id', adminController.deletePlan);

// ===== USERS =====
router.get('/users', adminController.getAllUsers);
router.patch('/users/:id/role', adminController.updateUserRole);
router.patch('/users/:id/toggle', adminController.toggleUser);
router.post('/users/:id/force-logout', adminController.forceLogoutUser);

// ===== WITHDRAWALS =====
router.get('/withdrawals', adminController.getWithdrawals);
router.patch('/withdrawals/:id/approve', adminController.approveWithdrawal);
router.patch('/withdrawals/:id/reject', adminController.rejectWithdrawal);

// ===== PAYMENTS =====
router.get('/payments', adminController.getPaymentRequests);
router.patch('/payments/:id/approve', adminController.approvePayment);
router.patch('/payments/:id/reject', adminController.rejectPayment);

// ===== PAYOUT =====
router.post('/payout/trigger', adminController.triggerDailyPayout);
router.get('/payout/logs', adminController.getPayoutLogs);

// ===== LOGS =====
router.get('/logs', adminController.getAdminLogs);

// ===== ANALYTICS =====
router.get('/analytics', adminController.getAnalytics);

// ===== KYC =====
router.get('/kyc', adminController.getAllKYC);
router.patch('/kyc/:id/approve', adminController.approveKYC);
router.patch('/kyc/:id/reject', adminController.rejectKYC);

// ===== ANNOUNCEMENTS ✅ NEW =====
router.get('/announcements', adminController.getAllAnnouncements);
router.post('/announcements', adminController.createAnnouncement);
router.put('/announcements/:id', adminController.updateAnnouncement);
router.delete('/announcements/:id', adminController.deleteAnnouncement);

// ===== SUPPORT TICKETS =====
router.get('/tickets', adminController.getAllTickets);
router.patch('/tickets/:id/status', adminController.updateTicketStatus);

export default router;