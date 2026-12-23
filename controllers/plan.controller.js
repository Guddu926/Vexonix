import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/ApiResponse.js';
import * as planService from '../services/plan.service.js';

export const getPlans = asyncHandler(async (req, res) => {
  const plans = await planService.getAllPlans();
  res.json(new ApiResponse(200, plans, 'Plans fetched'));
});

export const getPlan = asyncHandler(async (req, res) => {
  const plan = await planService.getPlanById(req.params.id);
  res.json(new ApiResponse(200, plan, 'Plan fetched'));
});

export const activatePlan = asyncHandler(async (req, res) => {
  const user = await planService.activatePlan(req.user._id, req.params.id);
  res.json(new ApiResponse(200, user, 'Plan activated'));
});

// ✅ Purchase
export const createPurchase = asyncHandler(async (req, res) => {
  const request = await planService.createPurchaseRequest(
    req.user._id,
    req.params.id,
    req.body
  );
  res.status(201).json(new ApiResponse(201, request, 'Payment request submitted'));
});

export const getMyPurchases = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const purchases = await planService.getUserPurchaseRequests(req.user._id, status);
  res.json(new ApiResponse(200, purchases, 'Purchase requests fetched'));
});