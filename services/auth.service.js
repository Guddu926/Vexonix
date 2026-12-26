import crypto from 'crypto';
import User from '../models/User.model.js';
import Wallet from '../models/Wallet.model.js';
import Team from '../models/Team.model.js';
import ApiError from '../utils/ApiError.js';
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from '../utils/token.js';
import {
  sendOtpEmail,
  sendVerificationEmail,
  sendPasswordResetEmail,
} from '../utils/email.js';
import { emitToAdmins, emitToUser } from '../utils/socketEmitter.js';
import {
  createSession,
  blacklistToken,
  terminateAllSessions,
} from './session.service.js';

// ===============================
// VERIFY SPONSOR
// ===============================
export const verifySponsor = async (sponsorId) => {
  if (!sponsorId) throw new ApiError(400, 'Sponsor ID is required');

  const sponsor = await User.findOne({ sponsorId: String(sponsorId).trim() })
    .select('name email sponsorId');

  if (!sponsor) throw new ApiError(404, 'Invalid sponsor ID');

  return {
    name: sponsor.name,
    email: sponsor.email,
    sponsorId: sponsor.sponsorId,
  };
};

// ===============================
// REGISTER USER (with OTP + Session)
// ===============================
export const registerUser = async (
  { name, email, password, sponsorId, isTermsAccepted },
  req = null
) => {
  if (!name || !email || !password) {
    throw new ApiError(400, 'Name, email and password are required');
  }
  if (!isTermsAccepted) {
    throw new ApiError(400, 'Please accept Terms & Conditions');
  }

  const normalizedEmail = email.toLowerCase().trim();

  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) throw new ApiError(400, 'User with this email already exists');

  let referrer = null;
  if (sponsorId) {
    referrer = await User.findOne({ sponsorId: String(sponsorId).trim() });
    if (!referrer) throw new ApiError(400, 'Invalid sponsor ID');
  }

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password,
    referredBy: referrer ? referrer._id : null,
    isTermsAccepted: true,
    isEmailVerified: false,
  });

  // Create wallet
  const wallet = await Wallet.create({
    user: user._id,
    balance: 0,
    totalEarned: 0,
    totalWithdrawn: 0,
  });
  user.wallet = wallet._id;

  // Create team
  const team = await Team.create({
    name: `${user.name}'s Team`,
    leader: user._id,
    members: [{ user: user._id }],
  });
  user.team = team._id;

  // ✅ Generate 6-digit OTP + send email
  try {
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.emailOtp = crypto.createHash('sha256').update(otp).digest('hex');
    user.emailOtpExpires = new Date(Date.now() + 10 * 60 * 1000);
    await user.save({ validateBeforeSave: false });

    await sendOtpEmail(user, otp);
  } catch (err) {
    console.error('OTP email failed:', err.message);
  }

  const accessToken = generateAccessToken(user._id);
  const refreshToken = generateRefreshToken(user._id);
  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });

  // ✅ Create session
  if (req) {
    try {
      await createSession(user._id, refreshToken, req);
    } catch (err) {
      console.error('Session create failed:', err.message);
    }
  }

  await user.populate('plan wallet team');

  emitToAdmins('admin:new-user', {
    userId: user._id,
    name: user.name,
    email: user.email,
    sponsor: referrer ? referrer.name : null,
  });

  return { user, accessToken, refreshToken };
};

// ===============================
// LOGIN (with Session)
// ===============================
export const loginUser = async ({ email, password }, req = null) => {
  if (!email || !password) {
    throw new ApiError(400, 'Email and password are required');
  }

  const normalizedEmail = email.toLowerCase().trim();
  const user = await User.findOne({ email: normalizedEmail }).select('+password');

  if (!user) throw new ApiError(401, 'Invalid email or password');
  if (!user.isActive) throw new ApiError(403, 'Account has been deactivated');

  const isMatch = await user.comparePassword(password);
  if (!isMatch) throw new ApiError(401, 'Invalid email or password');

  user.lastLogin = new Date();
  const accessToken = generateAccessToken(user._id);
  const refreshToken = generateRefreshToken(user._id);
  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });

  // ✅ Create session
  if (req) {
    try {
      await createSession(user._id, refreshToken, req);
    } catch (err) {
      console.error('Session create failed:', err.message);
    }
  }

  await user.populate('plan wallet team');

  return { user, accessToken, refreshToken };
};

// ===============================
// REFRESH
// ===============================
export const refreshAccessToken = async (refreshToken) => {
  if (!refreshToken) throw new ApiError(401, 'Refresh token not provided');

  let decoded;
  try {
    decoded = verifyRefreshToken(refreshToken);
  } catch (err) {
    throw new ApiError(401, 'Invalid or expired refresh token');
  }

  const user = await User.findById(decoded.id).select('+refreshToken');
  if (!user || user.refreshToken !== refreshToken) {
    throw new ApiError(401, 'Invalid refresh token');
  }

  const newAccessToken = generateAccessToken(user._id);
  const newRefreshToken = generateRefreshToken(user._id);
  user.refreshToken = newRefreshToken;
  await user.save({ validateBeforeSave: false });

  return { accessToken: newAccessToken, refreshToken: newRefreshToken };
};

// ===============================
// LOGOUT (with Blacklist + Session terminate)
// ===============================
export const logoutUser = async (userId, token = null) => {
  if (!userId) throw new ApiError(400, 'User ID is required');

  // ✅ Blacklist current token
  if (token) {
    try {
      await blacklistToken(token, userId, 'logout');
    } catch (err) {
      console.error('Blacklist failed:', err.message);
    }
  }

  // ✅ Terminate all sessions
  try {
    await terminateAllSessions(userId);
  } catch (err) {
    console.error('Session terminate failed:', err.message);
  }

  await User.findByIdAndUpdate(userId, { refreshToken: null });
  return true;
};

// ===============================
// PROFILE
// ===============================
export const getUserProfile = async (userId) => {
  const user = await User.findById(userId).populate('plan wallet team');
  if (!user) throw new ApiError(404, 'User not found');
  return user;
};

// ===============================
// VERIFY EMAIL OTP (6-digit)
// ===============================
export const verifyEmailOtp = async (email, otp) => {
  if (!email || !otp) {
    throw new ApiError(400, 'Email and OTP are required');
  }

  const hashedOtp = crypto.createHash('sha256').update(String(otp)).digest('hex');

  const user = await User.findOne({
    email: email.toLowerCase().trim(),
    emailOtp: hashedOtp,
    emailOtpExpires: { $gt: Date.now() },
  }).select('+emailOtp +emailOtpExpires');

  if (!user) {
    throw new ApiError(400, 'Invalid or expired OTP');
  }

  user.isEmailVerified = true;
  user.emailOtp = undefined;
  user.emailOtpExpires = undefined;
  await user.save({ validateBeforeSave: false });

  emitToUser(user._id, 'user:verified', {
    email: user.email,
    message: 'Email verified successfully',
  });

  return user;
};

// ===============================
// RESEND OTP
// ===============================
export const resendOtp = async (userId) => {
  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, 'User not found');
  if (user.isEmailVerified) throw new ApiError(400, 'Email already verified');

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  user.emailOtp = crypto.createHash('sha256').update(otp).digest('hex');
  user.emailOtpExpires = new Date(Date.now() + 10 * 60 * 1000);
  await user.save({ validateBeforeSave: false });

  await sendOtpEmail(user, otp);

  return { message: 'OTP sent to your email' };
};

// ===============================
// VERIFY EMAIL (Legacy Token)
// ===============================
export const verifyEmail = async (token) => {
  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

  const user = await User.findOne({
    emailVerificationToken: hashedToken,
    emailVerificationExpires: { $gt: Date.now() },
  }).select('+emailVerificationToken +emailVerificationExpires');

  if (!user) throw new ApiError(400, 'Invalid or expired verification token');

  user.isEmailVerified = true;
  user.emailVerificationToken = undefined;
  user.emailVerificationExpires = undefined;
  await user.save({ validateBeforeSave: false });

  return user;
};

// ===============================
// RESEND VERIFICATION EMAIL (Legacy)
// ===============================
export const resendVerification = async (userId) => {
  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, 'User not found');
  if (user.isEmailVerified) throw new ApiError(400, 'Email already verified');

  const token = crypto.randomBytes(32).toString('hex');
  user.emailVerificationToken = crypto.createHash('sha256').update(token).digest('hex');
  user.emailVerificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);
  await user.save({ validateBeforeSave: false });

  await sendVerificationEmail(user, token);

  return { message: 'Verification email sent' };
};

// ===============================
// FORGOT PASSWORD
// ===============================
export const forgotPassword = async (email) => {
  const user = await User.findOne({ email: email.toLowerCase().trim() });
  if (!user) throw new ApiError(404, 'No user found with this email');

  const token = crypto.randomBytes(32).toString('hex');
  user.passwordResetToken = crypto.createHash('sha256').update(token).digest('hex');
  user.passwordResetExpires = new Date(Date.now() + 60 * 60 * 1000);
  await user.save({ validateBeforeSave: false });

  await sendPasswordResetEmail(user, token);

  return { message: 'Password reset email sent' };
};

// ===============================
// RESET PASSWORD
// ===============================
export const resetPassword = async (token, newPassword) => {
  if (!newPassword || newPassword.length < 8) {
    throw new ApiError(400, 'Password must be at least 8 characters');
  }

  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: Date.now() },
  }).select('+passwordResetToken +passwordResetExpires');

  if (!user) throw new ApiError(400, 'Invalid or expired reset token');

  user.password = newPassword;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();

  // ✅ Terminate all sessions on password reset
  await terminateAllSessions(user._id);

  return user;
};

// ===============================
// CHANGE PASSWORD
// ===============================
export const changePassword = async (userId, oldPassword, newPassword) => {
  const user = await User.findById(userId).select('+password');
  if (!user) throw new ApiError(404, 'User not found');

  const isMatch = await user.comparePassword(oldPassword);
  if (!isMatch) throw new ApiError(401, 'Current password is incorrect');

  if (newPassword.length < 8) {
    throw new ApiError(400, 'New password must be at least 8 characters');
  }

  user.password = newPassword;
  await user.save();

  // ✅ Terminate all sessions on password change
  await terminateAllSessions(user._id);

  return user;
};