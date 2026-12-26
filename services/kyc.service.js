import KYC from '../models/KYC.model.js';
import User from '../models/User.model.js';
import Notification from '../models/Notification.model.js';
import ApiError from '../utils/ApiError.js';
import { emitToUser, emitToAdmins } from '../utils/socketEmitter.js';

// ===============================
// SUBMIT KYC
// ===============================
export const submitKYC = async (userId, data, files = {}) => {
  const existing = await KYC.findOne({ user: userId });

  if (existing) {
    if (existing.status === 'pending') {
      throw new ApiError(400, 'Your KYC is already pending approval');
    }
    if (existing.status === 'approved') {
      throw new ApiError(400, 'Your KYC is already verified');
    }
    // Rejected -> allow resubmission
    existing.fullName = data.fullName;
    existing.aadhaarNumber = data.aadhaarNumber;
    existing.panNumber = data.panNumber;
    existing.dateOfBirth = data.dateOfBirth;
    existing.address = data.address;
    existing.documents = {
      aadhaarFrontUrl: files.aadhaarFrontUrl || existing.documents.aadhaarFrontUrl,
      aadhaarBackUrl: files.aadhaarBackUrl || existing.documents.aadhaarBackUrl,
      panCardUrl: files.panCardUrl || existing.documents.panCardUrl,
      selfieUrl: files.selfieUrl || existing.documents.selfieUrl,
    };
    existing.status = 'pending';
    existing.rejectionReason = null;
    existing.processedBy = null;
    existing.processedAt = null;
    await existing.save();

    emitToUser(userId, 'kyc:submitted', { status: 'pending' });
    emitToAdmins('admin:kyc-submitted', { userId, name: data.fullName });
    return existing;
  }

  const kyc = await KYC.create({
    user: userId,
    fullName: data.fullName,
    aadhaarNumber: data.aadhaarNumber,
    panNumber: data.panNumber,
    dateOfBirth: data.dateOfBirth,
    address: data.address,
    documents: {
      aadhaarFrontUrl: files.aadhaarFrontUrl || null,
      aadhaarBackUrl: files.aadhaarBackUrl || null,
      panCardUrl: files.panCardUrl || null,
      selfieUrl: files.selfieUrl || null,
    },
    status: 'pending',
  });

  await Notification.create({
    user: userId,
    title: 'KYC Submitted',
    message: 'Your KYC documents have been submitted and are pending verification.',
    type: 'system',
    referenceId: kyc._id,
    referenceModel: 'KYC',
  });

  emitToUser(userId, 'kyc:submitted', { status: 'pending' });
  emitToAdmins('admin:kyc-submitted', { userId, name: data.fullName });

  return kyc;
};

// ===============================
// GET MY KYC
// ===============================
export const getMyKYC = async (userId) => {
  return await KYC.findOne({ user: userId }).populate('processedBy', 'name email');
};

// ===============================
// ADMIN: GET ALL KYC
// ===============================
export const getAllKYC = async (status = null) => {
  const query = status ? { status } : {};
  return await KYC.find(query)
    .populate('user', 'name email sponsorId')
    .populate('processedBy', 'name email')
    .sort({ createdAt: -1 });
};

// ===============================
// ADMIN: APPROVE KYC
// ===============================
export const approveKYC = async (adminId, kycId) => {
  const kyc = await KYC.findById(kycId);
  if (!kyc) throw new ApiError(404, 'KYC not found');
  if (kyc.status !== 'pending') {
    throw new ApiError(400, `Cannot approve KYC with status: ${kyc.status}`);
  }

  kyc.status = 'approved';
  kyc.processedBy = adminId;
  kyc.processedAt = new Date();
  await kyc.save();

  await Notification.create({
    user: kyc.user,
    title: 'KYC Approved',
    message: 'Your KYC has been verified successfully. You can now withdraw funds.',
    type: 'system',
    referenceId: kyc._id,
    referenceModel: 'KYC',
  });

  emitToUser(kyc.user, 'kyc:status', { status: 'approved', kycId: kyc._id });
  emitToAdmins('admin:kyc-processed', { kycId: kyc._id, status: 'approved' });

  return kyc;
};

// ===============================
// ADMIN: REJECT KYC
// ===============================
export const rejectKYC = async (adminId, kycId, reason) => {
  const kyc = await KYC.findById(kycId);
  if (!kyc) throw new ApiError(404, 'KYC not found');
  if (kyc.status !== 'pending') {
    throw new ApiError(400, `Cannot reject KYC with status: ${kyc.status}`);
  }

  kyc.status = 'rejected';
  kyc.processedBy = adminId;
  kyc.processedAt = new Date();
  kyc.rejectionReason = reason;
  await kyc.save();

  await Notification.create({
    user: kyc.user,
    title: 'KYC Rejected',
    message: `Your KYC was rejected. Reason: ${reason}`,
    type: 'system',
    referenceId: kyc._id,
    referenceModel: 'KYC',
  });

  emitToUser(kyc.user, 'kyc:status', { status: 'rejected', reason });
  emitToAdmins('admin:kyc-processed', { kycId: kyc._id, status: 'rejected' });

  return kyc;
};