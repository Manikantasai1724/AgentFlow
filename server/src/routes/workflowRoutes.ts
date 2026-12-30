import express from 'express';
import { body } from 'express-validator';
import { protect } from '../middleware/auth';
import validate from '../middleware/validate';
import {
  createWorkflow,
  getWorkflows,
  getWorkflowById,
  updateWorkflow,
  duplicateWorkflow,
  deleteWorkflow,
  getDashboardMetrics,
  generateWorkflow,
} from '../controllers/workflowController';
import { executeWorkflow } from '../controllers/executionController';

const router = express.Router();

// All workflow operations require JWT user authentication
router.use(protect);

// Dashboard metrics endpoint must be defined before generic ID routes
router.get('/dashboard', getDashboardMetrics);

// Generate workflow from natural-language prompt
router.post(
  '/generate',
  [
    body('prompt').trim().notEmpty().withMessage('Prompt text is required'),
  ],
  validate,
  generateWorkflow
);

router.route('/')
  .get(getWorkflows)
  .post(
    [
      body('name').optional().trim().notEmpty().withMessage('Workflow name cannot be empty'),
      body('description').optional().trim(),
      body('nodes').optional().isArray(),
      body('edges').optional().isArray(),
      body('trigger').optional().isObject(),
      body('tags').optional().isArray().withMessage('Tags must be an array of strings'),
    ],
    validate,
    createWorkflow
  );

router.route('/:id')
  .get(getWorkflowById)
  .put(
    [
      body('name').optional().trim().notEmpty().withMessage('Workflow name cannot be empty'),
      body('description').optional().trim(),
      body('status').optional().isIn(['draft', 'active', 'paused', 'archived']).withMessage('Invalid workflow status'),
      body('trigger').optional().isObject().withMessage('Trigger configuration must be an object'),
      body('nodes').optional().isArray().withMessage('Nodes list must be an array of elements'),
      body('edges').optional().isArray().withMessage('Edges list must be an array of connections'),
      body('tags').optional().isArray().withMessage('Tags list must be an array of strings'),
    ],
    validate,
    updateWorkflow
  )
  .delete(deleteWorkflow);

router.post('/:id/duplicate', duplicateWorkflow);
router.post('/:id/execute', executeWorkflow);

export default router;
