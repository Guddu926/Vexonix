import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/ApiResponse.js';
import * as walletService from '../services/wallet.service.js';

export const getWallet = asyncHandler(async (req, res) => {
  const wallet = await walletService.getWallet(req.user._id);
  res.json(new ApiResponse(200, wallet, 'Wallet fetched'));
});

export const getTransactions = asyncHandler(async (req, res) => {
  const { limit = 50, page = 1 } = req.query;
  const data = await walletService.getTransactions(
    req.user._id,
    Number(limit),
    Number(page)
  );
  res.json(new ApiResponse(200, data, 'Transactions fetched'));
});

export const createWithdrawal = asyncHandler(async (req, res) => {
  const withdrawal = await walletService.createWithdrawal(req.user._id, req.body);
  res.status(201).json(new ApiResponse(201, withdrawal, 'Withdrawal request submitted'));
});

export const getWithdrawals = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const withdrawals = await walletService.getWithdrawals(req.user._id, status);
  res.json(new ApiResponse(200, withdrawals, 'Withdrawals fetched'));
});

export const getWithdrawalById = asyncHandler(async (req, res) => {
  const withdrawal = await walletService.getWithdrawalById(
    req.user._id,
    req.params.id
  );
  res.json(new ApiResponse(200, withdrawal, 'Withdrawal fetched'));
});