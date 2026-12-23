import Team from '../models/Team.model.js';
import User from '../models/User.model.js';
import Wallet from '../models/Wallet.model.js';
import TaskCompletion from '../models/TaskCompletion.model.js';
import ApiError from '../utils/ApiError.js';

// ===============================
// GET MY TEAM (with hierarchy)
// ===============================
export const getMyTeam = async (userId) => {
  const user = await User.findById(userId).populate('team');
  if (!user) throw new ApiError(404, 'User not found');

  // Direct referrals (jinhone is user ko sponsor banaya)
  const directReferrals = await User.find({ referredBy: userId })
    .select('name email sponsorId plan isActive createdAt lastLogin')
    .populate('plan', 'name price dailyAmount')
    .sort({ createdAt: -1 });

  // Team details (agar user ka team hai)
  let team = null;
  if (user.team) {
    team = await Team.findById(user.team._id).populate({
      path: 'members.user',
      select: 'name email sponsorId plan isActive createdAt',
      populate: { path: 'plan', select: 'name price' },
    });
  }

  // Team earnings summary (direct referrals ke wallets se)
  let teamEarnings = 0;
  let teamTaskCount = 0;

  for (const ref of directReferrals) {
    const wallet = await Wallet.findOne({ user: ref._id });
    if (wallet) teamEarnings += wallet.totalEarned || 0;

    const count = await TaskCompletion.countDocuments({ user: ref._id });
    teamTaskCount += count;
  }

  return {
    teamName: team?.name || `${user.name}'s Team`,
    teamId: team?._id || null,
    leader: {
      _id: user._id,
      name: user.name,
      email: user.email,
      sponsorId: user.sponsorId,
    },
    directReferralsCount: directReferrals.length,
    directReferrals: directReferrals.map((r) => ({
      _id: r._id,
      name: r.name,
      email: r.email,
      sponsorId: r.sponsorId,
      plan: r.plan?.name || 'No Plan',
      isActive: r.isActive,
      joinedAt: r.createdAt,
      lastLogin: r.lastLogin,
    })),
    teamMembersCount: team?.members?.length || directReferrals.length + 1,
    teamEarnings,
    teamTaskCount,
    members: team?.members || [],
  };
};

// ===============================
// GET MY REFERRAL TREE (Multi-level)
// ===============================
export const getReferralTree = async (userId, maxDepth = 3) => {
  const buildTree = async (currentUserId, depth = 0) => {
    if (depth >= maxDepth) return [];

    const children = await User.find({ referredBy: currentUserId })
      .select('name email sponsorId plan isActive createdAt')
      .populate('plan', 'name price');

    const result = [];
    for (const child of children) {
      const subChildren = await buildTree(child._id, depth + 1);
      result.push({
        _id: child._id,
        name: child.name,
        email: child.email,
        sponsorId: child.sponsorId,
        plan: child.plan?.name || 'No Plan',
        isActive: child.isActive,
        joinedAt: child.createdAt,
        level: depth + 1,
        children: subChildren,
      });
    }
    return result;
  };

  const tree = await buildTree(userId, 0);
  return {
    totalDownline: countTreeNodes(tree),
    tree,
  };
};

// Helper: count tree nodes
const countTreeNodes = (nodes) => {
  let count = 0;
  for (const node of nodes) {
    count += 1;
    if (node.children && node.children.length > 0) {
      count += countTreeNodes(node.children);
    }
  }
  return count;
};

// ===============================
// GET TEAM LEADERBOARD (Top referrers)
// ===============================
export const getTeamLeaderboard = async (limit = 10) => {
  const result = await User.aggregate([
    { $match: { referredBy: { $ne: null } } },
    {
      $group: {
        _id: '$referredBy',
        referralsCount: { $sum: 1 },
      },
    },
    { $sort: { referralsCount: -1 } },
    { $limit: limit },
    {
      $lookup: {
        from: 'users',
        localField: '_id',
        foreignField: '_id',
        as: 'user',
      },
    },
    { $unwind: '$user' },
    {
      $project: {
        _id: 0,
        userId: '$user._id',
        name: '$user.name',
        email: '$user.email',
        sponsorId: '$user.sponsorId',
        referralsCount: 1,
      },
    },
  ]);

  return result;
};