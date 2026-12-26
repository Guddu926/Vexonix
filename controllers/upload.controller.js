import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/ApiResponse.js';
import ApiError from '../utils/ApiError.js';
import cloudinary from '../config/cloudinary.js';

// ✅ Upload single file
export const uploadSingleFile = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'No file uploaded');
  }

  res.status(201).json(
    new ApiResponse(
      201,
      {
        url: req.file.path,
        publicId: req.file.filename,
        originalName: req.file.originalname,
        size: req.file.size,
        mimetype: req.file.mimetype,
      },
      'File uploaded successfully'
    )
  );
});

// ✅ Upload multiple files
export const uploadMultipleFiles = asyncHandler(async (req, res) => {
  if (!req.files || req.files.length === 0) {
    throw new ApiError(400, 'No files uploaded');
  }

  const files = req.files.map((f) => ({
    url: f.path,
    publicId: f.filename,
    originalName: f.originalname,
    size: f.size,
    mimetype: f.mimetype,
  }));

  res.status(201).json(
    new ApiResponse(201, { files }, 'Files uploaded successfully')
  );
});

// ✅ Delete file
export const deleteFile = asyncHandler(async (req, res) => {
  const { publicId } = req.body;
  if (!publicId) throw new ApiError(400, 'publicId is required');

  await cloudinary.uploader.destroy(publicId);

  res.json(new ApiResponse(200, null, 'File deleted successfully'));
});