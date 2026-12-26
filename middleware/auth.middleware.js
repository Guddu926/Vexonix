import { verifyAccessToken } from '../utils/token.js';
import User from '../models/User.model.js';
import BlacklistToken from '../models/BlacklistToken.model.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

export const protect = asyncHandler(async (req, res, next) => {
  let token;

  if (req.cookies?.accessToken) {
    token = req.cookies.accessToken;
  } else if (req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) throw new ApiError(401, 'Not authorized, no token provided');

  // ✅ Check blacklist
  const isBlacklisted = await BlacklistToken.exists({ token });
  if (isBlacklisted) {
    throw new ApiError(401, 'Token has been revoked. Please login again.');
  }

  try {
    const decoded = verifyAccessToken(token);
    const user = await User.findById(decoded.id).populate('plan wallet team');

    if (!user) throw new ApiError(401, 'User no longer exists');
    if (!user.isActive) throw new ApiError(403, 'Account has been deactivated');

    req.user = user;
    req.token = token;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new ApiError(401, 'Token expired, please refresh');
    }
    throw new ApiError(401, 'Not authorized, invalid token');
  }
});

export const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(new ApiError(403, 'You do not have permission for this action'));
    }
    next();
  };
};