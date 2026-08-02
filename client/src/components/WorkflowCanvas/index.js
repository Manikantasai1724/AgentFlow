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

      if (typeof type === 'undefined' || !type) {
        return;
      }

      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      const newNode = {
        id: getId(),
        type: 'default',
        position,
        data: {
          label: label,
          type: type,
          config: {},
        },
        style: {
          background: '#ffffff',
          color: '#181818',
          border: '1px solid #D9D7D0',
          borderRadius: '20px',
          padding: '14px 18px',
          fontSize: '12px',
          fontWeight: '700',
          fontFamily: 'Inter, sans-serif',
          width: 200,
          boxShadow: '0 10px 25px -5px rgba(24, 24, 24, 0.08)',
        },
      };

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

  const nodesWithSelection = nodes.map((node) => {
    const isSelected = node.id === selectedNodeId;
    const nodeState = nodeStates[node.id];
    
    let borderColor = node.style?.borderColor || '#D9D7D0';
    let borderWidth = '1px';
    let boxShadow = '0 10px 25px -5px rgba(24, 24, 24, 0.08)';

    if (isSelected) {
      borderColor = '#181818';
      borderWidth = '2px';
      boxShadow = '0 12px 30px -4px rgba(24, 24, 24, 0.2)';
    } else if (nodeState === 'RUNNING') {
      borderColor = '#181818';
      borderWidth = '2px';
    } else if (nodeState === 'SUCCESS') {
      borderColor = '#10b981';
      borderWidth = '2px';
    } else if (nodeState === 'FAILED') {
      borderColor = '#f43f5e';
      borderWidth = '2px';
    }

    return {
      ...node,
      style: {
        ...node.style,
        background: '#ffffff',
        color: '#181818',
        borderColor,
        borderWidth,
        borderRadius: '20px',
        boxShadow,
      },
    };
  });

  return (
    <div className="flex-1 h-full relative bg-[#FAF9F5]" ref={reactFlowWrapper}>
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
          style: { stroke: '#181818', strokeWidth: 2 },
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: '#181818',
          },
        }}
        fitView
      >
        <Background gap={20} size={1} color="#D9D7D0" />
        <Controls className="bg-white border border-[#D9D7D0] text-[#181818] rounded-2xl shadow-md p-1" />
        <MiniMap
          style={{ height: 120, background: '#FAF9F5', borderRadius: '20px', border: '1px solid #D9D7D0' }}
          nodeColor={() => '#181818'}
          maskColor="rgba(250, 249, 245, 0.7)"
        />
      </ReactFlow>
    </div>
  );
}
