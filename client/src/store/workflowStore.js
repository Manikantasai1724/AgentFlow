import { create } from 'zustand';
import api from '../utils/api';
import { applyNodeChanges, applyEdgeChanges, addEdge } from '@xyflow/react';

const useWorkflowStore = create((set, get) => ({
  workflows: [],
  currentWorkflow: null,
  selectedNodeId: null,
  nodeStates: {}, // records running status of nodes during execution
  loading: false,
  error: null,

  setError: (error) => set({ error }),
  clearError: () => set({ error: null }),
  setSelectedNodeId: (selectedNodeId) => set({ selectedNodeId }),
  setNodeState: (nodeId, status) =>
    set((state) => ({ nodeStates: { ...state.nodeStates, [nodeId]: status } })),
  resetNodeStates: () => set({ nodeStates: {} }),

  // Fetch all workflows owned by user
  fetchWorkflows: async () => {
    set({ loading: true, error: null });
    try {
      const response = await api.get('/workflows');
      set({ workflows: response.data.workflows, loading: false });
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to fetch workflows';
      set({ error: message, loading: false });
    }
  },

  // Fetch single workflow details
  fetchWorkflowById: async (id) => {
    set({ loading: true, error: null, currentWorkflow: null, selectedNodeId: null });
    try {
      const response = await api.get(`/workflows/${id}`);
      set({ currentWorkflow: response.data.workflow, loading: false });
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to fetch workflow details';
      set({ error: message, loading: false });
    }
  },

  // Create new workflow manually
  createWorkflow: async (name, description = '') => {
    set({ loading: true, error: null });
    try {
      const response = await api.post('/workflows', { name, description });
      const { workflow } = response.data;
      set((state) => ({
        workflows: [workflow, ...state.workflows],
        loading: false,
      }));
      return workflow;
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to create workflow';
      set({ error: message, loading: false });
      return null;
    }
  },

  // Save current workflow state to database
  saveCurrentWorkflow: async () => {
    const { currentWorkflow } = get();
    if (!currentWorkflow) return false;

    set({ loading: true, error: null });
    try {
      const response = await api.put(`/workflows/${currentWorkflow._id}`, {
        name: currentWorkflow.name,
        description: currentWorkflow.description,
        status: currentWorkflow.status,
        trigger: currentWorkflow.trigger,
        nodes: currentWorkflow.nodes,
        edges: currentWorkflow.edges,
        tags: currentWorkflow.tags,
      });
      set({ currentWorkflow: response.data.workflow, loading: false });
      return true;
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to save workflow';
      set({ error: message, loading: false });
      return false;
    }
  },

  // Update current workflow fields locally before saving
  updateLocalWorkflow: (updates) => {
    set((state) => ({
      currentWorkflow: state.currentWorkflow
        ? { ...state.currentWorkflow, ...updates }
        : null,
    }));
  },

  // Duplicate a workflow
  duplicateWorkflow: async (id) => {
    set({ loading: true, error: null });
    try {
      const response = await api.post(`/workflows/${id}/duplicate`);
      const { workflow } = response.data;
      set((state) => ({
        workflows: [workflow, ...state.workflows],
        loading: false,
      }));
      return workflow;
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to duplicate workflow';
      set({ error: message, loading: false });
      return null;
    }
  },

  // Delete a workflow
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
      const message = err.response?.data?.message || 'Failed to delete workflow';
      set({ error: message, loading: false });
      return false;
    }
  },

  // React Flow Handlers (Local manipulation of nodes/edges)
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

    // Default edges to animated to show live flow state
    const animatedConnection = { ...connection, animated: true };

    set({
      currentWorkflow: {
        ...currentWorkflow,
        edges: addEdge(animatedConnection, currentWorkflow.edges),
      },
    });
  },

  // Add a new node to the canvas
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

  // Update configuration parameters for a specific node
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
