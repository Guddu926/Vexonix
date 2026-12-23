import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/ApiResponse.js';
import Task from '../models/Task.model.js';
import TaskCompletion from '../models/TaskCompletion.model.js';
import Wallet from '../models/Wallet.model.js';
import Team from '../models/Team.model.js';

// ✅ Local timezone date (YYYY-MM-DD)
const getTodayDate = () => {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  const localDate = new Date(now.getTime() - offset);
  return localDate.toISOString().split('T')[0];
};

export const getDashboardStats = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const today = getTodayDate();

  // ✅ Local day start & end
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const endOfDay = new Date();
  endOfDay.setHours(23, 59, 59, 999);

  const [totalTasks, completedToday, wallet, team] = await Promise.all([
    Task.countDocuments({ isActive: true }),
    TaskCompletion.countDocuments({
      user: userId,
      $or: [
        { completedDate: today },
        { createdAt: { $gte: startOfDay, $lte: endOfDay } },
      ],
    }),
    Wallet.findOne({ user: userId }),
    Team.findOne({ leader: userId }),
    
  ]);
// 🔍 DEBUG: Check actual DB data
const rawCompletions = await TaskCompletion.find({});
console.log('🔍 ALL COMPLETIONS IN DB:', JSON.stringify(rawCompletions, null, 2));
console.log('🔍 req.user._id:', userId, typeof userId);
console.log('🔍 today:', today, 'startOfDay:', startOfDay, 'endOfDay:', endOfDay);
  const progress =
    totalTasks > 0 ? Math.round((completedToday / totalTasks) * 100) : 0;

  res.json(
    new ApiResponse(
      200,
      {
        totalTasks,
        completedToday,
        remainingTasks: totalTasks - completedToday,
        progress,
        walletBalance: wallet?.balance || 0,
        totalEarned: wallet?.totalEarned || 0,
        teamMembers: team?.members?.length || 1,
        activePlan: req.user.plan?.name || 'No Plan',
      },
      'Dashboard stats fetched'
    )
  );
});