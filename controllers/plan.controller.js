import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/ApiResponse.js';
import * as planService from '../services/plan.service.js';
import ApiError from '../utils/ApiError.js';

// ===============================
// GET ALL PLANS
// ===============================
export const getPlans = asyncHandler(async (req, res) => {
  const plans = await planService.getAllPlans();
  res.json(new ApiResponse(200, plans, 'Plans fetched'));
});

// ===============================
// GET SINGLE PLAN
// ===============================
export const getPlan = asyncHandler(async (req, res) => {
  const plan = await planService.getPlanById(req.params.id);
  res.json(new ApiResponse(200, plan, 'Plan fetched'));
});

// ===============================
// ACTIVATE PLAN (Direct - Admin/Test)
// ===============================
export const activatePlan = asyncHandler(async (req, res) => {
  const user = await planService.activatePlan(req.user._id, req.params.id);
  res.json(new ApiResponse(200, user, 'Plan activated'));
});

// ===============================
// CREATE PURCHASE (JSON + Form-Data + Cloudinary)
// ===============================
export const createPurchase = asyncHandler(async (req, res) => {
  console.log('🔍 BODY:', req.body);
  console.log('🔍 FILE:', req.file ? req.file.path : 'No file');

  // Extract amount & method
  const amount = req.body.amount;
  const method = req.body.method;

  if (!amount || !method) {
    throw new ApiError(400, 'Amount and method are required');
  }

  // Parse paymentDetails (string ya object dono handle karo)
  let paymentDetails = {};

  if (req.body.paymentDetails) {
    if (typeof req.body.paymentDetails === 'string') {
      const raw = req.body.paymentDetails.trim();
      // Agar "null" ya "undefined" string hai toh ignore karo
      if (raw === 'null' || raw === 'undefined' || raw === '') {
        paymentDetails = {};
      } else {
        try {
          const parsed = JSON.parse(raw);
          paymentDetails = parsed && typeof parsed === 'object' ? parsed : {};
        } catch (err) {
          console.warn('paymentDetails JSON parse failed:', err.message);
          paymentDetails = {};
        }
      }
    } else if (typeof req.body.paymentDetails === 'object' && req.body.paymentDetails !== null) {
      paymentDetails = req.body.paymentDetails;
    }
  }

  // Add Cloudinary screenshot URL if uploaded
  if (req.file && req.file.path) {
    paymentDetails = {
      ...paymentDetails,
      screenshotUrl: req.file.path,
    };
  }

  // Create purchase request
  const request = await planService.createPurchaseRequest(
    req.user._id,
    req.params.id,
    {
      amount: Number(amount),
      method,
      paymentDetails,
    }
  );

  res.status(201).json(
    new ApiResponse(201, request, 'Payment request submitted')
  );
});

// ===============================
// GET USER PURCHASE REQUESTS
// ===============================
export const getMyPurchases = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const purchases = await planService.getUserPurchaseRequests(
    req.user._id,
    status
  );
  res.json(new ApiResponse(200, purchases, 'Purchase requests fetched'));
});