import Task from '../models/Task.model.js';
import TaskCompletion from '../models/TaskCompletion.model.js';
import Wallet from '../models/Wallet.model.js';
import Transaction from '../models/Transaction.model.js';
import User from '../models/User.model.js';
import ApiError from '../utils/ApiError.js';
import { emitToUser, emitToAdmins } from '../utils/socketEmitter.js';

// ✅ Local timezone date (YYYY-MM-DD)
const getTodayDate = () => {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  const localDate = new Date(now.getTime() - offset);
  return localDate.toISOString().split('T')[0];
};

// ===============================
// GET AVAILABLE TASKS
// ===============================
export const getAvailableTasks = async (userId) => {
  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, 'User not found');

  const today = getTodayDate();

  const query = { isActive: true };

  if (user.plan) {
    query.$or = [
      { planRequired: user.plan },
      { planRequired: null },
      { planRequired: { $exists: false } },
    ];
  } else {
    query.$or = [
      { planRequired: null },
      { planRequired: { $exists: false } },
    ];
  }

  const tasks = await Task.find(query).sort({ order: 1 });

  const completedToday = await TaskCompletion.find({
    user: userId,
    completedDate: today,
  }).select('task');

  const completedIds = completedToday.map((c) => c.task.toString());

  return tasks.map((task) => ({
    ...task.toObject(),
    isCompleted: completedIds.includes(task._id.toString()),
  }));
};

// ===============================
// COMPLETE A TASK
// ===============================
export const completeTask = async (userId, taskId) => {
  const task = await Task.findById(taskId);
  if (!task || !task.isActive) throw new ApiError(404, 'Task not found');

  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, 'User not found');
  if (!user.plan) throw new ApiError(403, 'Please activate a plan first');

  const today = getTodayDate();

  const existing = await TaskCompletion.findOne({
    user: userId,
    task: taskId,
    completedDate: today,
  });
  if (existing) throw new ApiError(400, 'Task already completed today');

  const completion = await TaskCompletion.create({
    user: userId,
    task: taskId,
    rewardEarned: task.reward,
    completedDate: today,
  });

  const wallet = await Wallet.findOne({ user: userId });
  if (!wallet) throw new ApiError(404, 'Wallet not found');

  const newBalance = wallet.balance + task.reward;
  wallet.balance = newBalance;
  wallet.totalEarned += task.reward;
  await wallet.save();

  await Transaction.create({
    user: userId,
    wallet: wallet._id,
    type: 'credit',
    amount: task.reward,
    balanceAfter: newBalance,
    description: `Task completed: ${task.title}`,
    reference: completion._id.toString(),
  });

  // ✅ Real-time socket events
  emitToUser(userId, 'wallet:updated', {
    balance: newBalance,
    totalEarned: wallet.totalEarned,
    message: `Task completed: ${task.title}`,
  });

  emitToUser(userId, 'task:completed', {
    taskId: task._id,
    title: task.title,
    reward: task.reward,
    newBalance,
  });

  emitToAdmins('admin:task-completed', {
    userId,
    taskTitle: task.title,
    reward: task.reward,
  });

  return { completion, newBalance };
};

// ===============================
// GET TASK HISTORY
// ===============================
export const getTaskHistory = async (userId, limit = 20) => {
  return await TaskCompletion.find({ user: userId })
    .populate('task', 'title type reward')
    .sort({ completedAt: -1 })
    .limit(limit);
};