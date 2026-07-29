const express = require('express');
const { protect } = require('../middleware/auth');
const {
  getExecutions,
  getExecutionById,
  getExecutionTimeline,
  pauseExecution,
  resumeExecution,
  cancelExecution,
} = require('../controllers/executionController');

const router = express.Router();

// Apply authorization validation to all execution routes
router.use(protect);

router.route('/')
  .get(getExecutions);

router.route('/:id')
  .get(getExecutionById);

router.get('/:id/timeline', getExecutionTimeline);
router.post('/:id/pause', pauseExecution);
router.post('/:id/resume', resumeExecution);
router.post('/:id/cancel', cancelExecution);

module.exports = router;
