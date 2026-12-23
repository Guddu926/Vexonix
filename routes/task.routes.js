import { Router } from 'express';
import * as taskController from '../controllers/task.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import validate from '../middleware/validate.middleware.js';
import { completeTaskValidator } from '../validators/task.validator.js';

const router = Router();

router.get('/', protect, taskController.getTasks);
router.get('/history', protect, taskController.getHistory);
router.post('/:taskId/complete', protect, completeTaskValidator, validate, taskController.completeTask);

export default router;