import { useState } from 'react';
import Head from 'next/head';
import ProtectedRoute from '../components/ProtectedRoute';
import AppShell from '../components/AppShell';
import MetricGrid from '../components/MetricGrid';
import useAuthStore from '../store/authStore';
import {
  Play,
  CheckCircle2,
  AlertTriangle,
  ArrowUpRight,
  ExternalLink,
  Bot,
  BrainCircuit,
  ListTodo,
  Search,
  Filter
} from 'lucide-react';
import Link from 'next/link';

export default function Dashboard() {
  const { user } = useAuthStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL'); // ALL, ACTIVE, PAUSED

  // Mock workflows list
  const recentWorkflows = [
    {
      id: 'wf_1',
      name: 'Invoice Processing & Sheet Logging',
      description: 'Reads incoming invoices from Gmail, extracts totals, and logs to Sheets.',
      status: 'active',
      successRate: '98.5%',
      lastRun: '10 mins ago',
    },
    {
      id: 'wf_2',
      name: 'Slack/Discord Alerts for Site Failures',
      description: 'Listens for system webhook alerts and notifies engineering channels.',
      status: 'active',
      successRate: '100%',
      lastRun: '2 hours ago',
    },
    {
      id: 'wf_3',
      name: 'Lead Sync to Google Sheets',
      description: 'Appends incoming operator contact submissions directly to Sheets.',
      status: 'paused',
      successRate: '95.2%',
      lastRun: '1 day ago',
    },
  ];

  // Filter workflows list based on search term & status toggle
  const filteredWorkflows = recentWorkflows.filter((wf) => {
    const matchesSearch = wf.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          wf.description.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (statusFilter === 'ALL') return matchesSearch;
    return matchesSearch && wf.status.toUpperCase() === statusFilter;
  });

  // Mock AI reasoning logs feed
  const aiReasoningLogs = [
    {
      agent: 'PLANNER',
      badgeColor: 'bg-purple-500/10 text-purple-600 dark:text-purple-300 border-purple-500/20',
      message: 'Constructed new execution path for workflow "Invoice Processing" (ID: wf_1). Dynamic node ordering: Gmail Trigger -> AI Extractor -> Sheet Append.',
      time: 'Just now',
    },
    {
      agent: 'RECOVERY',
      badgeColor: 'bg-amber-500/10 text-amber-600 dark:text-amber-300 border-amber-500/20',
      message: 'Intercepted connection issue at "Sheet Append" (HTTP 503). Retrying node execution in 3.5 seconds with exponential backoff.',
      time: '3 mins ago',
    },
    {
      agent: 'VALIDATION',
      badgeColor: 'bg-sky-500/10 text-sky-600 dark:text-sky-300 border-sky-500/20',
      message: 'Validated schema fields for "AI Extractor". Output property "invoiceTotal" matches target schema criteria.',
      time: '10 mins ago',
    },
    {
      agent: 'EXECUTION',
      badgeColor: 'bg-blue-500/10 text-blue-600 dark:text-blue-300 border-blue-500/20',
      message: 'Triggered step "Post Slack Alert" with payload message: "Alert! Database latency high". Response status code: 200 OK.',
      time: '15 mins ago',
    },
  ];

  return (
    <ProtectedRoute>
      <AppShell>
        <Head>
          <title>Console Dashboard | Agent Flow</title>
        </Head>

        {/* Dashboard Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-800 dark:text-slate-100">
              Welcome back, <span className="text-sky-600 dark:text-sky-400">{user?.name || 'Operator'}</span>
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1 font-semibold">Monitor your multi-agent automations and execution feeds.</p>
          </div>
          
          <Link
            href="/workflows/builder"
            className="px-4 py-2.5 rounded-xl text-sm font-bold bg-sky-600 hover:bg-sky-700 dark:bg-sky-600 dark:hover:bg-sky-500 text-white flex items-center gap-2 transition-all shadow-md shadow-sky-600/10"
          >
            <BrainCircuit size={16} />
            <span>Generate Visual Workflow</span>
          </Link>
        </div>

        {/* Statistics Metric Cards */}
        <MetricGrid />

        {/* Core Layout Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
          {/* Left Column: Recent Workflows */}
          <div className="xl:col-span-2 space-y-6">
            <div className="glass-panel p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div className="flex items-center gap-2">
                  <ListTodo className="text-sky-600 dark:text-sky-400" size={18} />
                  <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">Active Workflows</h2>
                </div>
                <Link href="/workflows/builder" className="text-xs text-sky-600 dark:text-sky-400 hover:text-sky-700 dark:hover:text-sky-300 font-bold flex items-center gap-1">
                  <span>Create New</span>
                  <ArrowUpRight size={14} />
                </Link>
              </div>

              {/* Search and Filters Controls Bar */}
              <div className="flex flex-col sm:flex-row gap-3 mb-6">
                <div className="relative flex-1">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 pointer-events-none">
                    <Search size={15} />
                  </span>
                  <input
                    type="text"
                    placeholder="Search workflows by title or description..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-9 pr-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl text-xs font-semibold focus:outline-none focus:border-sky-500 transition-colors placeholder:text-slate-400 dark:text-slate-200"
                  />
                </div>
                <div className="flex items-center gap-1.5 shrink-0 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 p-1 rounded-xl">
                  {['ALL', 'ACTIVE', 'PAUSED'].map((status) => (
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

              {/* Workflows List */}
              <div className="space-y-4">
                {filteredWorkflows.length === 0 ? (
                  <div className="text-center py-12 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                    <p className="text-slate-550 dark:text-slate-400 text-xs font-semibold">No workflows found matching your filters.</p>
                  </div>
                ) : (
                  filteredWorkflows.map((wf) => (
                    <div
                      key={wf.id}
                      className="p-4 rounded-xl border border-slate-200 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-950/20 hover:border-sky-300 dark:hover:border-sky-900/60 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 group"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-slate-850 dark:text-slate-200 text-sm group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">{wf.name}</h3>
                          <span className={`w-1.5 h-1.5 rounded-full ${
                            wf.status === 'active' ? 'bg-emerald-500' : 'bg-amber-500'
                          }`}></span>
                          <span className={`text-[9px] font-extrabold uppercase tracking-wider ${
                            wf.status === 'active' ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'
                          }`}>
                            {wf.status}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md font-semibold">{wf.description}</p>
                      </div>

                      <div className="flex items-center gap-5 sm:text-right shrink-0">
                        <div className="min-w-[70px]">
                          <span className="text-[9px] text-slate-450 dark:text-slate-500 block uppercase font-bold tracking-wider">Success Rate</span>
                          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">{wf.successRate}</span>
                        </div>
                        <div className="min-w-[90px]">
                          <span className="text-[9px] text-slate-450 dark:text-slate-500 block uppercase font-bold tracking-wider">Last Run</span>
                          <span className="text-xs text-slate-700 dark:text-slate-350 font-bold">{wf.lastRun}</span>
                        </div>
                        <Link
                          href={`/workflows/${wf.id}`}
                          className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 text-slate-500 dark:text-slate-400 hover:text-sky-600 dark:hover:text-sky-455 hover:border-sky-350 dark:hover:border-sky-900 transition-colors shadow-sm"
                        >
                          <ExternalLink size={14} />
                        </Link>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Right Column: AI Reasoning Feed */}
          <div className="space-y-6">
            <div className="glass-panel p-6 flex flex-col">
              <div className="flex items-center gap-2 mb-6">
                <Bot className="text-sky-600 dark:text-sky-400 animate-bounce" size={18} />
                <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">AI Reasoning Feed</h2>
              </div>

              <div className="space-y-4">
                {aiReasoningLogs.map((log, idx) => (
                  <div key={idx} className="p-4 rounded-xl border border-slate-150 dark:border-slate-850 bg-slate-50/20 dark:bg-slate-950/30 space-y-2 hover:border-sky-200 dark:hover:border-sky-950 transition-colors">
                    <div className="flex items-center justify-between">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold uppercase border tracking-wider ${log.badgeColor}`}>
                        {log.agent}
                      </span>
                      <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold">{log.time}</span>
                    </div>
                    <p className="text-xs text-slate-650 dark:text-slate-350 leading-relaxed font-mono font-medium">
                      {log.message}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}
