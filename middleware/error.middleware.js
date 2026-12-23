import logger from '../config/logger.js';
import ApiError from '../utils/ApiError.js';

// 404 handler
export const notFound = (req, res, next) => {
  return next(new ApiError(404, `Route not found: ${req.originalUrl}`));
};

// Global error handler
// ⚠️ 4 parameters (err, req, res, next) — next yahan sirf signature ke liye hai, andar use MAT karna
export const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';
  let errors = err.errors || [];

  // Mongoose Validation Error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation failed';
    errors = Object.values(err.errors).map((e) => e.message);
  }

  // MongoDB Duplicate Key
  if (err.code === 11000) {
    statusCode = 400;
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    message = `Duplicate value for ${field}`;
    errors = [];
  }

  // JWT Errors
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token';
  }
  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token expired';
  }

  // Log the error
  try {
    logger.error(`${statusCode} - ${message}`);
  } catch (logErr) {
    console.log(`${statusCode} - ${message}`);
  }

  // ❌ next() call MAT karo — sirf JSON response bhejo
  return res.status(statusCode).json({
    success: false,
    statusCode,
    message,
    errors,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};