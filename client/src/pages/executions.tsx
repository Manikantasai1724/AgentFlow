import type { Execution, ExecutionStatus } from '@/types';
import { useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import ProtectedRoute from '../components/ProtectedRoute';
import AppShell from '../components/AppShell';
import useAuthStore from '../store/authStore';
import api, { apiErrorMessage } from '../utils/api';
import {
  Activity,
  CheckCircle2,
  Play,
  AlertTriangle,
  Clock,
  ExternalLink,
  Loader,
  RefreshCw,
  Search,
  Pause,
  XCircle
} from 'lucide-react';

export default function ExecutionsHistory() {
  const [executions, setExecutions] = useState<Execution[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const user = useAuthStore(state => state.user);
  const fetchExecutions = async () => {
    try {
      const response = await api.get<{ success: boolean; executions: Execution[] }>('/executions');
      if (response.data && response.data.success) {
        setError(null);
        setExecutions(response.data.executions);
      }
      setLoading(false);
    } catch (err) {
      setError(apiErrorMessage(err, 'Failed to load execution history.'));
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user) return;
    const first = setTimeout(fetchExecutions, 0);
    const timer = setInterval(fetchExecutions, 15000);
    return () => { clearTimeout(first); clearInterval(timer); };
  }, [user]);

  const getStatusBadge = (status: ExecutionStatus) => {
    switch (status) {
      case 'COMPLETED':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800">
            <CheckCircle2 size={11} /> COMPLETED
          </span>
        );
      case 'RUNNING':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[var(--color-text-primary)] text-[var(--color-canvas)]">
            <Play size={11} className="animate-pulse" /> RUNNING
          </span>
        );
      case 'RETRYING':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800">
            <RefreshCw size={11} className="animate-spin" /> RETRYING
          </span>
        );
      case 'FAILED':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[10px] font-mono font-bold bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800">
            <AlertTriangle size={11} /> FAILED
          </span>
        );
      default:
        return (
          <span className="px-3 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[var(--color-surface)] text-[var(--color-text-secondary)] border border-[var(--color-border-subtle)]">
            {status}
          </span>
        );
    }
  };

  const formatDuration = (ms: number) => {
    if (!ms) return '0.00s';
    if (ms < 1000) return `${ms}ms`;
    return `${(ms / 1000).toFixed(2)}s`;
  };

  const filteredExecutions = executions.filter((item) => {
    const wfName = item.workflow?.name || 'Workflow';
    const matchesSearch = wfName.toLowerCase().includes(searchTerm.toLowerCase());
    if (statusFilter === 'ALL') return matchesSearch;
    return matchesSearch && item.status === statusFilter;
  });

  return (
    <ProtectedRoute>
      <AppShell>
        <Head>
          <title>Execution Audit Logs | AgentFlow</title>
        </Head>

        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 sm:mb-8">
          <div>
            <span className="text-xs uppercase tracking-[0.2em] font-mono font-bold text-[var(--color-text-secondary)]">REAL-TIME AUDIT TRAIL</span>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--color-text-primary)] mt-1">Execution Logs</h1>
            <p className="text-[var(--color-text-secondary)] text-xs sm:text-sm mt-1 font-medium">Full timeline audit of multi-agent runs, retries, and agent events.</p>
          </div>

          <button
            onClick={fetchExecutions}
            className="h-11 px-6 rounded-full border border-[var(--color-border-subtle)] bg-[var(--color-surface)] hover:bg-[var(--color-card-soft)] text-[var(--color-text-primary)] text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer w-full sm:w-auto shrink-0"
          >
            <RefreshCw size={15} />
            <span>Refresh Logs</span>
          </button>
        </div>

        <div className="saas-glass-card p-4 sm:p-6 lg:p-8">
          {/* Controls Bar */}
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mb-6">
            <div className="relative flex-1">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-[var(--color-text-secondary)] pointer-events-none">
                <Search size={15} />
              </span>
              <input
                type="text"
                placeholder="Search executions by workflow title..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-[var(--color-surface)] border border-[var(--color-border-subtle)] rounded-full text-xs font-medium focus:outline-none focus:border-[var(--color-text-primary)] text-[var(--color-text-primary)]"
              />
            </div>

            <div className="flex items-center gap-1 shrink-0 bg-[var(--color-surface)] border border-[var(--color-border-subtle)] p-1 rounded-full overflow-x-auto no-scrollbar w-full sm:w-auto justify-start">
              {['ALL', 'COMPLETED', 'RUNNING', 'RETRYING', 'FAILED'].map((status) => (
                <button
                  key={status}
                  onClick={() => setStatusFilter(status)}
                  className={`px-3.5 sm:px-4 py-1.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider transition-all cursor-pointer shrink-0 ${
                    statusFilter === status
                      ? 'bg-[var(--color-text-primary)] text-[var(--color-canvas)] shadow-xs'
                      : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="py-20 text-center space-y-3">
              <div className="w-8 h-8 border-2 border-[var(--color-text-primary)] border-t-transparent rounded-full animate-spin mx-auto"></div>
              <p className="text-xs text-[var(--color-text-secondary)] font-mono">Loading execution logs...</p>
            </div>
          ) : filteredExecutions.length === 0 ? (
            <div className="py-16 text-center border border-dashed border-[var(--color-border-subtle)] rounded-2xl">
              <Activity size={32} className="mx-auto text-[var(--color-text-secondary)] mb-2" />
              <p className="text-[var(--color-text-secondary)] text-xs font-medium">No execution history found matching your filters.</p>
            </div>
          ) : (
            <>
              {/* Mobile Card List (< sm) */}
              <div className="block sm:hidden space-y-3">
                {filteredExecutions.map((item) => {
                  const wfName = item.workflow?.name || 'Untitled Workflow';
                  return (
                    <div
                      key={item._id}
                      className="p-4 rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--card-bg)] space-y-3 shadow-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        {getStatusBadge(item.status)}
                        <span className="text-[11px] font-mono text-[var(--color-text-secondary)]">
                          {formatDuration(item.duration)}
                        </span>
                      </div>

                      <div>
                        <h4 className="font-bold text-sm text-[var(--color-text-primary)] leading-snug">{wfName}</h4>
                        <div className="flex items-center gap-2 mt-1 text-[11px] font-mono text-[var(--color-text-secondary)]">
                          <span>Retries: {item.retryCount || 0}</span>
                          <span>•</span>
                          <span>{new Date(item.createdAt).toLocaleTimeString()}</span>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-[var(--color-border-subtle)]/60 flex justify-end">
                        <Link
                          href={`/workflows/${item.workflow._id}?run=${item._id}`}
                          className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-[var(--color-border-subtle)] bg-[var(--color-surface)] text-xs font-semibold text-[var(--color-text-primary)] hover:bg-[var(--color-text-primary)] hover:text-[var(--color-canvas)] transition-all"
                        >
                          <span>Inspect Canvas</span>
                          <ExternalLink size={12} />
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Desktop Table View (>= sm) */}
              <div className="hidden sm:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--color-border-subtle)] text-[10px] font-mono uppercase tracking-widest text-[var(--color-text-secondary)]">
                      <th className="pb-3 px-4">Status</th>
                      <th className="pb-3 px-4">Workflow</th>
                      <th className="pb-3 px-4">Duration</th>
                      <th className="pb-3 px-4">Retries</th>
                      <th className="pb-3 px-4">Executed At</th>
                      <th className="pb-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--color-border-subtle)]/60 text-xs">
                    {filteredExecutions.map((item) => {
                      const wfName = item.workflow?.name || 'Untitled Workflow';
                      return (
                        <tr key={item._id} className="hover:bg-[var(--color-surface)]/50 transition-colors">
                          <td className="py-4 px-4">{getStatusBadge(item.status)}</td>
                          <td className="py-4 px-4 font-bold text-[var(--color-text-primary)]">{wfName}</td>
                          <td className="py-4 px-4 font-mono text-[var(--color-text-secondary)]">{formatDuration(item.duration)}</td>
                          <td className="py-4 px-4 font-mono text-[var(--color-text-secondary)]">{item.retryCount || 0}</td>
                          <td className="py-4 px-4 font-mono text-[var(--color-text-secondary)]">
                            {new Date(item.createdAt).toLocaleString()}
                          </td>
                          <td className="py-4 px-4 text-right">
                            <Link
                              href={`/workflows/${item.workflow._id}?run=${item._id}`}
                              className="inline-flex items-center gap-1 px-3 py-1 rounded-full border border-[var(--color-border-subtle)] bg-[var(--color-surface)] text-[11px] font-semibold text-[var(--color-text-primary)] hover:bg-[var(--color-text-primary)] hover:text-[var(--color-canvas)] transition-all"
                            >
                              <span>Inspect Canvas</span>
                              <ExternalLink size={12} />
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}
