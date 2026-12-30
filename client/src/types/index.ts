import type { Edge, Node } from '@xyflow/react';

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
  config?: Record<string, string | number>;
}

export type WorkflowNode = Node<WorkflowNodeData>;
export type WorkflowEdge = Edge;
export type NodeStatus = 'PENDING' | 'RUNNING' | 'RETRYING' | 'SUCCESS' | 'FAILED';

export interface Workflow {
  _id: string;
  name: string;
  description?: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  trigger?: { type: string; config?: Record<string, unknown> };
  tags?: string[];
  version: number;
  status: 'draft' | 'active' | 'paused' | 'archived';
  createdAt?: string;
  updatedAt?: string;
}

export type WorkflowDraft = Omit<Workflow, '_id' | 'version' | 'status'>;
export interface WorkflowResponse {
  success: boolean;
  workflow: Workflow;
}

export interface ExecutionLog {
  _id: string;
  createdAt: string;
  nodeId?: string | null;
  agent: 'planner' | 'execution' | 'validation' | 'recovery' | 'monitoring';
  level: 'info' | 'success' | 'warning' | 'error';
  message: string;
}

export type ExecutionStatus = 'PENDING' | 'RUNNING' | 'RETRYING' | 'COMPLETED' | 'FAILED' | 'PAUSED' | 'CANCELLED';

export interface Execution {
  _id: string;
  workflow: Pick<Workflow, '_id' | 'name'>;
  status: ExecutionStatus;
  createdAt: string;
  duration: number;
  retryCount: number;
}

export interface Timeline {
  workflowId: string;
  status: ExecutionStatus;
  logs: ExecutionLog[];
}

export interface DashboardMetrics {
  totalWorkflows: number;
  activeWorkflows: number;
  totalExecutions: number;
  activeRuns: string;
  successRate: string | null;
  recentWorkflowActivity: ExecutionLog[];
}

export interface DashboardData {
  workflows: (Pick<Workflow, '_id' | 'name' | 'status' | 'description'> & {
    successRate: string | null;
    lastRun: string | null;
  })[];
  metrics: DashboardMetrics;
}

export interface SettingsData {
  name: string;
  notifications: Record<'success' | 'failure' | 'warning', boolean>;
  providers: Record<'openrouter' | 'gemini' | 'encryptionKey', 'Configured' | 'Missing'>;
}

export type Provider = 'gmail' | 'sheets' | 'slack' | 'discord';
export interface Integration {
  provider: Provider;
  connected: boolean;
  email: string | null;
  connectedAt: string | null;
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
