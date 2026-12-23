import { Router } from 'express';
import * as teamController from '../controllers/team.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = Router();

router.use(protect);

router.get('/my-team', teamController.getMyTeam);
router.get('/referral-tree', teamController.getReferralTree);
router.get('/leaderboard', teamController.getTeamLeaderboard);

export default router;