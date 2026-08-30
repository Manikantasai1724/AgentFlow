import { useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import ProtectedRoute from '../components/ProtectedRoute';
import AppShell from '../components/AppShell';
import api from '../utils/api';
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
  const [executions, setExecutions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const fetchExecutions = async () => {
    try {
      const response = await api.get('/executions');
      if (response.data && response.data.success) {
        setExecutions(response.data.executions);
      }
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load execution history.');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExecutions();
  }, []);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'COMPLETED':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 size={11} /> COMPLETED
          </span>
        );
      case 'RUNNING':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#181818] text-white">
            <Play size={11} className="animate-pulse" /> RUNNING
          </span>
        );
      case 'RETRYING':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-50 text-amber-700 border border-amber-200">
            <RefreshCw size={11} className="animate-spin" /> RETRYING
          </span>
        );
      case 'FAILED':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[10px] font-mono font-bold bg-rose-50 text-rose-700 border border-rose-200">
            <AlertTriangle size={11} /> FAILED
          </span>
        );
      default:
        return (
          <span className="px-3 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#F0EFEB] text-[#8C8880] border border-[#D9D7D0]">
            {status}
          </span>
        );
    }
  };

  const formatDuration = (ms) => {
    if (!ms) return '0.00s';
    if (ms < 1000) return `${ms}ms`;
    return `${(ms / 1000).toFixed(2)}s`;
  };

  const filteredExecutions = executions.filter((item) => {
    const wfName = item.workflowId?.name || item.workflowSnapshot?.name || 'Workflow';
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
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <span className="text-xs uppercase tracking-[0.2em] font-mono font-bold text-[var(--color-text-secondary)]">REAL-TIME AUDIT TRAIL</span>
            <h1 className="text-3xl font-bold tracking-tight text-[var(--color-text-primary)] mt-1">Execution Logs</h1>
            <p className="text-[var(--color-text-secondary)] text-sm mt-1 font-medium">Full timeline audit of multi-agent runs, retries, and agent events.</p>
          </div>

          <button
            onClick={fetchExecutions}
            className="h-11 px-6 rounded-full border border-[var(--color-border-subtle)] bg-[var(--color-surface)] hover:bg-[var(--color-card-soft)] text-[var(--color-text-primary)] text-sm font-semibold flex items-center gap-2 transition-all cursor-pointer"
          >
            <RefreshCw size={15} />
            <span>Refresh Logs</span>
          </button>
        </div>

        <div className="saas-glass-card p-6 sm:p-8">
          {/* Controls Bar */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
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
            
            <div className="flex items-center gap-1 shrink-0 bg-[var(--color-surface)] border border-[var(--color-border-subtle)] p-1 rounded-full overflow-x-auto">
              {['ALL', 'COMPLETED', 'RUNNING', 'RETRYING', 'FAILED'].map((status) => (
                <button
                  key={status}
                  onClick={() => setStatusFilter(status)}
                  className={`px-4 py-1.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider transition-all cursor-pointer ${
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
            <div className="overflow-x-auto">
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
                    const wfName = item.workflowId?.name || item.workflowSnapshot?.name || 'Untitled Workflow';
                    return (
                      <tr key={item._id || item.id} className="hover:bg-[var(--color-surface)]/50 transition-colors">
                        <td className="py-4 px-4">{getStatusBadge(item.status)}</td>
                        <td className="py-4 px-4 font-bold text-[var(--color-text-primary)]">{wfName}</td>
                        <td className="py-4 px-4 font-mono text-[var(--color-text-secondary)]">{formatDuration(item.duration)}</td>
                        <td className="py-4 px-4 font-mono text-[var(--color-text-secondary)]">{item.retryCount || 0}</td>
                        <td className="py-4 px-4 font-mono text-[var(--color-text-secondary)]">
                          {new Date(item.createdAt || Date.now()).toLocaleString()}
                        </td>
                        <td className="py-4 px-4 text-right">
                          <Link
                            href={`/workflows/${item.workflowId?._id || item.workflowId || 'wf_1'}`}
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
          )}
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}
