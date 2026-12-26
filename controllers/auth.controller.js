import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/ApiResponse.js';
import * as authService from '../services/auth.service.js';

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
};

// ===============================
// SPONSOR VERIFY
// ===============================
export const verifySponsor = asyncHandler(async (req, res) => {
  const sponsor = await authService.verifySponsor(req.params.sponsorId);
  res.json(new ApiResponse(200, sponsor, 'Sponsor verified successfully'));
});

// ===============================
// REGISTER (with session create)
// ===============================
export const register = asyncHandler(async (req, res) => {
  const { user, accessToken, refreshToken } = await authService.registerUser(req.body, req);

  res.cookie('accessToken', accessToken, { ...cookieOptions, maxAge: 15 * 60 * 1000 });
  res.cookie('refreshToken', refreshToken, { ...cookieOptions, maxAge: 7 * 24 * 60 * 60 * 1000 });

  res.status(201).json(new ApiResponse(201, { user, accessToken }, 'Registration successful'));
});

// ===============================
// LOGIN (with session create)
// ===============================
export const login = asyncHandler(async (req, res) => {
  const { user, accessToken, refreshToken } = await authService.loginUser(req.body, req);

  res.cookie('accessToken', accessToken, { ...cookieOptions, maxAge: 15 * 60 * 1000 });
  res.cookie('refreshToken', refreshToken, { ...cookieOptions, maxAge: 7 * 24 * 60 * 60 * 1000 });

  res.json(new ApiResponse(200, { user, accessToken }, 'Login successful'));
});

// ===============================
// REFRESH TOKEN
// ===============================
export const refresh = asyncHandler(async (req, res) => {
  const { refreshToken } = req.cookies;
  const tokens = await authService.refreshAccessToken(refreshToken);

  res.cookie('accessToken', tokens.accessToken, { ...cookieOptions, maxAge: 15 * 60 * 1000 });
  res.cookie('refreshToken', tokens.refreshToken, { ...cookieOptions, maxAge: 7 * 24 * 60 * 60 * 1000 });

  res.json(new ApiResponse(200, tokens, 'Token refreshed'));
});

// ===============================
// LOGOUT (with token blacklist + session terminate)
// ===============================
export const logout = asyncHandler(async (req, res) => {
  await authService.logoutUser(req.user._id, req.token);
  res.clearCookie('accessToken');
  res.clearCookie('refreshToken');
  res.json(new ApiResponse(200, null, 'Logged out successfully'));
});

// ===============================
// GET PROFILE
// ===============================
export const getMe = asyncHandler(async (req, res) => {
  const user = await authService.getUserProfile(req.user._id);
  res.json(new ApiResponse(200, user, 'User profile fetched'));
});

// ===============================
// VERIFY EMAIL (Token Link - Legacy)
// ===============================
export const verifyEmail = asyncHandler(async (req, res) => {
  const user = await authService.verifyEmail(req.params.token);
  res.json(
    new ApiResponse(
      200,
      { email: user.email, verified: true },
      'Email verified successfully'
    )
  );
});

// ===============================
// VERIFY EMAIL OTP (6-digit OTP)
// ===============================
export const verifyEmailOtp = asyncHandler(async (req, res) => {
  const { email, otp } = req.body;
  const user = await authService.verifyEmailOtp(email, otp);
  res.json(
    new ApiResponse(
      200,
      { email: user.email, verified: true },
      'Email verified successfully'
    )
  );
});

// ===============================
// RESEND VERIFICATION EMAIL (Link - Legacy)
// ===============================
export const resendVerification = asyncHandler(async (req, res) => {
  const result = await authService.resendVerification(req.user._id);
  res.json(new ApiResponse(200, result, 'Verification email sent'));
});

// ===============================
// RESEND OTP
// ===============================
export const resendOtp = asyncHandler(async (req, res) => {
  const result = await authService.resendOtp(req.user._id);
  res.json(new ApiResponse(200, result, 'OTP sent successfully'));
});

// ===============================
// FORGOT PASSWORD
// ===============================
export const forgotPassword = asyncHandler(async (req, res) => {
  const result = await authService.forgotPassword(req.body.email);
  res.json(new ApiResponse(200, result, 'Password reset email sent'));
});

// ===============================
// RESET PASSWORD
// ===============================
export const resetPassword = asyncHandler(async (req, res) => {
  const user = await authService.resetPassword(req.params.token, req.body.password);
  res.json(
    new ApiResponse(
      200,
      { email: user.email },
      'Password reset successful'
    )
  );
});

// ===============================
// CHANGE PASSWORD
// ===============================
export const changePassword = asyncHandler(async (req, res) => {
  const user = await authService.changePassword(
    req.user._id,
    req.body.oldPassword,
    req.body.newPassword
  );
  res.json(
    new ApiResponse(
      200,
      { email: user.email },
      'Password changed successfully'
    )
  );
});