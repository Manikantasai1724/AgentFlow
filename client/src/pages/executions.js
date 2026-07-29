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
  
  // Search & Filter controls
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
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            <CheckCircle2 size={10} /> COMPLETED
          </span>
        );
      case 'RUNNING':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20">
            <Play size={10} className="animate-pulse" /> RUNNING
          </span>
        );
      case 'RETRYING':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
            <RefreshCw size={10} className="animate-spin" /> RETRYING
          </span>
        );
      case 'FAILED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/10 text-rose-600 dark:text-rose-455 border border-rose-500/20">
            <AlertTriangle size={10} /> FAILED
          </span>
        );
      case 'PAUSED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-405 border border-slate-200 dark:border-slate-700">
            <Pause size={10} /> PAUSED
          </span>
        );
      case 'CANCELLED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 dark:bg-rose-950/20 text-rose-700 dark:text-rose-450 border border-rose-250/20">
            <XCircle size={10} /> CANCELLED
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-200 dark:bg-slate-850 text-slate-600 dark:text-slate-400">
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

  // Local filtering logic
  const filteredExecutions = executions.filter((e) => {
    const wfName = e.workflow?.name || 'Purged Workflow';
    const matchesSearch = wfName.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (statusFilter === 'ALL') return matchesSearch;
    return matchesSearch && e.status === statusFilter;
  });

  return (
    <ProtectedRoute>
      <AppShell>
        <Head>
          <title>Execution Logs | Agent Flow</title>
        </Head>

        {/* Page Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-800 dark:text-slate-100 flex items-center gap-2.5">
              <Activity size={28} className="text-sky-600 dark:text-sky-400" />
              <span>Execution History</span>
            </h1>
            <p className="text-slate-550 dark:text-slate-400 text-sm mt-1 font-semibold">Audit timeline history for every multi-agent workflow execution.</p>
          </div>
          
          <button
            onClick={() => {
              setLoading(true);
              fetchExecutions();
            }}
            className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 hover:border-slate-300 dark:hover:border-slate-700 transition-colors shadow-sm cursor-pointer"
          >
            <RefreshCw size={16} />
          </button>
        </div>

        {/* Content Panel */}
        <div className="glass-panel p-6">
          {/* Search bar and Filters */}
          <div className="flex flex-col md:flex-row gap-3 mb-6">
            <div className="relative flex-1">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 pointer-events-none">
                <Search size={15} />
              </span>
              <input
                type="text"
                placeholder="Search runs by workflow name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl text-xs font-semibold focus:outline-none focus:border-sky-500 transition-colors placeholder:text-slate-400 dark:text-slate-200"
              />
            </div>
            
            <div className="flex flex-wrap items-center gap-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 p-1 rounded-xl">
              {['ALL', 'COMPLETED', 'RUNNING', 'FAILED'].map((status) => (
                <button
                  key={status}
                  onClick={() => setStatusFilter(status)}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    statusFilter === status
                      ? 'bg-white dark:bg-slate-850 text-sky-600 dark:text-sky-400 shadow-sm border border-slate-150 dark:border-slate-800'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 border border-transparent'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="py-24 text-center">
              <Loader className="animate-spin text-sky-500 dark:text-sky-400 mx-auto mb-4" size={28} />
              <p className="text-slate-500 dark:text-slate-450 text-sm font-semibold">Fetching run records...</p>
            </div>
          ) : error ? (
            <div className="py-12 text-center max-w-sm mx-auto">
              <AlertTriangle className="text-rose-500 mx-auto mb-3" size={32} />
              <h3 className="font-bold text-slate-800 dark:text-slate-200">Retrieval Failed</h3>
              <p className="text-slate-550 dark:text-slate-400 text-xs mt-1 leading-relaxed">{error}</p>
            </div>
          ) : filteredExecutions.length === 0 ? (
            <div className="py-20 text-center">
              <Activity className="text-slate-400 dark:text-slate-600 mx-auto mb-3" size={36} />
              <p className="text-slate-550 dark:text-slate-400 text-sm font-bold">No Executions Registered</p>
              <p className="text-slate-450 dark:text-slate-500 text-xs mt-1 font-semibold">Launch a workflow run from the builder canvas to generate records.</p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-150 dark:border-slate-850 bg-white/40 dark:bg-transparent">
              <table className="w-full text-left text-xs font-semibold select-none border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-850 bg-slate-50 dark:bg-[#0c1220]/50 text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-widest">
                    <th className="py-3.5 px-5">Workflow Name</th>
                    <th className="py-3.5 px-5">Status</th>
                    <th className="py-3.5 px-5">Duration</th>
                    <th className="py-3.5 px-5">Retries</th>
                    <th className="py-3.5 px-5">Start Time</th>
                    <th className="py-3.5 px-5 text-right">Canvas Run</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-850 text-slate-600 dark:text-slate-350">
                  {filteredExecutions.map((e) => (
                    <tr
                      key={e._id}
                      className="hover:bg-slate-50/50 dark:hover:bg-slate-900/10 transition-colors"
                    >
                      <td className="py-4 px-5 font-bold text-slate-800 dark:text-slate-200">
                        {e.workflow?.name || 'Purged Workflow'}
                      </td>
                      <td className="py-4 px-5">
                        {getStatusBadge(e.status)}
                      </td>
                      <td className="py-4 px-5 font-mono text-slate-700 dark:text-slate-300">
                        {formatDuration(e.duration)}
                      </td>
                      <td className="py-4 px-5 font-mono text-slate-700 dark:text-slate-300">
                        {e.retryCount}
                      </td>
                      <td className="py-4 px-5 text-slate-450 dark:text-slate-450">
                        {new Date(e.createdAt).toLocaleString()}
                      </td>
                      <td className="py-4 px-5 text-right">
                        <Link
                          href={`/workflows/${e.workflow?._id}?run=${e._id}`}
                          className="inline-flex items-center gap-1 text-sky-600 dark:text-sky-400 hover:text-sky-700 dark:hover:text-sky-300 font-bold transition-colors"
                        >
                          <span>Inspect</span>
                          <ExternalLink size={12} />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}
