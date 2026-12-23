import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/ApiResponse.js';
import * as teamService from '../services/team.service.js';

export const getMyTeam = asyncHandler(async (req, res) => {
  const team = await teamService.getMyTeam(req.user._id);
  res.json(new ApiResponse(200, team, 'Team fetched'));
});

export const getReferralTree = asyncHandler(async (req, res) => {
  const maxDepth = Number(req.query.maxDepth) || 3;
  const tree = await teamService.getReferralTree(req.user._id, maxDepth);
  res.json(new ApiResponse(200, tree, 'Referral tree fetched'));
});

export const getTeamLeaderboard = asyncHandler(async (req, res) => {
  const limit = Number(req.query.limit) || 10;
  const leaderboard = await teamService.getTeamLeaderboard(limit);
  res.json(new ApiResponse(200, leaderboard, 'Team leaderboard fetched'));
});