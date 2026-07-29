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
  Terminal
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
    nodeStates
  } = useWorkflowStore();

  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState(null);

  // Active execution states
  const [activeExecutionId, setActiveExecutionId] = useState(null);
  const [executionLogs, setExecutionLogs] = useState([]);
  const [logsPanelOpen, setLogsPanelOpen] = useState(false);
  const [isExecuting, setIsExecuting] = useState(false);

  // Fetch workflow details when routing parameters load
  useEffect(() => {
    if (id) {
      fetchWorkflowById(id);
    }
  }, [id, fetchWorkflowById]);

  // Hook to handle live streaming execution logs via Socket.IO
  useEffect(() => {
    if (!activeExecutionId) return;

    const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:5000';
    const socket = io(socketUrl, {
      transports: ['websocket', 'polling']
    });

    socket.on('connect', () => {
      console.log(`Socket connected for execution monitoring: ${activeExecutionId}`);
      socket.emit('subscribe:execution', activeExecutionId);
    });

    socket.on('execution_log', (eventLog) => {
      setExecutionLogs((prev) => [...prev, eventLog]);
      
      // Dynamic highlights on visual nodes based on current log states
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

  // Hook to handle historical execution timelines on router param loaded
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
          
          // Re-populate node states from historic log traces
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

  // Save changes handler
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

  // Duplicate workflow handler
  const handleDuplicate = async () => {
    if (!currentWorkflow) return;
    const newWorkflow = await duplicateWorkflow(currentWorkflow._id);
    if (newWorkflow) {
      router.push(`/workflows/${newWorkflow._id}`);
    }
  };

  // Delete workflow handler
  const handleDelete = async () => {
    if (!currentWorkflow) return;
    if (confirm('Are you sure you want to delete this workflow? This action cannot be undone.')) {
      const success = await deleteWorkflow(currentWorkflow._id);
      if (success) {
        router.push('/dashboard');
      }
    }
  };

  // Execute Workflow run handler
  const handleExecute = async () => {
    if (!currentWorkflow) return;
    setIsExecuting(true);
    resetNodeStates();
    setExecutionLogs([]);
    setLogsPanelOpen(true);
    
    // Save current changes first to ensure execution runs active snapshot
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
            <Loader className="animate-spin text-sky-500" size={32} />
            <p className="text-slate-500 dark:text-slate-400 font-semibold animate-pulse mt-4">Loading visual builder canvas...</p>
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
            <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200">Failed to Load Workflow</h2>
            <p className="text-slate-500 dark:text-slate-400 text-xs mt-1 mb-6 font-semibold">{error}</p>
            <Link
              href="/dashboard"
              className="px-4 py-2 bg-white dark:bg-slate-900 border border-slate-250 dark:border-slate-800 rounded-xl text-sm font-bold hover:border-sky-300 dark:hover:border-sky-850 hover:bg-slate-50 dark:hover:bg-slate-950 text-slate-650 dark:text-slate-300 transition-colors shadow-sm"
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
        <div className="flex-1 flex flex-col -m-4 sm:-m-6 h-[calc(100vh-57px)] sm:h-[calc(100vh-65px)] overflow-hidden">
          {/* Top Toolbar */}
          <div className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/80 backdrop-blur-md px-6 flex items-center justify-between shrink-0 z-10 shadow-sm transition-colors">
            <div className="flex items-center gap-4 min-w-0">
              <Link
                href="/dashboard"
                className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 text-slate-500 dark:text-slate-400 hover:text-sky-600 dark:hover:text-slate-100 hover:border-slate-300 dark:hover:border-slate-700 transition-colors shadow-sm"
              >
                <ChevronLeft size={16} />
              </Link>
              
              <div className="min-w-0">
                <input
                  type="text"
                  value={currentWorkflow?.name || ''}
                  onChange={(e) => updateLocalWorkflow({ name: e.target.value })}
                  placeholder="Untitled Workflow"
                  className="bg-transparent border-b border-transparent hover:border-slate-350 dark:hover:border-slate-700 focus:border-sky-500 dark:focus:border-sky-400 font-bold text-base text-slate-800 dark:text-slate-100 focus:outline-none px-1 py-0.5 truncate w-48 sm:w-64 transition-colors"
                />
                <div className="flex items-center gap-2 mt-0.5 px-1 select-none">
                  <span className="text-[9px] text-slate-400 dark:text-slate-500 font-extrabold uppercase tracking-wider">
                    v{currentWorkflow?.version || 1}
                  </span>
                  <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-700"></span>
                  <span className={`text-[9px] font-extrabold uppercase tracking-wider ${
                    currentWorkflow?.status === 'active' ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-450 dark:text-slate-500'
                  }`}>
                    {currentWorkflow?.status || 'draft'}
                  </span>
                </div>
              </div>
            </div>

            {/* Toolbar Action Controllers */}
            <div className="flex items-center gap-2">
              {/* Save States feedback */}
              {saveSuccess && (
                <span className="hidden md:flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400 font-bold bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-xl animate-fade-in select-none">
                  <CheckCircle size={12} /> Saved
                </span>
              )}
              {saveError && (
                <span className="hidden md:flex items-center gap-1 text-[11px] text-rose-600 dark:text-rose-455 font-bold bg-rose-500/10 border border-rose-500/20 px-3 py-1.5 rounded-xl select-none">
                  <AlertCircle size={12} /> {saveError}
                </span>
              )}

              <button
                onClick={handleSave}
                disabled={isExecuting}
                className="px-3.5 py-2.5 rounded-xl text-xs font-bold border border-sky-500/30 bg-sky-500/10 text-sky-655 dark:text-sky-400 hover:bg-sky-500/20 disabled:opacity-50 flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
              >
                <Save size={14} />
                <span className="hidden lg:inline">Save Changes</span>
              </button>

              <button
                onClick={handleDuplicate}
                disabled={isExecuting}
                className="px-3.5 py-2.5 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 hover:border-slate-300 dark:hover:border-slate-700 disabled:opacity-50 flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
              >
                <Copy size={14} />
                <span className="hidden lg:inline">Clone</span>
              </button>

              <button
                onClick={handleDelete}
                disabled={isExecuting}
                className="px-3.5 py-2.5 rounded-xl text-xs font-bold border border-rose-250/20 bg-rose-50/50 dark:bg-rose-500/5 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-500/10 disabled:opacity-50 flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
              >
                <Trash2 size={14} />
                <span className="hidden lg:inline">Delete</span>
              </button>

              <button
                onClick={handleExecute}
                disabled={isExecuting}
                className="px-4 py-2.5 rounded-xl text-xs font-bold bg-sky-655 dark:bg-sky-600 hover:bg-sky-705 dark:hover:bg-sky-500 disabled:opacity-60 text-white flex items-center gap-1.5 transition-all shadow-md shadow-sky-600/10 cursor-pointer border border-transparent"
              >
                {isExecuting ? (
                  <>
                    <Loader className="animate-spin" size={14} />
                    <span>Running...</span>
                  </>
                ) : (
                  <>
                    <Play size={14} className="fill-white" />
                    <span>Execute</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Builder Workspace panels */}
          <div className="flex-1 flex overflow-hidden relative">
            <ReactFlowProvider>
              <NodePalette />
              <WorkflowCanvas />
              <NodeConfigPanel />
            </ReactFlowProvider>
          </div>

          {/* Execution logs bottom console */}
          {logsPanelOpen && (
            <div className="h-48 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 flex flex-col shrink-0 z-20 shadow-lg">
              <div className="px-4 py-2 border-b border-slate-150 dark:border-slate-900 bg-slate-50 dark:bg-[#0c1220] flex items-center justify-between select-none">
                <div className="flex items-center gap-2">
                  <Terminal size={14} className="text-sky-600 dark:text-sky-400" />
                  <span className="text-[10px] font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-widest">Execution Logs Console</span>
                </div>
                <button
                  onClick={() => setLogsPanelOpen(false)}
                  className="text-slate-450 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-350 text-xs font-bold cursor-pointer transition-colors"
                >
                  Close Console
                </button>
              </div>
              
              <div className="flex-1 overflow-y-auto p-4 space-y-1.5 font-mono text-[10px] bg-slate-50/50 dark:bg-black/10 text-slate-500 dark:text-slate-400">
                {executionLogs.length === 0 ? (
                  <p className="text-slate-400 dark:text-slate-600 italic">No execution events registered yet...</p>
                ) : (
                  executionLogs.map((log, idx) => (
                    <p key={log._id || idx} className="leading-relaxed">
                      <span className="text-slate-400 dark:text-slate-550">[{new Date(log.createdAt).toLocaleTimeString()}]</span>{' '}
                      <span className={`font-bold ${
                        log.level === 'success' ? 'text-emerald-600 dark:text-emerald-400' :
                        log.level === 'error' ? 'text-rose-600 dark:text-rose-455' :
                        log.level === 'warning' ? 'text-amber-600 dark:text-amber-400' : 'text-sky-600 dark:text-sky-400'
                      }`}>
                        [{log.agent.toUpperCase()}]
                      </span>{' '}
                      <span className="text-slate-800 dark:text-slate-200 font-semibold">{log.message}</span>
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
