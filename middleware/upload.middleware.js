import multer from 'multer';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import cloudinary from '../config/cloudinary.js';

const storage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => {
    let folder = 'vexonix/misc';

    // ✅ Payment screenshot
    if (file.fieldname === 'paymentScreenshot') {
      folder = 'vexonix/payments';
    }
    // ✅ KYC documents (all 4 KYC field names)
    else if (
      [
        'aadhaarFront',
        'aadhaarBack',
        'panCard',
        'selfie',
        'kycDocument',
      ].includes(file.fieldname)
    ) {
      folder = 'vexonix/kyc';
    }
    // ✅ Profile picture
    else if (file.fieldname === 'profilePicture') {
      folder = 'vexonix/profiles';
    }

    return {
      folder,
      allowed_formats: ['jpg', 'jpeg', 'png', 'pdf', 'webp'],
      transformation: [{ width: 1200, crop: 'limit' }],
    };
  },
});

const fileFilter = (req, file, cb) => {
  const allowed = [
    'image/jpeg',
    'image/png',
    'image/jpg',
    'image/webp',
    'application/pdf',
  ];

  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only images and PDF files are allowed'), false);
  }
};

export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
});

// Single file upload (specific field)
export const uploadSingle = (fieldName) => upload.single(fieldName);

// Multiple files upload (same field)
export const uploadMultiple = (fieldName, maxCount = 5) =>
  upload.array(fieldName, maxCount);

// Multiple fields upload (different field names)
export const uploadFields = (fields) => upload.fields(fields);