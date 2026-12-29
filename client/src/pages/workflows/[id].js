import { useEffect, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { ReactFlowProvider } from '@xyflow/react';
import { io } from 'socket.io-client';
import ProtectedRoute from '../../components/ProtectedRoute';
import AppShell from '../../components/AppShell';
import NodePalette from '../../components/NodePalette';
import NodeConfigPanel from '../../components/NodeConfigPanel';
import WorkflowCanvas from '../../components/WorkflowCanvas';
import useWorkflowStore from '../../store/workflowStore';
import api from '../../utils/api';
import {
  Save,
  Play,
  Copy,
  Trash2,
  ChevronLeft,
  Loader,
  CheckCircle,
  AlertCircle,
  Terminal,
  Plus,
  Sliders
} from 'lucide-react';
import Link from 'next/link';

export default function WorkflowBuilder() {
  const router = useRouter();
  const { id } = router.query;

  const {
    currentWorkflow,
    fetchWorkflowById,
    saveCurrentWorkflow,
    updateLocalWorkflow,
    duplicateWorkflow,
    deleteWorkflow,
    loading,
    error,
    setNodeState,
    resetNodeStates,
    selectedNodeId,
  } = useWorkflowStore();

  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState(null);

  const [activeExecutionId, setActiveExecutionId] = useState(null);
  const [executionLogs, setExecutionLogs] = useState([]);
  const [logsPanelOpen, setLogsPanelOpen] = useState(false);
  const [isExecuting, setIsExecuting] = useState(false);

  // Mobile drawer states
  const [mobilePaletteOpen, setMobilePaletteOpen] = useState(false);
  const [mobileConfigOpen, setMobileConfigOpen] = useState(false);

  useEffect(() => {
    if (selectedNodeId) {
      setMobileConfigOpen(true);
    }
  }, [selectedNodeId]);

  useEffect(() => {
    if (id) {
      fetchWorkflowById(id);
    }
  }, [id, fetchWorkflowById]);

  useEffect(() => {
    if (!activeExecutionId) return;

    const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:5000';
    const socket = io(socketUrl, {
      transports: ['websocket', 'polling']
    });

    socket.on('connect', () => {
      socket.emit('subscribe:execution', activeExecutionId);
    });

    socket.on('execution_log', (eventLog) => {
      setExecutionLogs((prev) => [...prev, eventLog]);
      if (eventLog.nodeId) {
        if (eventLog.level === 'success') {
          setNodeState(eventLog.nodeId, 'SUCCESS');
        } else if (eventLog.level === 'error') {
          setNodeState(eventLog.nodeId, 'FAILED');
        } else if (eventLog.level === 'warning') {
          setNodeState(eventLog.nodeId, 'RETRYING');
        } else {
          setNodeState(eventLog.nodeId, 'RUNNING');
        }
      }
    });

    socket.on('execution_status', (data) => {
      if (data.status === 'COMPLETED' || data.status === 'FAILED' || data.status === 'CANCELLED') {
        setIsExecuting(false);
      }
    });

    return () => {
      socket.emit('unsubscribe:execution', activeExecutionId);
      socket.disconnect();
    };
  }, [activeExecutionId, setNodeState]);

  useEffect(() => {
    if (!router.isReady || !router.query.run) return;
    const runId = router.query.run;
    
    setActiveExecutionId(runId);
    setLogsPanelOpen(true);
    resetNodeStates();
    
    api.get(`/executions/${runId}/timeline`)
      .then((res) => {
        if (res.data && res.data.success) {
          setExecutionLogs(res.data.logs);
          res.data.logs.forEach((log) => {
            if (log.nodeId) {
              if (log.level === 'success') {
                setNodeState(log.nodeId, 'SUCCESS');
              } else if (log.level === 'error') {
                setNodeState(log.nodeId, 'FAILED');
              } else if (log.level === 'warning') {
                setNodeState(log.nodeId, 'RETRYING');
              } else {
                setNodeState(log.nodeId, 'RUNNING');
              }
            }
          });
        }
      })
      .catch((err) => {
        console.error('Failed to load timeline records:', err.message);
      });
  }, [router.query.run, router.isReady, setNodeState, resetNodeStates]);

  const handleSave = async () => {
    setSaveSuccess(false);
    setSaveError(null);
    const success = await saveCurrentWorkflow();
    if (success) {
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } else {
      setSaveError('Failed to save changes.');
    }
  };

  const handleDuplicate = async () => {
    if (!currentWorkflow) return;
    const newWorkflow = await duplicateWorkflow(currentWorkflow._id);
    if (newWorkflow) {
      router.push(`/workflows/${newWorkflow._id}`);
    }
  };

  const handleDelete = async () => {
    if (!currentWorkflow) return;
    if (confirm('Are you sure you want to delete this workflow? This action cannot be undone.')) {
      const success = await deleteWorkflow(currentWorkflow._id);
      if (success) {
        router.push('/dashboard');
      }
    }
  };

  const handleExecute = async () => {
    if (!currentWorkflow) return;
    setIsExecuting(true);
    resetNodeStates();
    setExecutionLogs([]);
    setLogsPanelOpen(true);
    
    await saveCurrentWorkflow();

    try {
      const response = await api.post(`/workflows/${currentWorkflow._id}/execute`);
      if (response.data && response.data.success) {
        setActiveExecutionId(response.data.execution._id);
      }
    } catch (err) {
      setSaveError(err.response?.data?.message || 'Failed to trigger workflow execution run.');
      setIsExecuting(false);
    }
  };

  if (loading && !currentWorkflow) {
    return (
      <ProtectedRoute>
        <AppShell>
          <div className="flex-1 flex flex-col items-center justify-center min-h-[400px]">
            <div className="w-8 h-8 border-2 border-[#181818] border-t-transparent rounded-full animate-spin"></div>
            <p className="text-[#8C8880] text-xs font-mono mt-4">Loading canvas environment...</p>
          </div>
        </AppShell>
      </ProtectedRoute>
    );
  }

  if (error && !currentWorkflow) {
    return (
      <ProtectedRoute>
        <AppShell>
          <div className="flex-1 flex flex-col items-center justify-center min-h-[400px] text-center max-w-md mx-auto">
            <AlertCircle className="text-rose-500 mb-4" size={36} />
            <h2 className="text-xl font-bold text-[#181818]">Failed to Load Workflow</h2>
            <p className="text-[#8C8880] text-xs mt-1 mb-6">{error}</p>
            <Link
              href="/dashboard"
              className="px-6 py-2.5 bg-[#181818] text-white rounded-full text-xs font-semibold"
            >
              Return to Dashboard
            </Link>
          </div>
        </AppShell>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <AppShell>
        <Head>
          <title>{currentWorkflow ? `${currentWorkflow.name} | Editor` : 'Workflow Editor'}</title>
        </Head>

        {/* Builder Layout Container */}
        <div className="flex-1 flex flex-col -m-4 sm:-m-8 h-[calc(100vh-65px)] overflow-hidden bg-[var(--bg-canvas)]">
          {/* Top Toolbar */}
          <div className="h-14 sm:h-16 border-b border-[var(--color-border-subtle)] bg-[var(--bg-canvas)]/90 backdrop-blur-md px-3 sm:px-6 flex items-center justify-between shrink-0 z-10 gap-2">
            <div className="flex items-center gap-2 sm:gap-4 min-w-0">
              <Link
                href="/dashboard"
                className="p-1.5 sm:p-2 rounded-full border border-[var(--color-border-subtle)] bg-[var(--color-surface)] text-[var(--color-text-primary)] hover:bg-[var(--color-card-soft)] transition-colors shrink-0"
              >
                <ChevronLeft size={16} />
              </Link>
              
              <div className="min-w-0">
                <input
                  type="text"
                  value={currentWorkflow?.name || ''}
                  onChange={(e) => updateLocalWorkflow({ name: e.target.value })}
                  placeholder="Untitled Workflow"
                  className="bg-transparent border-b border-transparent hover:border-[var(--color-border-subtle)] focus:border-[var(--color-text-primary)] font-bold text-sm sm:text-base text-[var(--color-text-primary)] focus:outline-none px-1 py-0.5 truncate w-28 sm:w-48 md:w-64 transition-colors"
                />
                <div className="flex items-center gap-1.5 sm:gap-2 mt-0.5 px-1 select-none">
                  <span className="text-[9px] text-[var(--color-text-secondary)] font-mono font-bold uppercase">
                    v{currentWorkflow?.version || 1}
                  </span>
                  <span className="w-1 h-1 rounded-full bg-[var(--color-border-subtle)]"></span>
                  <span className="text-[9px] font-mono uppercase font-bold text-[var(--color-text-secondary)] truncate">
                    {currentWorkflow?.status || 'draft'}
                  </span>
                </div>
              </div>
            </div>

            {/* Toolbar Actions */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {saveSuccess && (
                <span className="hidden md:flex items-center gap-1 text-[11px] text-emerald-700 dark:text-emerald-300 font-mono font-bold bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 px-3 py-1 rounded-full select-none">
                  <CheckCircle size={12} /> Saved
                </span>
              )}

              <button
                onClick={handleSave}
                disabled={isExecuting}
                className="h-9 sm:h-10 px-2.5 sm:px-4 rounded-full text-xs font-semibold border border-[var(--color-border-subtle)] bg-[var(--color-surface)] text-[var(--color-text-primary)] hover:bg-[var(--color-card-soft)] disabled:opacity-50 flex items-center gap-1.5 transition-all cursor-pointer"
                title="Save Workflow"
              >
                <Save size={14} />
                <span className="hidden md:inline">Save</span>
              </button>

              <button
                onClick={handleDuplicate}
                disabled={isExecuting}
                className="h-9 sm:h-10 px-2.5 sm:px-4 rounded-full text-xs font-semibold border border-[var(--color-border-subtle)] bg-[var(--color-surface)] text-[var(--color-text-primary)] hover:bg-[var(--color-card-soft)] disabled:opacity-50 flex items-center gap-1.5 transition-all cursor-pointer"
                title="Clone Workflow"
              >
                <Copy size={14} />
                <span className="hidden lg:inline">Clone</span>
              </button>

              <button
                onClick={handleDelete}
                disabled={isExecuting}
                className="h-9 sm:h-10 px-2.5 sm:px-4 rounded-full text-xs font-semibold border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:bg-rose-950/40 dark:border-rose-800 dark:text-rose-300 disabled:opacity-50 flex items-center gap-1.5 transition-all cursor-pointer"
                title="Delete Workflow"
              >
                <Trash2 size={14} />
                <span className="hidden lg:inline">Delete</span>
              </button>

              <button
                onClick={handleExecute}
                disabled={isExecuting}
                className="h-9 sm:h-10 px-3.5 sm:px-5 rounded-full text-xs font-semibold bg-[var(--color-text-primary)] hover:opacity-90 disabled:opacity-60 text-[var(--color-canvas)] flex items-center gap-1.5 sm:gap-2 transition-all shadow-xs cursor-pointer"
              >
                {isExecuting ? (
                  <>
                    <Loader className="animate-spin" size={13} />
                    <span className="hidden sm:inline">Running...</span>
                  </>
                ) : (
                  <>
                    <Play size={13} className="fill-current" />
                    <span>Run</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Builder Canvas Area */}
          <div className="flex-1 flex overflow-hidden relative">
            <ReactFlowProvider>
              {/* Desktop Palette (>= lg) */}
              <div className="hidden lg:block shrink-0 h-full">
                <NodePalette />
              </div>

              {/* Main Visual Canvas */}
              <WorkflowCanvas />

              {/* Desktop Config Panel (>= lg) */}
              <div className="hidden lg:block shrink-0 h-full">
                <NodeConfigPanel />
              </div>

              {/* Mobile / Tablet Floating Action Pills (< lg) */}
              <div className="lg:hidden absolute bottom-4 left-4 z-30 flex items-center gap-2">
                <button
                  onClick={() => setMobilePaletteOpen(true)}
                  className="h-10 px-4 rounded-full bg-[var(--color-text-primary)] text-[var(--color-canvas)] text-xs font-semibold flex items-center gap-1.5 shadow-xl shadow-black/25 cursor-pointer"
                >
                  <Plus size={15} />
                  <span>Add Node</span>
                </button>
                {selectedNodeId && (
                  <button
                    onClick={() => setMobileConfigOpen(true)}
                    className="h-10 px-4 rounded-full border border-[var(--color-border-subtle)] bg-[var(--card-bg)] text-[var(--color-text-primary)] backdrop-blur-md text-xs font-semibold flex items-center gap-1.5 shadow-xl cursor-pointer"
                  >
                    <Sliders size={14} />
                    <span>Config Node</span>
                  </button>
                )}
              </div>

              {/* Mobile Palette Drawer (< lg) */}
              {mobilePaletteOpen && (
                <div className="lg:hidden fixed inset-0 z-50 flex">
                  <div className="fixed inset-0 bg-black/50 backdrop-blur-xs" onClick={() => setMobilePaletteOpen(false)}></div>
                  <div className="relative z-10 w-72 max-w-[85vw] h-full shadow-2xl animate-fade-in">
                    <NodePalette onClose={() => setMobilePaletteOpen(false)} />
                  </div>
                </div>
              )}

              {/* Mobile Config Drawer (< lg) */}
              {mobileConfigOpen && selectedNodeId && (
                <div className="lg:hidden fixed inset-0 z-50 flex justify-end">
                  <div className="fixed inset-0 bg-black/50 backdrop-blur-xs" onClick={() => setMobileConfigOpen(false)}></div>
                  <div className="relative z-10 w-80 max-w-[90vw] h-full shadow-2xl animate-fade-in">
                    <NodeConfigPanel onClose={() => setMobileConfigOpen(false)} />
                  </div>
                </div>
              )}
            </ReactFlowProvider>
          </div>

          {/* Execution Logs Console */}
          {logsPanelOpen && (
            <div className="h-48 border-t border-[var(--color-border-subtle)] bg-[var(--bg-canvas)] flex flex-col shrink-0 z-20 shadow-lg">
              <div className="px-4 py-2 border-b border-[var(--color-border-subtle)] bg-[var(--color-surface)] flex items-center justify-between select-none">
                <div className="flex items-center gap-2">
                  <Terminal size={14} className="text-[var(--color-text-primary)]" />
                  <span className="text-[10px] font-mono font-bold text-[var(--color-text-primary)] uppercase tracking-widest">Execution Logs Console</span>
                </div>
                <button
                  onClick={() => setLogsPanelOpen(false)}
                  className="text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] text-xs font-bold cursor-pointer"
                >
                  Close Console
                </button>
              </div>
              
              <div className="flex-1 overflow-y-auto p-4 space-y-1.5 font-mono text-[10px] bg-[var(--bg-canvas)] text-[var(--color-text-primary)]">
                {executionLogs.length === 0 ? (
                  <p className="text-[var(--color-text-secondary)] italic">No execution events registered yet...</p>
                ) : (
                  executionLogs.map((log, idx) => (
                    <p key={log._id || idx} className="leading-relaxed">
                      <span className="text-[var(--color-text-secondary)]">[{new Date(log.createdAt).toLocaleTimeString()}]</span>{' '}
                      <span className="font-bold text-[var(--color-text-primary)]">
                        [{log.agent?.toUpperCase()}]
                      </span>{' '}
                      <span className="text-[var(--color-text-primary)]">{log.message}</span>
                    </p>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}
