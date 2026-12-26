import KYC from '../models/KYC.model.js';
import ApiError from '../utils/ApiError.js';

export const requireKYC = async (req, res, next) => {
  try {
    const kyc = await KYC.findOne({ user: req.user._id, status: 'approved' });
    if (!kyc) {
      return next(new ApiError(403, 'KYC verification required for withdrawal'));
    }
    next();
  } catch (err) {
    next(err);
  }
};