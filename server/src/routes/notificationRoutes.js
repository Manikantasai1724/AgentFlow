const express = require('express');
const { protect } = require('../middleware/auth');
const { getNotifications, markAsRead } = require('../controllers/notificationController');

const router = express.Router();

// Apply auth guard to all routes
router.use(protect);

router.route('/')
  .get(getNotifications);

router.route('/:id/read')
  .put(markAsRead);

module.exports = router;
