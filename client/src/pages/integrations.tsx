import type { Integration, Provider } from '@/types';
import { useEffect, useState } from 'react';
import Head from 'next/head';
import useAuthStore from '../store/authStore';
import ProtectedRoute from '../components/ProtectedRoute';
import AppShell from '../components/AppShell';
import api from '../utils/api';
import {
  Link2,
  Mail,
  FileSpreadsheet,
  MessageSquare,
  CheckCircle2,
  XCircle,
  RefreshCw,
  AlertTriangle,
  ArrowRight
} from 'lucide-react';

const SlackIcon = ({ className, size = 24 }: { className?: string; size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} className={className} fill="currentColor">
    <path d="M5.04 15.17a2.52 2.52 0 1 1-2.52 2.52h2.52v-2.52zM6.3 15.17a2.52 2.52 0 0 1 2.52-2.52h5.04a2.52 2.52 0 0 1 2.52 2.52v5.04a2.52 2.52 0 0 1-2.52 2.52H8.82a2.52 2.52 0 0 1-2.52-2.52v-5.04zM8.82 5.04a2.52 2.52 0 1 1 2.52-2.52v2.52H8.82zm0 1.26a2.52 2.52 0 0 1 2.52 2.52v5.04a2.52 2.52 0 0 1-2.52 2.52H3.78a2.52 2.52 0 0 1-2.52-2.52V8.82a2.52 2.52 0 0 1 2.52-2.52h5.04zm10.14 3.76a2.52 2.52 0 1 1 2.52-2.52h-2.52v2.52zm-1.26 0a2.52 2.52 0 0 1-2.52 2.52h-5.04a2.52 2.52 0 0 1-2.52-2.52V3.78a2.52 2.52 0 0 1 2.52-2.52h5.04a2.52 2.52 0 0 1 2.52 2.52v5.04zm-3.76 10.14a2.52 2.52 0 1 1-2.52 2.52v-2.52h2.52zm0-1.26a2.52 2.52 0 0 1-2.52-2.52v-5.04a2.52 2.52 0 0 1 2.52-2.52h5.04a2.52 2.52 0 0 1 2.52 2.52v5.04a2.52 2.52 0 0 1-2.52 2.52h-5.04z" />
  </svg>
);

export default function IntegrationsDashboard() {
  const user = useAuthStore(state => state.user);
  const [connections, setConnections] = useState<Integration[]>([]);
  const [loading, setLoading] = useState(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const fetchConnections = async () => {
    try {
      const response = await api.get<{ success: boolean; connections: Integration[] }>('/connections');
      if (response.data && response.data.success) {
        setConnections(response.data.connections);
      }
      setLoading(false);
    } catch (err) {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user) return;
    const controller = new AbortController();
    api.get<{ success: boolean; connections: Integration[] }>('/connections', { signal: controller.signal })
      .then(({ data }) => setConnections(data.connections))
      .catch(() => {})
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [user]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 5000);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const handleConnect = async (provider: Provider) => {
    try {
      await api.post(`/connections/oauth/${provider}`);
      await fetchConnections();
      const names = { gmail: 'Gmail', sheets: 'Google Sheets', slack: 'Slack', discord: 'Discord' };
      setToastMessage(names[provider] + ' connected in demo mode.');
    } catch {
      alert('Could not connect account. Please try again.');
    }
  };

  const handleDisconnect = async (provider: Provider) => {
    if (confirm(`Are you sure you want to disconnect your ${provider} integration?`)) {
      try {
        setLoading(true);
        await api.post(`/connections/disconnect/${provider}`);
        await fetchConnections();
      } catch (err) {
        alert('Failed to disconnect account integration.');
        setLoading(false);
      }
    }
  };

  const providers = [
    {
      id: 'gmail',
      name: 'Gmail Inbox',
      description: 'Subscribe to incoming customer emails, parse attachments, and trigger autonomous AI response chains.',
      icon: Mail,
    },
    {
      id: 'sheets',
      name: 'Google Sheets',
      description: 'Append rows, read data ranges, and structure extracted lead metrics automatically.',
      icon: FileSpreadsheet,
    },
    {
      id: 'slack',
      name: 'Slack Workspaces',
      description: 'Post structured agent notifications, alert channels, and handle Interactive block actions.',
      icon: SlackIcon,
    },
    {
      id: 'discord',
      name: 'Discord Communities',
      description: 'Dispatch bot webhook announcements and monitor operational system alerts in real-time.',
      icon: MessageSquare,
    },
  ] as const;

  return (
    <ProtectedRoute>
      <AppShell>
        <Head>
          <title>Integration demos | AgentFlow</title>
        </Head>

        {/* Toast Banner */}
        {toastMessage && (
          <div className="mb-6 p-4 rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 text-xs font-semibold flex items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-2 min-w-0">
              <CheckCircle2 size={16} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span className="truncate">{toastMessage}</span>
            </div>
            <button onClick={() => setToastMessage(null)} className="text-emerald-700 dark:text-emerald-400 font-bold shrink-0 cursor-pointer hover:underline">Dismiss</button>
          </div>
        )}

        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <span className="text-xs uppercase tracking-[0.2em] font-mono font-bold text-[var(--color-text-secondary)]">CONNECTOR DEMOS</span>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--color-text-primary)] mt-1">Third-Party Integrations</h1>
            <p className="text-[var(--color-text-secondary)] text-xs sm:text-sm mt-1 font-medium">These demo connections simulate account linking. For live Slack or Discord delivery, configure a webhook on the workflow node.</p>
          </div>

          <button
            onClick={fetchConnections}
            className="w-full sm:w-auto h-11 px-6 rounded-full border border-[var(--color-border-subtle)] bg-[var(--color-surface)] hover:bg-[var(--color-card-soft)] text-[var(--color-text-primary)] text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs"
          >
            <RefreshCw size={15} />
            <span>Check Auth Status</span>
          </button>
        </div>

        {/* Integrations Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {providers.map((p) => {
            const IconComp = p.icon;
            const isConnected = connections.some(c => c.provider === p.id && c.connected);
            const connDetails = connections.find(c => c.provider === p.id);

            return (
              <div key={p.id} className="saas-glass-card p-5 sm:p-7 lg:p-8 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-[var(--color-surface)] border border-[var(--color-border-subtle)] flex items-center justify-center text-[var(--color-text-primary)]">
                      <IconComp size={22} />
                    </div>
                    {isConnected ? (
                      <span className="px-3 py-1 rounded-full text-[10px] font-mono font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                        <span>DEMO ENABLED</span>
                      </span>
                    ) : (
                      <span className="px-3 py-1 rounded-full text-[10px] font-mono font-bold bg-[var(--color-surface)] text-[var(--color-text-secondary)] border border-[var(--color-border-subtle)]">
                        DISCONNECTED
                      </span>
                    )}
                  </div>

                  <h3 className="text-xl font-bold text-[var(--color-text-primary)] tracking-tight">{p.name}</h3>
                  <p className="text-xs sm:text-sm text-[var(--color-text-secondary)] mt-2 leading-relaxed font-normal">{p.description}</p>
                </div>

                <div className="mt-6 pt-5 sm:mt-8 sm:pt-6 border-t border-[var(--color-border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
                  <div className="text-xs text-[var(--color-text-secondary)] font-mono break-all sm:truncate">
                    {isConnected ? `Demo account: ${connDetails?.email || p.name}` : 'No provider access requested'}
                  </div>

                  {isConnected ? (
                    <button
                      onClick={() => handleDisconnect(p.id)}
                      className="w-full sm:w-auto h-10 px-5 rounded-full border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:bg-rose-950/40 dark:border-rose-800 dark:text-rose-300 text-xs font-semibold transition-all cursor-pointer text-center"
                    >
                      Disconnect
                    </button>
                  ) : (
                    <button
                      onClick={() => handleConnect(p.id)}
                      className="w-full sm:w-auto h-10 px-5 rounded-full bg-[var(--color-text-primary)] text-[var(--color-canvas)] hover:opacity-90 text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs shrink-0"
                    >
                      <span>Enable demo</span>
                      <ArrowRight size={14} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}
