import { Router } from 'express';
import { protect } from '../middleware/auth.middleware.js';
import * as announcementController from '../controllers/announcement.controller.js';

const router = Router();

router.use(protect);

router.get('/', announcementController.getMyAnnouncements);
router.patch('/:id/read', announcementController.markAsRead);

export default router;