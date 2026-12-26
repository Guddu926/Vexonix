import { Router } from 'express';
import { protect } from '../middleware/auth.middleware.js';
import * as ticketController from '../controllers/supportTicket.controller.js';

const router = Router();

router.use(protect);

// User routes
router.post('/', ticketController.createTicket);
router.get('/my', ticketController.getMyTickets);
router.get('/:id', ticketController.getTicket);
router.post('/:id/reply', ticketController.replyTicket);

export default router;