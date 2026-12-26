import { Router } from 'express';
import { protect } from '../middleware/auth.middleware.js';
import * as sessionController from '../controllers/session.controller.js';

const router = Router();

router.use(protect);

router.get('/', sessionController.getMySessions);
router.delete('/:id', sessionController.terminateSession);
router.delete('/', sessionController.terminateAllSessions);

export default router;