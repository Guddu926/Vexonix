import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/ApiResponse.js';
import * as kycService from '../services/kyc.service.js';

export const submitKYC = asyncHandler(async (req, res) => {
  const files = {};
  if (req.files) {
    if (req.files.aadhaarFront) files.aadhaarFrontUrl = req.files.aadhaarFront[0].path;
    if (req.files.aadhaarBack) files.aadhaarBackUrl = req.files.aadhaarBack[0].path;
    if (req.files.panCard) files.panCardUrl = req.files.panCard[0].path;
    if (req.files.selfie) files.selfieUrl = req.files.selfie[0].path;
  }

  const kyc = await kycService.submitKYC(req.user._id, req.body, files);
  res.status(201).json(new ApiResponse(201, kyc, 'KYC submitted successfully'));
});

export const getMyKYC = asyncHandler(async (req, res) => {
  const kyc = await kycService.getMyKYC(req.user._id);
  res.json(new ApiResponse(200, kyc, 'KYC fetched'));
});

// Admin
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