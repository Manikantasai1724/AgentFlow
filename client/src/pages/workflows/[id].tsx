import type { ExecutionLog, Timeline, NodeStatus } from '@/types';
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
import useAuthStore from '../../store/authStore';
import api, { apiErrorMessage } from '../../utils/api';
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
  const id = typeof router.query.id === 'string' ? router.query.id : undefined;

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
  const [saveError, setSaveError] = useState<string | null>(null);

  const user = useAuthStore(state => state.user);
  const activeExecutionId = typeof router.query.run === 'string' ? router.query.run : null;
  const [runStatus, setRunStatus] = useState('');
  const [executionLogs, setExecutionLogs] = useState<ExecutionLog[]>([]);
  const [closedRun, setClosedRun] = useState<string | null>(null);
  const logsPanelOpen = activeExecutionId && closedRun !== activeExecutionId;
  const [isExecuting, setIsExecuting] = useState(false);

  // Mobile drawer states
  const [mobilePaletteOpen, setMobilePaletteOpen] = useState(false);
  const [hiddenNode, setHiddenNode] = useState<string | null>(null);
  const mobileConfigOpen = selectedNodeId !== hiddenNode;

  useEffect(() => {
    if (user && id) fetchWorkflowById(id);
  }, [id, user, fetchWorkflowById]);

  useEffect(() => {
    if (!activeExecutionId || !user || !id) return;
    let stopped = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let version = 0;
    const socket = io(process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:5000', {
      withCredentials: true,
    });
    const refresh = async () => {
      const request = ++version;
      clearTimeout(timer);
      try {
        const { data } = await api.get<Timeline>('/executions/' + encodeURIComponent(activeExecutionId) + '/timeline');
        if (stopped || request !== version) return;
        if (data.workflowId !== id) throw new Error('Wrong workflow');
        setExecutionLogs(data.logs);
        setRunStatus(data.status);
        resetNodeStates();
        const colors: Partial<Record<ExecutionLog['level'], NodeStatus>> = { success: 'SUCCESS', error: 'FAILED', warning: 'RETRYING' };
        for (const log of data.logs) {
          if (log.nodeId) setNodeState(log.nodeId, colors[log.level] || 'RUNNING');
        }
        const running = ['PENDING', 'RUNNING', 'RETRYING'].includes(data.status);
        setIsExecuting(running);
        if (running || data.status === 'PAUSED') timer = setTimeout(refresh, 4000);
      } catch (err) {
        if (stopped || request !== version) return;
        setSaveError(apiErrorMessage(err, 'Could not load execution timeline.'));
        setIsExecuting(false);
      }
    };
    const schedule = () => {
      clearTimeout(timer);
      timer = setTimeout(refresh, 200);
    };
    socket.on('connect', () => socket.emit('subscribe:execution', activeExecutionId, schedule));
    socket.on('execution_log', schedule);
    socket.on('execution_status', schedule);
    refresh();
    return () => { stopped = true; clearTimeout(timer); socket.disconnect(); };
  }, [activeExecutionId, id, user, resetNodeStates, setNodeState]);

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
    if (!currentWorkflow || !id) return;
    setIsExecuting(true);
    resetNodeStates();
    setExecutionLogs([]);
    setClosedRun(null);
    setRunStatus('');
    setSaveError(null);
    if (!await saveCurrentWorkflow()) {
      setSaveError('Save failed. The workflow was not run.');
      setIsExecuting(false);
      return;
    }

    try {
      const response = await api.post<{ success: boolean; execution: { _id: string } }>(`/workflows/${currentWorkflow._id}/execute`);
      if (response.data && response.data.success) {
        await router.replace({ pathname: router.pathname, query: { id, run: response.data.execution._id } }, undefined, { shallow: true });
      }
    } catch (err) {
      setSaveError(apiErrorMessage(err, 'Failed to trigger workflow execution run.'));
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
          {saveError && <p role="alert" className="px-4 py-2 text-sm text-rose-500">{saveError}</p>}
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
              {activeExecutionId && !logsPanelOpen && <button onClick={() => setClosedRun(null)} className="text-xs underline">Logs</button>}
              {saveSuccess && (
                <span className="hidden md:flex items-center gap-1 text-[11px] text-emerald-700 dark:text-emerald-300 font-mono font-bold bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 px-3 py-1 rounded-full select-none">
                  <CheckCircle size={12} /> Saved
                </span>
              )}

              <button
                onClick={handleSave}
                disabled={isExecuting || loading || !currentWorkflow}
                className="h-9 sm:h-10 px-2.5 sm:px-4 rounded-full text-xs font-semibold border border-[var(--color-border-subtle)] bg-[var(--color-surface)] text-[var(--color-text-primary)] hover:bg-[var(--color-card-soft)] disabled:opacity-50 flex items-center gap-1.5 transition-all cursor-pointer"
                title="Save Workflow"
              >
                <Save size={14} />
                <span className="hidden md:inline">Save</span>
              </button>

              <button
                onClick={handleDuplicate}
                disabled={isExecuting || loading || !currentWorkflow}
                className="h-9 sm:h-10 px-2.5 sm:px-4 rounded-full text-xs font-semibold border border-[var(--color-border-subtle)] bg-[var(--color-surface)] text-[var(--color-text-primary)] hover:bg-[var(--color-card-soft)] disabled:opacity-50 flex items-center gap-1.5 transition-all cursor-pointer"
                title="Clone Workflow"
              >
                <Copy size={14} />
                <span className="hidden lg:inline">Clone</span>
              </button>

              <button
                onClick={handleDelete}
                disabled={isExecuting || loading || !currentWorkflow}
                className="h-9 sm:h-10 px-2.5 sm:px-4 rounded-full text-xs font-semibold border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:bg-rose-950/40 dark:border-rose-800 dark:text-rose-300 disabled:opacity-50 flex items-center gap-1.5 transition-all cursor-pointer"
                title="Delete Workflow"
              >
                <Trash2 size={14} />
                <span className="hidden lg:inline">Delete</span>
              </button>

              <button
                onClick={handleExecute}
                disabled={isExecuting || loading || !currentWorkflow}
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
                    onClick={() => setHiddenNode(null)}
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
                  <div className="fixed inset-0 bg-black/50 backdrop-blur-xs" onClick={() => setHiddenNode(selectedNodeId)}></div>
                  <div className="relative z-10 w-80 max-w-[90vw] h-full shadow-2xl animate-fade-in">
                    <NodeConfigPanel onClose={() => setHiddenNode(selectedNodeId)} />
                  </div>
                </div>
              )}
            </ReactFlowProvider>
          </div>

          {/* Execution logs ? {runStatus} */}
          {logsPanelOpen && (
            <div className="h-48 border-t border-[var(--color-border-subtle)] bg-[var(--bg-canvas)] flex flex-col shrink-0 z-20 shadow-lg">
              <div className="px-4 py-2 border-b border-[var(--color-border-subtle)] bg-[var(--color-surface)] flex items-center justify-between select-none">
                <div className="flex items-center gap-2">
                  <Terminal size={14} className="text-[var(--color-text-primary)]" />
                  <span className="text-[10px] font-mono font-bold text-[var(--color-text-primary)] uppercase tracking-widest">Execution Logs Console</span>
                </div>
                <button
                  onClick={() => setClosedRun(activeExecutionId)}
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
