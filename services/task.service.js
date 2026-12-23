import Task from '../models/Task.model.js';
import TaskCompletion from '../models/TaskCompletion.model.js';
import Wallet from '../models/Wallet.model.js';
import Transaction from '../models/Transaction.model.js';
import User from '../models/User.model.js';
import ApiError from '../utils/ApiError.js';

// ✅ Local timezone date (YYYY-MM-DD) — UTC mismatch fix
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

  // Build query: tasks active + (planRequired null/undefined OR matches user plan)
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

  // Find tasks already completed today by this user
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

  // Check duplicate completion for today
  const existing = await TaskCompletion.findOne({
    user: userId,
    task: taskId,
    completedDate: today,
  });
  if (existing) throw new ApiError(400, 'Task already completed today');

  // Create completion record
  const completion = await TaskCompletion.create({
    user: userId,
    task: taskId,
    rewardEarned: task.reward,
    completedDate: today,
  });

  // Update wallet
  const wallet = await Wallet.findOne({ user: userId });
  if (!wallet) throw new ApiError(404, 'Wallet not found');

  const newBalance = wallet.balance + task.reward;
  wallet.balance = newBalance;
  wallet.totalEarned += task.reward;
  await wallet.save();

  // Create transaction record
  await Transaction.create({
    user: userId,
    wallet: wallet._id,
    type: 'credit',
    amount: task.reward,
    balanceAfter: newBalance,
    description: `Task completed: ${task.title}`,
    reference: completion._id.toString(),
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