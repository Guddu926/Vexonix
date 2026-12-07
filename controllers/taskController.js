import Task from '../models/Task.js';
import User from '../models/User.js';

// @desc Get user tasks
export const getTasks = async (req, res) => {
  const tasks = await Task.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json(tasks);
};

// @desc Generate daily task
export const generateDailyTask = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (user.plan === 'None') return res.status(400).json({ message: 'Please purchase a plan first' });

    // Check if task already generated today
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const existingTask = await Task.findOne({ user: user._id, createdAt: { $gte: today } });
    if (existingTask) return res.status(400).json({ message: 'Daily task already generated for today' });

    const planRates = { Starter: 65, Advance: 200, Professional: 608, Premium: 1950 };
    const amount = planRates[user.plan];

    const task = await Task.create({
      user: user._id,
      title: `Daily ${user.plan} Task`,
      amount: amount
    });

    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Complete task & credit wallet
export const completeTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    if (task.user.toString() !== req.user._id.toString()) return res.status(403).json({ message: 'Not your task' });
    if (task.status === 'Completed') return res.status(400).json({ message: 'Task already completed' });

    // Mark as completed
    task.status = 'Completed';
    task.completedAt = Date.now();
    await task.save();

    // Credit Wallet & Increment Task Count
    const user = await User.findById(req.user._id);
    user.walletBalance += task.amount;
    user.tasksCompleted += 1;
    await user.save();

    res.json({ message: 'Task completed successfully', walletBalance: user.walletBalance, tasksCompleted: user.tasksCompleted });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};