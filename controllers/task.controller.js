import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/ApiResponse.js';
import * as taskService from '../services/task.service.js';

export const getTasks = asyncHandler(async (req, res) => {
  const tasks = await taskService.getAvailableTasks(req.user._id);
  res.json(new ApiResponse(200, tasks, 'Tasks fetched'));
});

export const completeTask = asyncHandler(async (req, res) => {
  const result = await taskService.completeTask(req.user._id, req.params.taskId);
  res.json(new ApiResponse(200, result, 'Task completed successfully'));
});

export const getHistory = asyncHandler(async (req, res) => {
  const history = await taskService.getTaskHistory(req.user._id);
  res.json(new ApiResponse(200, history, 'Task history fetched'));
});