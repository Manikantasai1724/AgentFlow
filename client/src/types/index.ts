export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'operator';
  createdAt?: string;
}

export interface WorkflowNodeData extends Record<string, unknown> {
  label: string;
  type: string;
  config?: Record<string, any>;
}

export interface WorkflowNode {
  id: string;
  type?: string;
  position: { x: number; y: number };
  data: WorkflowNodeData;
  style?: Record<string, any>;
}

export interface WorkflowEdge {
  id: string;
  source: string;
  target: string;
  animated?: boolean;
  style?: Record<string, any>;
  markerEnd?: Record<string, any>;
}

export interface Workflow {
  _id: string;
  name: string;
  description?: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  prompt?: string;
  status?: 'draft' | 'active' | 'paused' | 'archived';
  createdAt?: string;
  updatedAt?: string;
}

export interface ExecutionLog {
  timestamp: string;
  nodeId?: string;
  agent?: string;
  status: 'PENDING' | 'RUNNING' | 'SUCCESS' | 'FAILED';
  message: string;
}

export interface Execution {
  _id: string;
  workflowId: string;
  workflowName?: string;
  status: 'RUNNING' | 'SUCCESS' | 'FAILED';
  logs: ExecutionLog[];
  startedAt: string;
  completedAt?: string;
  durationMs?: number;
}

export interface Integration {
  id: string;
  name: string;
  type: string;
  connected: boolean;
  updatedAt: string;
}

export interface NotificationItem {
  _id: string;
  title: string;
  message: string;
  type: 'info' | 'failure' | 'warning' | 'success';
  read: boolean;
  createdAt: string;
}

export type ThemeMode = 'light' | 'dark';
