const Workflow = require('../models/Workflow');
const Execution = require('../models/Execution');
const ExecutionLog = require('../models/ExecutionLog');
const aiService = require('../services/aiService');

// @desc    Create a workflow with its optional graph
// @route   POST /api/workflows
// @access  Private
exports.createWorkflow = async (req, res, next) => {
  try {
    const { name, description, tags, trigger, nodes, edges } = req.body;

    const workflow = await Workflow.create({
      name: name || 'Untitled Workflow',
      description: description || '',
      owner: req.user._id,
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
exports.getWorkflows = async (req, res, next) => {
  try {
    const workflows = await Workflow.find({ owner: req.user._id }).sort({ updatedAt: -1 });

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
exports.getWorkflowById = async (req, res, next) => {
  try {
    const workflow = await Workflow.findOne({ _id: req.params.id, owner: req.user._id });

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
exports.updateWorkflow = async (req, res, next) => {
  try {
    const { name, description, status, trigger, nodes, edges, tags } = req.body;

    const workflow = await Workflow.findOne({ _id: req.params.id, owner: req.user._id });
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
exports.duplicateWorkflow = async (req, res, next) => {
  try {
    const originalWorkflow = await Workflow.findOne({ _id: req.params.id, owner: req.user._id });
    if (!originalWorkflow) {
      return res.status(404).json({ success: false, message: 'Original workflow not found' });
    }

    const duplicatedWorkflow = await Workflow.create({
      name: `Copy of ${originalWorkflow.name}`,
      description: originalWorkflow.description,
      owner: req.user._id,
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
exports.deleteWorkflow = async (req, res, next) => {
  try {
    const result = await Workflow.deleteOne({ _id: req.params.id, owner: req.user._id });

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
exports.getDashboardMetrics = async (req, res, next) => {
  try {
    const workflows = await Workflow.find({ owner: req.user._id })
      .select('name description status updatedAt').sort({ updatedAt: -1 }).lean();
    const match = { workflow: { $in: workflows.map(w => w._id) } };
    const [stats, recentActivityLogs, summaries] = await Promise.all([
      Execution.aggregate([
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
    const rate = (completed, count) => count ? (completed * 100 / count).toFixed(1) + '%' : null;
    for (const workflow of workflows) {
      const stat = byId.get(String(workflow._id));
      workflow.successRate = rate(stat?.completed, stat?.count);
      workflow.lastRun = stat?.lastRun || null;
    }
    const sum = field => stats.reduce((total, row) => total + row[field], 0);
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
exports.generateWorkflow = async (req, res, next) => {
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
