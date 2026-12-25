import Notification from '../models/Notification.model.js';
import ApiError from '../utils/ApiError.js';
import { emitToUser } from '../utils/socketEmitter.js';

// ===============================
// GET USER NOTIFICATIONS
// ===============================
export const getNotifications = async (userId, { page = 1, limit = 20, unreadOnly = false } = {}) => {
  const skip = (Number(page) - 1) * Number(limit);
  const query = { user: userId };
  if (unreadOnly === 'true' || unreadOnly === true) {
    query.isRead = false;
  }

  const [notifications, total, unreadCount] = await Promise.all([
    Notification.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Notification.countDocuments(query),
    Notification.countDocuments({ user: userId, isRead: false }),
  ]);

  return {
    notifications,
    total,
    unreadCount,
    page: Number(page),
    limit: Number(limit),
  };
};

// ===============================
// MARK ONE AS READ
// ===============================
export const markAsRead = async (userId, notificationId) => {
  const notification = await Notification.findOne({
    _id: notificationId,
    user: userId,
  });

  if (!notification) throw new ApiError(404, 'Notification not found');

  if (!notification.isRead) {
    notification.isRead = true;
    notification.readAt = new Date();
    await notification.save();
  }

  // ✅ Real-time unread count update
  const unreadCount = await Notification.countDocuments({
    user: userId,
    isRead: false,
  });

  emitToUser(userId, 'notification:unread-count', { unreadCount });

  return notification;
};

// ===============================
// MARK ALL AS READ
// ===============================
export const markAllAsRead = async (userId) => {
  const result = await Notification.updateMany(
    { user: userId, isRead: false },
    { $set: { isRead: true, readAt: new Date() } }
  );

  // ✅ Real-time unread count update
  emitToUser(userId, 'notification:unread-count', { unreadCount: 0 });

  return { modifiedCount: result.modifiedCount };
};

// ===============================
// DELETE NOTIFICATION
// ===============================
export const deleteNotification = async (userId, notificationId) => {
  const notification = await Notification.findOneAndDelete({
    _id: notificationId,
    user: userId,
  });

  if (!notification) throw new ApiError(404, 'Notification not found');

  // ✅ Real-time unread count update
  const unreadCount = await Notification.countDocuments({
    user: userId,
    isRead: false,
  });

  emitToUser(userId, 'notification:unread-count', { unreadCount });

  return notification;
};

// ===============================
// CREATE NOTIFICATION (helper for other services)
// ===============================
export const createNotification = async ({
  user,
  title,
  message,
  type = 'system',
  referenceId = null,
  referenceModel = null,
  actionUrl = null,
}) => {
  const notification = await Notification.create({
    user,
    title,
    message,
    type,
    referenceId,
    referenceModel,
    actionUrl,
  });

  // ✅ Real-time event to user
  emitToUser(user, 'notification:new', {
    _id: notification._id,
    title: notification.title,
    message: notification.message,
    type: notification.type,
    actionUrl: notification.actionUrl,
    createdAt: notification.createdAt,
  });

  // ✅ Update unread count live
  const unreadCount = await Notification.countDocuments({
    user,
    isRead: false,
  });

  emitToUser(user, 'notification:unread-count', { unreadCount });

  return notification;
};