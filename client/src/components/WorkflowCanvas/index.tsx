import React, { useRef, useCallback, DragEvent, MouseEvent } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useReactFlow,
  MarkerType,
  Node,
  Edge
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import useWorkflowStore from '../../store/workflowStore';
import useThemeStore from '../../store/themeStore';
import { WorkflowNode } from '../../types';

let id = 0;
const getId = () => `node_${Date.now()}_${id++}`;

export default function WorkflowCanvas() {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const { screenToFlowPosition } = useReactFlow();
  const { theme } = useThemeStore();
  const isDark = theme === 'dark';
  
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

  const onDragOver = useCallback((event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: DragEvent<HTMLDivElement>) => {
      event.preventDefault();

      const type = event.dataTransfer.getData('application/reactflow');
      const label = event.dataTransfer.getData('application/reactflow-label');

      if (!type) {
        return;
      }

      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      const newNode: WorkflowNode = {
        id: getId(),
        type: 'default',
        position,
        data: {
          label: label,
          type: type,
          config: {},
        },
        style: {
          background: isDark ? '#14171D' : '#ffffff',
          color: isDark ? '#FAF9F5' : '#181818',
          border: isDark ? '1px solid rgba(255, 255, 255, 0.12)' : '1px solid #D9D7D0',
          borderRadius: '20px',
          padding: '14px 18px',
          fontSize: '12px',
          fontWeight: '700',
          fontFamily: 'Inter, sans-serif',
          width: 200,
          boxShadow: isDark ? '0 10px 25px -5px rgba(0, 0, 0, 0.5)' : '0 10px 25px -5px rgba(24, 24, 24, 0.08)',
        },
      };

      addNode(newNode);
    },
    [screenToFlowPosition, addNode, isDark]
  );

  const onNodeClick = useCallback((_event: MouseEvent, node: Node) => {
    setSelectedNodeId(node.id);
  }, [setSelectedNodeId]);

  const onPaneClick = useCallback(() => {
    setSelectedNodeId(null);
  }, [setSelectedNodeId]);

  const nodesWithSelection = nodes.map((node) => {
    const isSelected = node.id === selectedNodeId;
    const nodeState = nodeStates[node.id];
    
    let borderColor = isDark ? 'rgba(255, 255, 255, 0.15)' : '#D9D7D0';
    let borderWidth = '1px';
    let boxShadow = isDark ? '0 10px 25px -5px rgba(0, 0, 0, 0.5)' : '0 10px 25px -5px rgba(24, 24, 24, 0.08)';

    if (isSelected) {
      borderColor = isDark ? '#FAF9F5' : '#181818';
      borderWidth = '2px';
      boxShadow = isDark ? '0 12px 30px -4px rgba(255, 255, 255, 0.2)' : '0 12px 30px -4px rgba(24, 24, 24, 0.2)';
    } else if (nodeState === 'RUNNING') {
      borderColor = '#38bdf8';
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
      type: 'default',
      style: {
        ...node.style,
        background: isDark ? '#14171D' : '#ffffff',
        color: isDark ? '#FAF9F5' : '#181818',
        borderColor,
        borderWidth,
        borderRadius: '20px',
        boxShadow,
      },
    };
  });

  return (
    <div className="flex-1 h-full relative bg-[var(--bg-canvas)]" ref={reactFlowWrapper}>
      <ReactFlow
        nodes={nodesWithSelection as Node[]}
        edges={edges as Edge[]}
        onNodesChange={onNodesChange as any}
        onEdgesChange={onEdgesChange as any}
        onConnect={onConnect}
        onDragOver={onDragOver}
        onDrop={onDrop}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        defaultEdgeOptions={{
          animated: true,
          style: { stroke: isDark ? '#FAF9F5' : '#181818', strokeWidth: 2 },
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: isDark ? '#FAF9F5' : '#181818',
          },
        }}
        fitView
      >
        <Background gap={20} size={1} color={isDark ? 'rgba(255, 255, 255, 0.1)' : '#D9D7D0'} />
        <Controls className="bg-[var(--card-bg)] border border-[var(--color-border-subtle)] text-[var(--color-text-primary)] rounded-2xl shadow-md p-1" />
        <MiniMap
          className="hidden md:block"
          style={{ height: 110, width: 160, background: isDark ? '#14171D' : '#FAF9F5', borderRadius: '20px', border: isDark ? '1px solid rgba(255, 255, 255, 0.12)' : '1px solid #D9D7D0' }}
          nodeColor={() => (isDark ? '#FAF9F5' : '#181818')}
          maskColor={isDark ? 'rgba(9, 11, 14, 0.7)' : 'rgba(250, 249, 245, 0.7)'}
        />
      </ReactFlow>
    </div>
  );
}
