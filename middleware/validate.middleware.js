import { validationResult } from 'express-validator';
import ApiError from '../utils/ApiError.js';

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) return next();

  const extractedErrors = errors.array().map((err) => ({
    field: err.path,
    message: err.msg,
  }));

  // ❌ throw mat karo, ✅ next(error) karo
  return next(new ApiError(400, 'Validation failed', extractedErrors));
};

export default validate;