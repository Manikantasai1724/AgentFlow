import { create } from 'zustand';
import api, { apiErrorMessage } from '../utils/api';
import { applyNodeChanges, applyEdgeChanges, addEdge, NodeChange, EdgeChange, Connection } from '@xyflow/react';
import { Workflow, WorkflowNode, WorkflowEdge, WorkflowResponse, NodeStatus } from '@/types';

interface WorkflowState {
  workflows: Workflow[];
  currentWorkflow: Workflow | null;
  selectedNodeId: string | null;
  nodeStates: Record<string, NodeStatus>;
  loading: boolean;
  error: string | null;

  setError: (error: string | null) => void;
  clearError: () => void;
  setSelectedNodeId: (id: string | null) => void;
  setNodeState: (nodeId: string, status: NodeStatus) => void;
  resetNodeStates: () => void;
  fetchWorkflows: () => Promise<void>;
  fetchWorkflowById: (id: string) => Promise<void>;
  createWorkflow: (name: string, description?: string) => Promise<Workflow | null>;
  saveCurrentWorkflow: () => Promise<boolean>;
  updateLocalWorkflow: (updates: Partial<Workflow>) => void;
  duplicateWorkflow: (id: string) => Promise<Workflow | null>;
  deleteWorkflow: (id: string) => Promise<boolean>;
  setNodes: (nodes: WorkflowNode[]) => void;
  setEdges: (edges: WorkflowEdge[]) => void;
  onNodesChange: (changes: NodeChange<WorkflowNode>[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;
  onConnect: (connection: Connection) => void;
  addNode: (node: WorkflowNode) => void;
  updateNodeConfig: (nodeId: string, configUpdates: Record<string, string | number>) => void;
}

const useWorkflowStore = create<WorkflowState>((set, get) => ({
  workflows: [],
  currentWorkflow: null,
  selectedNodeId: null,
  nodeStates: {},
  loading: false,
  error: null,

  setError: (error) => set({ error }),
  clearError: () => set({ error: null }),
  setSelectedNodeId: (selectedNodeId) => set({ selectedNodeId }),
  setNodeState: (nodeId, status) =>
    set((state) => ({ nodeStates: { ...state.nodeStates, [nodeId]: status } })),
  resetNodeStates: () => set({ nodeStates: {} }),

  fetchWorkflows: async () => {
    set({ loading: true, error: null });
    try {
      const response = await api.get<{ workflows: Workflow[] }>('/workflows');
      set({ workflows: response.data.workflows, loading: false });
    } catch (err) {
      const message = apiErrorMessage(err, 'Failed to fetch workflows');
      set({ error: message, loading: false });
    }
  },

  fetchWorkflowById: async (id) => {
    set({ loading: true, error: null, currentWorkflow: null, selectedNodeId: null });
    try {
      const response = await api.get<WorkflowResponse>(`/workflows/${id}`);
      set({ currentWorkflow: response.data.workflow, loading: false });
    } catch (err) {
      const message = apiErrorMessage(err, 'Failed to fetch workflow details');
      set({ error: message, loading: false });
    }
  },

  createWorkflow: async (name, description = '') => {
    set({ loading: true, error: null });
    try {
      const response = await api.post<WorkflowResponse>('/workflows', { name, description });
      const { workflow } = response.data;
      set((state) => ({
        workflows: [workflow, ...state.workflows],
        loading: false,
      }));
      return workflow;
    } catch (err) {
      const message = apiErrorMessage(err, 'Failed to create workflow');
      set({ error: message, loading: false });
      return null;
    }
  },

  saveCurrentWorkflow: async () => {
    const { currentWorkflow } = get();
    if (!currentWorkflow) return false;

    set({ loading: true, error: null });
    try {
      const response = await api.put<WorkflowResponse>(`/workflows/${currentWorkflow._id}`, {
        name: currentWorkflow.name,
        description: currentWorkflow.description,
        status: currentWorkflow.status,
        nodes: currentWorkflow.nodes,
        edges: currentWorkflow.edges,
      });
      set({ currentWorkflow: response.data.workflow, loading: false });
      return true;
    } catch (err) {
      const message = apiErrorMessage(err, 'Failed to save workflow');
      set({ error: message, loading: false });
      return false;
    }
  },

  updateLocalWorkflow: (updates) => {
    set((state) => ({
      currentWorkflow: state.currentWorkflow
        ? { ...state.currentWorkflow, ...updates }
        : null,
    }));
  },

  duplicateWorkflow: async (id) => {
    set({ loading: true, error: null });
    try {
      const response = await api.post<WorkflowResponse>(`/workflows/${id}/duplicate`);
      const { workflow } = response.data;
      set((state) => ({
        workflows: [workflow, ...state.workflows],
        loading: false,
      }));
      return workflow;
    } catch (err) {
      const message = apiErrorMessage(err, 'Failed to duplicate workflow');
      set({ error: message, loading: false });
      return null;
    }
  },

  deleteWorkflow: async (id) => {
    set({ loading: true, error: null });
    try {
      await api.delete(`/workflows/${id}`);
      set((state) => ({
        workflows: state.workflows.filter((w) => w._id !== id),
        currentWorkflow: state.currentWorkflow?._id === id ? null : state.currentWorkflow,
        selectedNodeId: state.currentWorkflow?._id === id ? null : state.selectedNodeId,
        loading: false,
      }));
      return true;
    } catch (err) {
      const message = apiErrorMessage(err, 'Failed to delete workflow');
      set({ error: message, loading: false });
      return false;
    }
  },

  setNodes: (nodes) => {
    set((state) => ({
      currentWorkflow: state.currentWorkflow ? { ...state.currentWorkflow, nodes } : null,
    }));
  },

  setEdges: (edges) => {
    set((state) => ({
      currentWorkflow: state.currentWorkflow ? { ...state.currentWorkflow, edges } : null,
    }));
  },

  onNodesChange: (changes) => {
    const { currentWorkflow } = get();
    if (!currentWorkflow) return;
    
    set({
      currentWorkflow: {
        ...currentWorkflow,
        nodes: applyNodeChanges(changes, currentWorkflow.nodes),
      },
    });
  },

  onEdgesChange: (changes) => {
    const { currentWorkflow } = get();
    if (!currentWorkflow) return;

    set({
      currentWorkflow: {
        ...currentWorkflow,
        edges: applyEdgeChanges(changes, currentWorkflow.edges),
      },
    });
  },

  onConnect: (connection) => {
    const { currentWorkflow } = get();
    if (!currentWorkflow) return;

    const animatedConnection = { ...connection, animated: true };

    set({
      currentWorkflow: {
        ...currentWorkflow,
        edges: addEdge(animatedConnection, currentWorkflow.edges),
      },
    });
  },

  addNode: (node) => {
    const { currentWorkflow } = get();
    if (!currentWorkflow) return;

    set({
      currentWorkflow: {
        ...currentWorkflow,
        nodes: [...currentWorkflow.nodes, node],
      },
    });
  },

  updateNodeConfig: (nodeId, configUpdates) => {
    const { currentWorkflow } = get();
    if (!currentWorkflow) return;

    const updatedNodes = currentWorkflow.nodes.map((node) => {
      if (node.id === nodeId) {
        return {
          ...node,
          data: {
            ...node.data,
            config: {
              ...(node.data.config || {}),
              ...configUpdates,
            },
          },
        };
      }
      return node;
    });

    set({
      currentWorkflow: {
        ...currentWorkflow,
        nodes: updatedNodes,
      },
    });
  },
}));

export default useWorkflowStore;
