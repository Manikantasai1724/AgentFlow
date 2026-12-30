import type { Request, RequestHandler } from 'express';
import type { Types } from 'mongoose';
import type { UserDocument } from './models/User';

export type Id = Types.ObjectId | string;
export type AuthenticatedHandler<Body = unknown> = RequestHandler<
  Record<string, string>, unknown, Body, Request['query'], { user: UserDocument }
>;

export interface NodeConfig {
  [key: string]: unknown;
  body?: string;
  channel?: string;
  condition?: string;
  content?: string;
  endpoint?: string;
  headers?: Record<string, string>;
  method?: string;
  payload?: string;
  prompt?: string;
  provider?: string;
  recipient?: string;
  seconds?: string | number;
  spreadsheetId?: string;
  subject?: string;
  targetField?: string;
  text?: string;
  to?: string;
  url?: string;
  values?: string;
  webhookUrl?: string;
}

export interface WorkflowNode {
  id: string;
  type: string;
  position: { x: number; y: number };
  data: { label: string; type: string; config?: NodeConfig };
  style?: Record<string, string | number>;
}

export interface WorkflowEdge {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string | null;
  label?: string;
  animated?: boolean;
  style?: Record<string, string | number>;
}

export interface Snapshot {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  trigger: { type: string; config?: NodeConfig };
}

export interface WorkflowDraft extends Snapshot {
  name: string;
  description: string;
  tags: string[];
}

export interface WorkflowRecord extends WorkflowDraft {
  owner: Types.ObjectId;
  version: number;
  status: 'draft' | 'active' | 'paused' | 'archived';
}

export type ExecutionStatus = 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED' | 'RETRYING' | 'PAUSED' | 'CANCELLED';
export type NodeOutput = Record<string, unknown>;
export type ExecutionMemory = Record<string, NodeOutput>;
export interface ExecutionRecord {
  workflow: Types.ObjectId;
  status: ExecutionStatus;
  snapshot: Snapshot;
  currentNodeId: string | null;
  input: NodeOutput;
  output: ExecutionMemory;
  error: { message: string | null; stack?: string | null; code: string | null };
  duration: number;
  retryCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export type AgentRun = Pick<ExecutionRecord, 'workflow' | 'input' | 'snapshot' | 'retryCount'> & { _id: Types.ObjectId };

export interface AgentEvent {
  executionId: Id;
  workflowId: Id;
  nodeId?: string;
  agent: 'planner' | 'execution' | 'validation' | 'recovery' | 'monitoring';
  level: 'info' | 'warning' | 'error' | 'success';
  message: string;
  metadata?: Record<string, unknown>;
}
