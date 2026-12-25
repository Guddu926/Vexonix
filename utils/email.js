import 'dotenv/config'; // ✅ Extra safety
import nodemailer from 'nodemailer';
import logger from '../config/logger.js';

// ✅ Force IPv4 + explicit Gmail SMTP fallback
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false, // false for 587, true for 465
  requireTLS: true,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
  family: 4, // ✅ IPv6 connection refused fix
  connectionTimeout: 10000,
  greetingTimeout: 5000,
  socketTimeout: 10000,
});

// ===============================
// SEND EMAIL (Generic)
// ===============================
export const sendEmail = async ({ to, subject, html }) => {
  try {
    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM || 'VEXONIX <erguddurajtechsunset@gmail.com>',
      to,
      subject,
      html,
    });
    logger.info(`Email sent: ${info.messageId}`);
    return info;
  } catch (err) {
    logger.error(`Email failed: ${err.message}`);
    throw err;
  }
};

// ===============================
// OTP VERIFICATION EMAIL (6-digit Code) ✅ NEW
// ===============================
export const sendOtpEmail = async (user, otp) => {
  const html = `
    <div style="font-family: Arial; max-width: 600px; margin: auto; background: #051012; color: #fff; padding: 30px; border-radius: 12px;">
      <h2 style="color: #00e5b5;">VEXONIX Email Verification</h2>
      <p>Hi ${user.name},</p>
      <p>Your verification code is:</p>
      <div style="background: #00e5b5; color: #051012; font-size: 36px; font-weight: bold; padding: 20px; text-align: center; border-radius: 8px; letter-spacing: 10px; margin: 20px 0;">
        ${otp}
      </div>
      <p style="color: #8ab4b0; font-size: 12px;">This code expires in 10 minutes. Do not share it with anyone.</p>
      <p style="color: #8ab4b0; font-size: 12px;">If you didn't request this, ignore this email.</p>
    </div>
  `;
  return sendEmail({
    to: user.email,
    subject: `${otp} is your VEXONIX verification code`,
    html,
  });
};

// ===============================
// VERIFICATION EMAIL (Link)
// ===============================
export const sendVerificationEmail = async (user, token) => {
  const verifyUrl = `${process.env.CLIENT_URL}/verify-email/${token}`;
  const html = `
    <div style="font-family: Arial; max-width: 600px; margin: auto; background: #051012; color: #fff; padding: 30px; border-radius: 12px;">
      <h2 style="color: #00e5b5;">Welcome to VEXONIX, ${user.name}!</h2>
      <p>Please verify your email address to activate your account.</p>
      <a href="${verifyUrl}" style="display: inline-block; background: #00e5b5; color: #051012; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold; margin: 20px 0;">
        Verify Email
      </a>
      <p style="color: #8ab4b0; font-size: 12px;">If the button doesn't work, copy this link: <br/>${verifyUrl}</p>
      <p style="color: #8ab4b0; font-size: 12px;">This link expires in 24 hours.</p>
    </div>
  `;
  return sendEmail({ to: user.email, subject: 'Verify your VEXONIX account', html });
};

// ===============================
// PASSWORD RESET EMAIL
// ===============================
export const sendPasswordResetEmail = async (user, token) => {
  const resetUrl = `${process.env.CLIENT_URL}/reset-password/${token}`;
  const html = `
    <div style="font-family: Arial; max-width: 600px; margin: auto; background: #051012; color: #fff; padding: 30px; border-radius: 12px;">
      <h2 style="color: #00e5b5;">Password Reset Request</h2>
      <p>Hi ${user.name},</p>
      <p>You requested a password reset. Click the button below to set a new password.</p>
      <a href="${resetUrl}" style="display: inline-block; background: #00e5b5; color: #051012; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold; margin: 20px 0;">
        Reset Password
      </a>
      <p style="color: #8ab4b0; font-size: 12px;">This link expires in 1 hour. If you didn't request this, ignore this email.</p>
    </div>
  `;
  return sendEmail({ to: user.email, subject: 'Reset your VEXONIX password', html });
};