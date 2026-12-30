import express from 'express';
import { protect } from '../middleware/auth';
import { getNotifications, markAsRead } from '../controllers/notificationController';

const router = express.Router();

// Apply auth guard to all routes
router.use(protect);

router.route('/')
  .get(getNotifications);

router.route('/:id/read')
  .put(markAsRead);

export default router;
