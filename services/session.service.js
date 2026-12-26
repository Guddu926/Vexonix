import Session from '../models/Session.model.js';
import BlacklistToken from '../models/BlacklistToken.model.js';
import ApiError from '../utils/ApiError.js';
import { verifyAccessToken } from '../utils/token.js';

// ===============================
// CREATE SESSION (on login/register)
// ===============================
export const createSession = async (userId, refreshToken, req) => {
  const userAgent = req.headers['user-agent'] || 'Unknown';

  // Simple device detection
  let device = 'Unknown Device';
  if (userAgent.includes('Chrome')) device = 'Chrome Browser';
  if (userAgent.includes('Firefox')) device = 'Firefox Browser';
  if (userAgent.includes('Safari') && !userAgent.includes('Chrome')) device = 'Safari Browser';
  if (userAgent.includes('Mobile')) device = 'Mobile Device';

  const ipAddress =
    req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
    req.ip ||
    req.connection?.remoteAddress ||
    null;

  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

  return await Session.create({
    user: userId,
    refreshToken,
    device,
    ipAddress,
    userAgent,
    expiresAt,
    isActive: true,
  });
};

// ===============================
// GET USER ACTIVE SESSIONS
// ===============================
export const getUserSessions = async (userId) => {
  return await Session.find({ user: userId, isActive: true })
    .sort({ lastActiveAt: -1 })
    .select('-refreshToken');
};

// ===============================
// TERMINATE SINGLE SESSION
// ===============================
export const terminateSession = async (userId, sessionId) => {
  const session = await Session.findOne({ _id: sessionId, user: userId });
  if (!session) throw new ApiError(404, 'Session not found');

  session.isActive = false;
  await session.save();

  return { message: 'Session terminated' };
};

// ===============================
// TERMINATE ALL SESSIONS (logout all devices)
// ===============================
export const terminateAllSessions = async (userId) => {
  const result = await Session.updateMany(
    { user: userId, isActive: true },
    { $set: { isActive: false } }
  );
  return { modifiedCount: result.modifiedCount };
};

// ===============================
// BLACKLIST ACCESS TOKEN
// ===============================
export const blacklistToken = async (token, userId = null, reason = 'logout') => {
  try {
    const decoded = verifyAccessToken(token);
    const expiresAt = new Date(decoded.exp * 1000);

    await BlacklistToken.create({
      token,
      user: userId,
      reason,
      expiresAt,
    });
  } catch (err) {
    // Token invalid ya expired — ignore
  }
};

// ===============================
// CHECK BLACKLIST
// ===============================
export const isTokenBlacklisted = async (token) => {
  const exists = await BlacklistToken.exists({ token });
  return !!exists;
};

// ===============================
// ADMIN: FORCE LOGOUT USER
// ===============================
export const forceLogoutUser = async (userId) => {
  await Session.updateMany(
    { user: userId, isActive: true },
    { $set: { isActive: false } }
  );

  // Clear refreshToken on user
  const User = (await import('../models/User.model.js')).default;
  await User.findByIdAndUpdate(userId, { refreshToken: null });

  return { message: 'User force logged out from all devices' };
};