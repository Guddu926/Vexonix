import Announcement from '../models/Announcement.model.js';
import User from '../models/User.model.js';
import ApiError from '../utils/ApiError.js';
import { emitToAdmins, emitToAll } from '../utils/socketEmitter.js';

// ===============================
// ADMIN: CREATE ANNOUNCEMENT
// ===============================
export const createAnnouncement = async (adminId, data) => {
  const { title, message, priority, target, targetPlan, expiresAt } = data;

  if (!title || !message) {
    throw new ApiError(400, 'Title and message are required');
  }

  const announcement = await Announcement.create({
    title: title.trim(),
    message: message.trim(),
    priority: priority || 'normal',
    target: target || 'all',
    targetPlan: targetPlan || null,
    expiresAt: expiresAt || null,
    createdBy: adminId,
    isActive: true,
  });

  // ✅ Broadcast to all connected users
  emitToAll('announcement:new', {
    _id: announcement._id,
    title: announcement.title,
    message: announcement.message,
    priority: announcement.priority,
    target: announcement.target,
    createdAt: announcement.createdAt,
  });

  emitToAdmins('admin:announcement-created', {
    announcementId: announcement._id,
    title: announcement.title,
  });

  return announcement;
};

// ===============================
// ADMIN: GET ALL ANNOUNCEMENTS
// ===============================
export const getAllAnnouncements = async (limit = 50) => {
  return await Announcement.find()
    .populate('createdBy', 'name email')
    .populate('targetPlan', 'name price')
    .sort({ createdAt: -1 })
    .limit(limit);
};

// ===============================
// ADMIN: UPDATE ANNOUNCEMENT
// ===============================
export const updateAnnouncement = async (announcementId, data) => {
  const allowed = [
    'title', 'message', 'priority', 'target',
    'targetPlan', 'isActive', 'expiresAt',
  ];
  const update = {};
  allowed.forEach((f) => {
    if (data[f] !== undefined) update[f] = data[f];
  });

  const announcement = await Announcement.findByIdAndUpdate(
    announcementId,
    update,
    { new: true, runValidators: true }
  );

  if (!announcement) throw new ApiError(404, 'Announcement not found');
  return announcement;
};

// ===============================
// ADMIN: DELETE ANNOUNCEMENT
// ===============================
export const deleteAnnouncement = async (announcementId) => {
  const announcement = await Announcement.findByIdAndDelete(announcementId);
  if (!announcement) throw new ApiError(404, 'Announcement not found');
  return announcement;
};

// ===============================
// USER: GET MY ANNOUNCEMENTS
// ===============================
export const getUserAnnouncements = async (userId) => {
  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, 'User not found');

  const now = new Date();

  // Base filter: active + not expired
  const query = {
    isActive: true,
    $or: [{ expiresAt: null }, { expiresAt: { $gt: now } }],
  };

  // Target filter based on user plan
  if (user.plan) {
    query.$and = [
      {
        $or: [
          { target: 'all' },
          { target: 'plan', targetPlan: user.plan },
        ],
      },
    ];
  } else {
    query.$and = [
      { $or: [{ target: 'all' }, { target: 'no-plan' }] },
    ];
  }

  const announcements = await Announcement.find(query)
    .sort({ createdAt: -1 })
    .limit(20);

  return announcements.map((a) => ({
    ...a.toObject(),
    isRead: a.readBy.some((r) => r.user.toString() === userId.toString()),
  }));
};

// ===============================
// USER: MARK ANNOUNCEMENT AS READ
// ===============================
export const markAnnouncementAsRead = async (userId, announcementId) => {
  const announcement = await Announcement.findById(announcementId);
  if (!announcement) throw new ApiError(404, 'Announcement not found');

  const alreadyRead = announcement.readBy.some(
    (r) => r.user.toString() === userId.toString()
  );

  if (!alreadyRead) {
    announcement.readBy.push({ user: userId, readAt: new Date() });
    await announcement.save();
  }

  return announcement;
};