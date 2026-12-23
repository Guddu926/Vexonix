import User from '../models/User.model.js';
import Wallet from '../models/Wallet.model.js';
import Team from '../models/Team.model.js';
import ApiError from '../utils/ApiError.js';
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from '../utils/token.js';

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
// REGISTER USER
// ===============================
export const registerUser = async ({ name, email, password, sponsorId, isTermsAccepted }) => {
  if (!name || !email || !password) {
    throw new ApiError(400, 'Name, email and password are required');
  }
  if (!isTermsAccepted) {
    throw new ApiError(400, 'Please accept Terms & Conditions');
  }

  const normalizedEmail = email.toLowerCase().trim();

  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) throw new ApiError(400, 'User with this email already exists');

  // Verify sponsor if provided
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

  const accessToken = generateAccessToken(user._id);
  const refreshToken = generateRefreshToken(user._id);
  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });

  await user.populate('plan wallet team');

  return { user, accessToken, refreshToken };
};

// ===============================
// LOGIN
// ===============================
export const loginUser = async ({ email, password }) => {
  if (!email || !password) throw new ApiError(400, 'Email and password are required');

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
// LOGOUT
// ===============================
export const logoutUser = async (userId) => {
  if (!userId) throw new ApiError(400, 'User ID is required');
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