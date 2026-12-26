import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/ApiResponse.js';
import * as sessionService from '../services/session.service.js';

export const getMySessions = asyncHandler(async (req, res) => {
  const sessions = await sessionService.getUserSessions(req.user._id);
  res.json(new ApiResponse(200, sessions, 'Sessions fetched'));
});

export const terminateSession = asyncHandler(async (req, res) => {
  const result = await sessionService.terminateSession(req.user._id, req.params.id);
  res.json(new ApiResponse(200, result, 'Session terminated'));
});

export const terminateAllSessions = asyncHandler(async (req, res) => {
  const result = await sessionService.terminateAllSessions(req.user._id);
  res.json(new ApiResponse(200, result, 'All sessions terminated'));
});