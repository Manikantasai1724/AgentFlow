import express from 'express';
import { protect } from '../middleware/auth';
import {
  getExecutions,
  getExecutionById,
  getExecutionTimeline,
  pauseExecution,
  resumeExecution,
  cancelExecution,
} from '../controllers/executionController';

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

export default router;
