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
  Sliders
} from 'lucide-react';
import Link from 'next/link';

export default function Dashboard() {
  const { user } = useAuthStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const recentWorkflows = [
    {
      id: 'wf_1',
      name: 'Invoice Processing & Sheet Logging',
      description: 'Reads incoming invoices from Gmail, extracts totals with LLM, and logs to Sheets.',
      status: 'active',
      successRate: '98.5%',
      lastRun: '10 mins ago',
    },
    {
      id: 'wf_2',
      name: 'Slack/Discord Alerts for Site Failures',
      description: 'Listens for system webhook alerts and dispatches priority notifications to ops channels.',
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

  const filteredWorkflows = recentWorkflows.filter((wf) => {
    const matchesSearch = wf.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          wf.description.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (statusFilter === 'ALL') return matchesSearch;
    return matchesSearch && wf.status.toUpperCase() === statusFilter;
  });

  const aiReasoningLogs = [
    {
      agent: 'PLANNER',
      message: 'Constructed new execution path for workflow "Invoice Processing" (ID: wf_1). Dynamic node ordering: Gmail Trigger -> AI Extractor -> Sheet Append.',
      time: 'Just now',
    },
    {
      agent: 'RECOVERY',
      message: 'Intercepted connection issue at "Sheet Append" (HTTP 503). Retrying node execution in 3.5 seconds with exponential backoff.',
      time: '3 mins ago',
    },
    {
      agent: 'VALIDATION',
      message: 'Validated schema fields for "AI Extractor". Output property "invoiceTotal" matches target schema criteria.',
      time: '10 mins ago',
    },
    {
      agent: 'EXECUTION',
      message: 'Triggered step "Post Slack Alert" with payload message: "Alert! Database latency high". Response status code: 200 OK.',
      time: '15 mins ago',
    },
  ];

  return (
    <ProtectedRoute>
      <AppShell>
        <Head>
          <title>Console Dashboard | AgentFlow</title>
        </Head>

        {/* Dashboard Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <span className="text-xs uppercase tracking-[0.2em] font-mono font-bold text-[#8C8880]">OPERATOR CONSOLE</span>
            <h1 className="text-3xl font-bold tracking-tight text-[#181818] mt-1">
              Welcome back, <span className="text-[#181818]">{user?.name || 'Operator'}</span>
            </h1>
            <p className="text-[#8C8880] text-sm mt-1 font-medium">Monitor active multi-agent chains and live orchestration feeds.</p>
          </div>
          
          <Link
            href="/workflows/builder"
            className="h-11 px-6 rounded-full text-sm font-semibold bg-[#181818] hover:bg-black text-[#FAF9F5] flex items-center gap-2 transition-all shadow-md cursor-pointer"
          >
            <BrainCircuit size={16} />
            <span>Generate Visual Workflow</span>
          </Link>
        </div>

        {/* Statistics Metric Cards */}
        <MetricGrid />

        {/* Core Layout Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 items-start">
          {/* Left Column: Recent Workflows */}
          <div className="xl:col-span-2 space-y-6">
            <div className="saas-glass-card p-6 sm:p-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#F0EFEB] border border-[#D9D7D0] flex items-center justify-center text-[#181818]">
                    <ListTodo size={16} />
                  </div>
                  <h2 className="text-xl font-bold text-[#181818] tracking-tight">Active Workflows</h2>
                </div>
                <Link href="/workflows/builder" className="text-xs font-semibold text-[#181818] hover:text-[#8C8880] flex items-center gap-1">
                  <span>Build New</span>
                  <ArrowUpRight size={14} />
                </Link>
              </div>

              {/* Search and Filters Controls Bar */}
              <div className="flex flex-col sm:flex-row gap-3 mb-6">
                <div className="relative flex-1">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-[#8C8880] pointer-events-none">
                    <Search size={15} />
                  </span>
                  <input
                    type="text"
                    placeholder="Search workflows by title or description..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-[#F0EFEB] border border-[#D9D7D0] rounded-full text-xs font-medium focus:outline-none focus:border-[#181818] transition-colors placeholder:text-[#8C8880] text-[#181818]"
                  />
                </div>
                <div className="flex items-center gap-1 shrink-0 bg-[#F0EFEB] border border-[#D9D7D0] p-1 rounded-full">
                  {['ALL', 'ACTIVE', 'PAUSED'].map((status) => (
                    <button
                      key={status}
                      onClick={() => setStatusFilter(status)}
                      className={`px-4 py-1.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider transition-all cursor-pointer ${
                        statusFilter === status
                          ? 'bg-[#181818] text-white shadow-xs'
                          : 'text-[#8C8880] hover:text-[#181818]'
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
                  <div className="text-center py-12 border border-dashed border-[#D9D7D0] rounded-2xl">
                    <p className="text-[#8C8880] text-xs font-medium">No workflows found matching your filter.</p>
                  </div>
                ) : (
                  filteredWorkflows.map((wf) => (
                    <div
                      key={wf.id}
                      className="p-5 rounded-2xl border border-[#D9D7D0] bg-white hover:border-[#181818]/40 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 group shadow-xs"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-[#181818] text-base group-hover:text-[#8C8880] transition-colors">{wf.name}</h3>
                          <span className={`w-2 h-2 rounded-full ${
                            wf.status === 'active' ? 'bg-emerald-500' : 'bg-amber-500'
                          }`}></span>
                          <span className="text-[10px] font-mono uppercase font-bold text-[#8C8880]">
                            {wf.status}
                          </span>
                        </div>
                        <p className="text-xs text-[#8C8880] max-w-md leading-relaxed">{wf.description}</p>
                      </div>

                      <div className="flex items-center gap-6 sm:text-right shrink-0">
                        <div>
                          <span className="text-[10px] text-[#8C8880] block uppercase font-mono font-bold">Success Rate</span>
                          <span className="text-sm font-bold font-mono text-emerald-600">{wf.successRate}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-[#8C8880] block uppercase font-mono font-bold">Last Run</span>
                          <span className="text-xs text-[#181818] font-medium font-mono">{wf.lastRun}</span>
                        </div>
                        <Link
                          href={`/workflows/${wf.id}`}
                          className="p-2.5 rounded-full border border-[#D9D7D0] bg-[#F0EFEB] text-[#181818] hover:bg-[#181818] hover:text-white transition-colors"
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
            <div className="saas-glass-card p-6 sm:p-8 flex flex-col">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-8 h-8 rounded-full bg-[#181818] text-white flex items-center justify-center">
                  <Bot size={16} />
                </div>
                <h2 className="text-xl font-bold text-[#181818] tracking-tight">AI Reasoning Feed</h2>
              </div>

              <div className="space-y-4">
                {aiReasoningLogs.map((log, idx) => (
                  <div key={idx} className="p-4 rounded-2xl border border-[#D9D7D0] bg-white space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-[#181818] text-white">
                        {log.agent}
                      </span>
                      <span className="text-[10px] text-[#8C8880] font-mono">{log.time}</span>
                    </div>
                    <p className="text-xs text-[#181818] leading-relaxed font-mono font-medium">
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
