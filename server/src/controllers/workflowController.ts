import type { AuthenticatedHandler, WorkflowDraft, WorkflowRecord, Id } from '../types';
import Workflow from '../models/Workflow';
import Execution from '../models/Execution';
import ExecutionLog from '../models/ExecutionLog';
import * as aiService from '../services/aiService';

type WorkflowChanges = Partial<WorkflowDraft & Pick<WorkflowRecord, 'status'>>;
interface RunStats {
  _id: Id;
  count: number;
  lastRun: Date;
  completed: number;
  active: number;
  retries: number;
}

// @desc    Create a workflow with its optional graph
// @route   POST /api/workflows
// @access  Private
export const createWorkflow: AuthenticatedHandler<Partial<WorkflowDraft>> = async (req, res, next) => {
  try {
    const { name, description, tags, trigger, nodes, edges } = req.body;

    const workflow = await Workflow.create({
      name: name || 'Untitled Workflow',
      description: description || '',
      owner: res.locals.user._id,
      status: 'draft',
      trigger: trigger || { type: 'manual', config: {} },
      nodes: nodes || [],
      edges: edges || [],
      version: 1,
      tags: tags || [],
    });

    return res.status(201).json({
      success: true,
      workflow,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all workflows owned by operator
// @route   GET /api/workflows
// @access  Private
export const getWorkflows: AuthenticatedHandler = async (req, res, next) => {
  try {
    const workflows = await Workflow.find({ owner: res.locals.user._id }).sort({ updatedAt: -1 });

    return res.status(200).json({
      success: true,
      count: workflows.length,
      workflows,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get a single workflow by ID
// @route   GET /api/workflows/:id
// @access  Private
export const getWorkflowById: AuthenticatedHandler = async (req, res, next) => {
  try {
    const workflow = await Workflow.findOne({ _id: req.params.id, owner: res.locals.user._id });

    if (!workflow) {
      return res.status(404).json({ success: false, message: 'Workflow not found or not authorized' });
    }

    return res.status(200).json({
      success: true,
      workflow,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update a workflow
// @route   PUT /api/workflows/:id
// @access  Private
export const updateWorkflow: AuthenticatedHandler<WorkflowChanges> = async (req, res, next) => {
  try {
    const { name, description, status, trigger, nodes, edges, tags } = req.body;

    const workflow = await Workflow.findOne({ _id: req.params.id, owner: res.locals.user._id });
    if (!workflow) {
      return res.status(404).json({ success: false, message: 'Workflow not found or not authorized' });
    }

    // Detect modifications to increment version number
    const nodesChanged = nodes !== undefined && JSON.stringify(nodes) !== JSON.stringify(workflow.nodes);
    const edgesChanged = edges !== undefined && JSON.stringify(edges) !== JSON.stringify(workflow.edges);
    if (nodesChanged || edgesChanged) {
      workflow.version += 1;
    }

    if (name !== undefined) workflow.name = name;
    if (description !== undefined) workflow.description = description;
    if (status !== undefined) workflow.status = status;
    if (trigger !== undefined) workflow.trigger = trigger;
    if (nodes !== undefined) workflow.nodes = nodes;
    if (edges !== undefined) workflow.edges = edges;
    if (tags !== undefined) workflow.tags = tags;

    await workflow.save();

    return res.status(200).json({
      success: true,
      workflow,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Duplicate/clone a workflow
// @route   POST /api/workflows/:id/duplicate
// @access  Private
export const duplicateWorkflow: AuthenticatedHandler = async (req, res, next) => {
  try {
    const originalWorkflow = await Workflow.findOne({ _id: req.params.id, owner: res.locals.user._id });
    if (!originalWorkflow) {
      return res.status(404).json({ success: false, message: 'Original workflow not found' });
    }

    const duplicatedWorkflow = await Workflow.create({
      name: `Copy of ${originalWorkflow.name}`,
      description: originalWorkflow.description,
      owner: res.locals.user._id,
      status: 'draft',
      trigger: originalWorkflow.trigger,
      nodes: originalWorkflow.nodes,
      edges: originalWorkflow.edges,
      version: 1,
      tags: originalWorkflow.tags,
    });

    return res.status(201).json({
      success: true,
      workflow: duplicatedWorkflow,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete a workflow
// @route   DELETE /api/workflows/:id
// @access  Private
export const deleteWorkflow: AuthenticatedHandler = async (req, res, next) => {
  try {
    const result = await Workflow.deleteOne({ _id: req.params.id, owner: res.locals.user._id });

    if (result.deletedCount === 0) {
      return res.status(404).json({ success: false, message: 'Workflow not found or not authorized' });
    }

    return res.status(200).json({
      success: true,
      message: 'Workflow deleted successfully',
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get dashboard workflow statistics and metrics
// @route   GET /api/workflows/dashboard
// @access  Private
export const getDashboardMetrics: AuthenticatedHandler = async (req, res, next) => {
  try {
    const owned = await Workflow.find({ owner: res.locals.user._id })
      .select('name description status updatedAt').sort({ updatedAt: -1 }).lean();
    const match = { workflow: { $in: owned.map(w => w._id) } };
    const [stats, recentActivityLogs, summaries] = await Promise.all([
      Execution.aggregate<RunStats>([
        { $match: match },
        { $group: {
          _id: '$workflow', count: { $sum: 1 }, lastRun: { $max: '$createdAt' },
          completed: { $sum: { $cond: [{ $eq: ['$status', 'COMPLETED'] }, 1, 0] } },
          active: { $sum: { $cond: [{ $in: ['$status', ['PENDING', 'RUNNING', 'RETRYING']] }, 1, 0] } },
          retries: { $sum: '$retryCount' },
        } },
      ]),
      ExecutionLog.find(match).select('-metadata').sort({ createdAt: -1 }).limit(10),
      Execution.find(match).select('workflow status createdAt duration retryCount')
        .sort({ createdAt: -1 }).limit(5).populate('workflow', 'name'),
    ]);
    const byId = new Map(stats.map(stat => [String(stat._id), stat]));
    const rate = (completed = 0, count = 0) => count ? (completed * 100 / count).toFixed(1) + '%' : null;
    const workflows = owned.map(workflow => {
      const stat = byId.get(String(workflow._id));
      return { ...workflow, successRate: rate(stat?.completed, stat?.count), lastRun: stat?.lastRun ?? null };
    });
    const sum = (field: 'count' | 'completed' | 'active' | 'retries') => stats.reduce((total, row) => total + row[field], 0);
    const totalWorkflows = workflows.length;
    const activeWorkflows = workflows.filter(w => w.status === 'active').length;
    const totalExecutions = sum('count');
    const successRate = rate(sum('completed'), totalExecutions);
    const activeRuns = sum('active');

    // AI Orchestrator Analytics
    const plannerRuns = recentActivityLogs.filter((l) => l.agent === 'planner').length;
    const recoveryRetries = sum('retries');

    return res.status(200).json({
      success: true,
      workflows,
      metrics: {
        totalWorkflows,
        activeWorkflows,
        totalExecutions,
        successRate,
        activeRuns: String(activeRuns),
        recentWorkflowActivity: recentActivityLogs,
        executionSummaries: summaries,
        aiOrchestrationAnalytics: {
          plannerRuns,
          recoveryRetries,
        },
      },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Generate a workflow from a natural-language prompt
// @route   POST /api/workflows/generate
// @access  Private
export const generateWorkflow: AuthenticatedHandler<{ prompt: string }> = async (req, res, next) => {
  try {
    const { prompt } = req.body;
    if (!prompt || prompt.trim() === '') {
      return res.status(400).json({ success: false, message: 'Prompt query text is required' });
    }

    const compiledGraph = await aiService.generateGraphFromPrompt(prompt);

    return res.status(200).json({
      success: true,
      workflow: compiledGraph,
    });
  } catch (err) {
    next(err);
  }
};
