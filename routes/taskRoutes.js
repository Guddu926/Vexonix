import express from 'express';
import { getTasks, generateDailyTask, completeTask } from '../controllers/taskController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/').get(protect, getTasks);
router.route('/generate').post(protect, generateDailyTask);
router.route('/:id/complete').post(protect, completeTask);

export default router;