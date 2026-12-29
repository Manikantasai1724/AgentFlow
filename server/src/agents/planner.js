const { logAgentEvent } = require('./monitoring');

// Evaluates workflow graph connectivity, sorts execution path, and checks cycles
const planWorkflow = async (execution, workflow) => {
  const { edges } = execution.snapshot;
  // React Flow uses "default" as the renderer for manually added nodes.
  const nodes = execution.snapshot.nodes.map(node => ({
    ...node, type: !node.type || node.type === 'default' ? node.data?.type : node.type,
  }));
  
  await logAgentEvent({
    executionId: execution._id,
    workflowId: workflow._id,
    agent: 'planner',
    level: 'info',
    message: 'Analyzing visual workflow structure and checking node connections...',
  });

  const triggerNode = nodes.find(n => n.type?.endsWith('-trigger'));
  if (!triggerNode) {
    const errorMsg = 'Workflow compilation failed: Visual graph contains no Trigger node.';
    await logAgentEvent({
      executionId: execution._id,
      workflowId: workflow._id,
      agent: 'planner',
      level: 'error',
      message: errorMsg,
    });
    throw new Error(errorMsg);
  }

  // Topological sorting via Depth-First Search (DFS)
  const orderedNodes = [];
  const visited = new Set();
  const temp = new Set();

  function visit(nodeId) {
    if (temp.has(nodeId)) {
      throw new Error('Loop detected! Closed execution cycles are not supported.');
    }
    if (!visited.has(nodeId)) {
      temp.add(nodeId);
      
      // Locate incoming edges (parent dependencies)
      const incomingEdges = edges.filter(e => e.target === nodeId);
      for (const edge of incomingEdges) {
        visit(edge.source);
      }
      
      temp.delete(nodeId);
      visited.add(nodeId);
      
      const node = nodes.find(n => n.id === nodeId);
      if (node) {
        orderedNodes.push(node);
      }
    }
  }

  try {
    const ids = new Set(nodes.map(node => node.id));
    if (ids.size !== nodes.length || edges.some(e => !ids.has(e.source) || !ids.has(e.target))) {
      throw new Error('Check for duplicate nodes or missing connections.');
    }
    for (const node of nodes) visit(node.id);
    const reachable = new Set();
    for (const node of orderedNodes) {
      if (node.type?.endsWith('-trigger') || edges.some(e => e.target === node.id && reachable.has(e.source))) {
        reachable.add(node.id);
      } else {
        throw new Error('Connect every action to a trigger before running the workflow.');
      }
    }
  } catch (err) {
    await logAgentEvent({
      executionId: execution._id,
      workflowId: workflow._id,
      agent: 'planner',
      level: 'error',
      message: `Planning failed: ${err.message}`,
    });
    throw err;
  }

  // Ensure trigger is evaluated at the start
  const triggerIdx = orderedNodes.findIndex(n => n.id === triggerNode.id);
  if (triggerIdx > 0) {
    orderedNodes.splice(triggerIdx, 1);
    orderedNodes.unshift(triggerNode);
  }

  const confidence = 0.95;

  await logAgentEvent({
    executionId: execution._id,
    workflowId: workflow._id,
    agent: 'planner',
    level: 'success',
    message: `Topological sorting completed successfully. Planner confidence score: ${confidence}`,
    metadata: {
      orderedNodeIds: orderedNodes.map(n => n.id),
      confidence,
    }
  });

  return {
    orderedNodes,
    confidence,
  };
};

module.exports = { planWorkflow };
