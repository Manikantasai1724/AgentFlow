import { useRef, useCallback } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useReactFlow,
  MarkerType
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import useWorkflowStore from '../../store/workflowStore';

let id = 0;
const getId = () => `node_${Date.now()}_${id++}`;

export default function WorkflowCanvas() {
  const reactFlowWrapper = useRef(null);
  const { screenToFlowPosition } = useReactFlow();
  
  const {
    currentWorkflow,
    onNodesChange,
    onEdgesChange,
    onConnect,
    addNode,
    setSelectedNodeId,
    selectedNodeId,
    nodeStates
  } = useWorkflowStore();

  const nodes = currentWorkflow?.nodes || [];
  const edges = currentWorkflow?.edges || [];

  const onDragOver = useCallback((event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event) => {
      event.preventDefault();

      const type = event.dataTransfer.getData('application/reactflow');
      const label = event.dataTransfer.getData('application/reactflow-label');

      // Check dropped element validity
      if (typeof type === 'undefined' || !type) {
        return;
      }

      // Convert page coordinates to React Flow coordinates
      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      const newNode = {
        id: getId(),
        type: 'default', // default handles visual input/output connections elegantly
        position,
        data: {
          label: label,
          type: type,
          config: {},
        },
        style: {
          background: 'var(--card-bg)',
          color: 'var(--foreground)',
          border: '1px solid var(--card-border)',
          borderRadius: '16px',
          padding: '12px',
          fontSize: '12px',
          fontWeight: '700',
          width: 180,
          boxShadow: 'var(--card-shadow)',
        },
      };

      // Set node border styling colors dynamically based on category
      if (type.includes('trigger')) {
        newNode.style.border = '2px solid #0284c7'; // Blue Trigger
      } else if (type.includes('action')) {
        newNode.style.border = '2px solid #a855f7'; // Purple Action
      } else if (type.includes('prompt') || type.includes('sentiment')) {
        newNode.style.border = '2px solid #ec4899'; // Pink AI
      } else if (type.includes('branch') || type.includes('delay')) {
        newNode.style.border = '2px solid #f59e0b'; // Amber Logic
      }

      addNode(newNode);
    },
    [screenToFlowPosition, addNode]
  );

  const onNodeClick = useCallback((event, node) => {
    setSelectedNodeId(node.id);
  }, [setSelectedNodeId]);

  const onPaneClick = useCallback(() => {
    setSelectedNodeId(null);
  }, [setSelectedNodeId]);

  // Inject visual border highlight overlays based on node selection and execution state
  const nodesWithSelection = nodes.map((node) => {
    const isSelected = node.id === selectedNodeId;
    const nodeState = nodeStates[node.id];
    
    let borderColor = node.style?.borderColor || 'var(--card-border)';
    let boxShadow = node.style?.boxShadow || 'var(--card-shadow)';

    if (isSelected) {
      borderColor = '#0284c7'; // Selected (Sky Blue CCBP branding)
      boxShadow = '0 0 15px 2px rgba(2, 132, 199, 0.3)';
    } else if (nodeState === 'RUNNING') {
      borderColor = '#f59e0b'; // Running (Amber)
      boxShadow = '0 0 12px 2px rgba(245, 158, 11, 0.3)';
    } else if (nodeState === 'SUCCESS') {
      borderColor = '#10b981'; // Success (Emerald)
      boxShadow = '0 0 12px 2px rgba(16, 185, 129, 0.3)';
    } else if (nodeState === 'FAILED') {
      borderColor = '#ef4444'; // Failed (Rose)
      boxShadow = '0 0 12px 2px rgba(239, 68, 68, 0.3)';
    } else if (nodeState === 'RETRYING') {
      borderColor = '#f97316'; // Retrying (Orange)
      boxShadow = '0 0 12px 2px rgba(249, 115, 22, 0.3)';
    }

    return {
      ...node,
      style: {
        ...node.style,
        background: 'var(--card-bg)',
        color: 'var(--foreground)',
        borderColor,
        boxShadow,
      },
    };
  });

  return (
    <div className="flex-1 h-full relative" ref={reactFlowWrapper}>
      <ReactFlow
        nodes={nodesWithSelection}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onDragOver={onDragOver}
        onDrop={onDrop}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        defaultEdgeOptions={{
          animated: true,
          style: { stroke: '#94a3b8', strokeWidth: 2 },
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: '#94a3b8',
          },
        }}
        fitView
      >
        <Background gap={16} size={1} className="text-slate-200 dark:text-slate-800" />
        <Controls className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-100 rounded-xl shadow-md transition-colors" />
        <MiniMap
          style={{ height: 120, background: 'var(--card-bg)', borderRadius: '16px', border: '1px solid var(--card-border)' }}
          nodeColor={(n) => {
            if (n.data?.type?.includes('trigger')) return '#0284c7';
            if (n.data?.type?.includes('action')) return '#a855f7';
            if (n.data?.type?.includes('prompt')) return '#ec4899';
            return '#f59e0b';
          }}
          maskColor="rgba(15, 23, 42, 0.6)"
        />
      </ReactFlow>
    </div>
  );
}
