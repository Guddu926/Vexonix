import { Router } from 'express';
import { protect } from '../middleware/auth.middleware.js';
import {
  uploadSingle,
  uploadMultiple,
} from '../middleware/upload.middleware.js';
import * as uploadController from '../controllers/upload.controller.js';

const router = Router();

router.use(protect);

// Generic single file upload
router.post(
  '/single',
  uploadSingle('file'),
  uploadController.uploadSingleFile
);

// Generic multiple files upload
router.post(
  '/multiple',
  uploadMultiple('files', 5),
  uploadController.uploadMultipleFiles
);

// Delete file
router.delete('/delete', uploadController.deleteFile);

export default router;