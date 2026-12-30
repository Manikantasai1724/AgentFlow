import type { AuthenticatedHandler, NodeOutput, WorkflowRecord } from '../types';
import type { HydratedDocument } from 'mongoose';
import Execution from '../models/Execution';
import ExecutionLog from '../models/ExecutionLog';
import Workflow from '../models/Workflow';
import { runOrchestrator } from '../agents/orchestrator';
import { enqueueExecution } from '../services/queueService';

// @desc    Trigger execution run of a workflow
// @route   POST /api/workflows/:id/execute
// @access  Private
export const executeWorkflow: AuthenticatedHandler<{ input?: NodeOutput }> = async (req, res, next) => {
  try {
    const workflow = await Workflow.findOne({ _id: req.params.id, owner: res.locals.user._id });
    if (!workflow) {
      return res.status(404).json({ success: false, message: 'Workflow not found or unauthorized' });
    }

    if (!workflow.nodes.length) {
      return res.status(400).json({ success: false, message: 'Add a trigger before running this workflow.' });
    }
    const { input } = req.body || {};

    // Create Execution document preserving workflow nodes snapshot
    const execution = await Execution.create({
      workflow: workflow._id,
      status: 'PENDING',
      snapshot: {
        nodes: workflow.nodes,
        edges: workflow.edges,
        trigger: workflow.trigger,
      },
      input: input || {},
      retryCount: 0,
    });

    // Push workflow execution run to background queue
    await enqueueExecution(execution._id);

    return res.status(201).json({
      success: true,
      execution,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    List all execution runs owned by operator
// @route   GET /api/executions
// @access  Private
export const getExecutions: AuthenticatedHandler = async (req, res, next) => {
  try {
    const owned = await Workflow.distinct('_id', { owner: res.locals.user._id });
    const operatorExecutions = await Execution.find({ workflow: { $in: owned } })
      .select('-snapshot -input -output -error.stack')
      .populate('workflow', 'name')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: operatorExecutions.length,
      executions: operatorExecutions,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get detailed execution run by ID
// @route   GET /api/executions/:id
// @access  Private
export const getExecutionById: AuthenticatedHandler = async (req, res, next) => {
  try {
    const execution = await Execution.findById(req.params.id).populate<{ workflow: HydratedDocument<WorkflowRecord> | null }>('workflow');
    if (!execution || !execution.workflow || execution.workflow.owner.toString() !== res.locals.user._id.toString()) {
      return res.status(404).json({ success: false, message: 'Execution run not found or unauthorized' });
    }

    return res.status(200).json({
      success: true,
      execution,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get timeline logs list for execution run
// @route   GET /api/executions/:id/timeline
// @access  Private
export const getExecutionTimeline: AuthenticatedHandler = async (req, res, next) => {
  try {
    const execution = await Execution.findById(req.params.id).populate<{ workflow: HydratedDocument<WorkflowRecord> | null }>('workflow');
    if (!execution || !execution.workflow || execution.workflow.owner.toString() !== res.locals.user._id.toString()) {
      return res.status(404).json({ success: false, message: 'Execution run not found or unauthorized' });
    }

    const logs = await ExecutionLog.find({ execution: req.params.id }).sort({ createdAt: 1 });

    return res.status(200).json({
      success: true,
      status: execution.status,
      workflowId: execution.workflow._id,
      count: logs.length,
      logs,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Pause a running execution
// @route   POST /api/executions/:id/pause
// @access  Private
export const pauseExecution: AuthenticatedHandler = async (req, res, next) => {
  try {
    const execution = await Execution.findById(req.params.id).populate<{ workflow: HydratedDocument<WorkflowRecord> | null }>('workflow');
    if (!execution || !execution.workflow || execution.workflow.owner.toString() !== res.locals.user._id.toString()) {
      return res.status(404).json({ success: false, message: 'Execution run not found' });
    }

    if (execution.status !== 'RUNNING' && execution.status !== 'RETRYING') {
      return res.status(400).json({ success: false, message: `Cannot pause execution in status: ${execution.status}` });
    }

    execution.status = 'PAUSED';
    await execution.save();

    return res.status(200).json({ success: true, execution });
  } catch (err) {
    next(err);
  }
};

// @desc    Resume a paused execution
// @route   POST /api/executions/:id/resume
// @access  Private
export const resumeExecution: AuthenticatedHandler = async (req, res, next) => {
  try {
    const execution = await Execution.findById(req.params.id).populate<{ workflow: HydratedDocument<WorkflowRecord> | null }>('workflow');
    if (!execution || !execution.workflow || execution.workflow.owner.toString() !== res.locals.user._id.toString()) {
      return res.status(404).json({ success: false, message: 'Execution run not found' });
    }

    if (execution.status !== 'PAUSED') {
      return res.status(400).json({ success: false, message: `Cannot resume execution in status: ${execution.status}` });
    }

    execution.status = 'PENDING';
    await execution.save();

    // Re-run orchestrator loop asynchronously
    runOrchestrator(execution._id).catch((err) => {
      console.error('Orchestrator resume error:', err);
    });

    return res.status(200).json({ success: true, execution });
  } catch (err) {
    next(err);
  }
};

// @desc    Cancel a running execution
// @route   POST /api/executions/:id/cancel
// @access  Private
export const cancelExecution: AuthenticatedHandler = async (req, res, next) => {
  try {
    const execution = await Execution.findById(req.params.id).populate<{ workflow: HydratedDocument<WorkflowRecord> | null }>('workflow');
    if (!execution || !execution.workflow || execution.workflow.owner.toString() !== res.locals.user._id.toString()) {
      return res.status(404).json({ success: false, message: 'Execution run not found' });
    }

    if (['COMPLETED', 'FAILED', 'CANCELLED'].includes(execution.status)) {
      return res.status(400).json({ success: false, message: `Cannot cancel execution in final status: ${execution.status}` });
    }

    execution.status = 'CANCELLED';
    await execution.save();

    return res.status(200).json({ success: true, execution });
  } catch (err) {
    next(err);
  }
};
