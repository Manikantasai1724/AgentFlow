import { useEffect, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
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
  Loader,
  RefreshCw,
  AlertTriangle,
  ArrowRight
} from 'lucide-react';

const SlackIcon = ({ className, size = 24 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} className={className} fill="currentColor">
    <path d="M5.04 15.17a2.52 2.52 0 1 1-2.52 2.52h2.52v-2.52zM6.3 15.17a2.52 2.52 0 0 1 2.52-2.52h5.04a2.52 2.52 0 0 1 2.52 2.52v5.04a2.52 2.52 0 0 1-2.52 2.52H8.82a2.52 2.52 0 0 1-2.52-2.52v-5.04zM8.82 5.04a2.52 2.52 0 1 1 2.52-2.52v2.52H8.82zm0 1.26a2.52 2.52 0 0 1 2.52 2.52v5.04a2.52 2.52 0 0 1-2.52 2.52H3.78a2.52 2.52 0 0 1-2.52-2.52V8.82a2.52 2.52 0 0 1 2.52-2.52h5.04zm10.14 3.76a2.52 2.52 0 1 1 2.52-2.52h-2.52v2.52zm-1.26 0a2.52 2.52 0 0 1-2.52 2.52h-5.04a2.52 2.52 0 0 1-2.52-2.52V3.78a2.52 2.52 0 0 1 2.52-2.52h5.04a2.52 2.52 0 0 1 2.52 2.52v5.04zm-3.76 10.14a2.52 2.52 0 1 1-2.52 2.52v-2.52h2.52zm0-1.26a2.52 2.52 0 0 1-2.52-2.52v-5.04a2.52 2.52 0 0 1 2.52-2.52h5.04a2.52 2.52 0 0 1 2.52 2.52v5.04a2.52 2.52 0 0 1-2.52 2.52h-5.04z" />
  </svg>
);

export default function IntegrationsDashboard() {
  const router = useRouter();
  const [connections, setConnections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  const fetchConnections = async () => {
    try {
      const response = await api.get('/connections');
      if (response.data && response.data.success) {
        setConnections(response.data.connections);
      }
      setLoading(false);
    } catch (err) {
      setError('Failed to retrieve integration states.');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConnections();

    // Check for success redirect from OAuth callback url
    if (router.query.success === 'true' && router.query.provider) {
      const provName = router.query.provider;
      const formattedName = provName === 'gmail' ? 'Gmail' :
                            provName === 'sheets' ? 'Google Sheets' :
                            provName === 'slack' ? 'Slack' : 'Discord';
      setToastMessage(`Successfully authorized and linked your ${formattedName} account!`);
      
      // Clean query parameters from address bar
      router.replace('/integrations', undefined, { shallow: true });
      
      // Clear toast after delay
      setTimeout(() => setToastMessage(null), 5000);
    }
  }, [router.query]);

  const handleConnect = (provider) => {
    const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
    const token = localStorage.getItem('token');
    if (!token) {
      alert('Your user session is expired. Please login again.');
      return;
    }
    
    // Redirect browser to OAuth initiation route passing token
    window.location.href = `${apiBaseUrl}/api/connections/oauth/${provider}?token=${token}`;
  };

  const handleDisconnect = async (provider) => {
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

  // Maps icons based on provider catalog
  const getProviderIcon = (provider) => {
    switch (provider) {
      case 'gmail':
        return <Mail className="text-rose-500" size={24} />;
      case 'sheets':
        return <FileSpreadsheet className="text-emerald-500" size={24} />;
      case 'slack':
        return <SlackIcon className="text-purple-500" size={24} />;
      case 'discord':
        return <MessageSquare className="text-blue-500" size={24} />;
      default:
        return <Link2 size={24} />;
    }
  };

  const getProviderTitle = (provider) => {
    switch (provider) {
      case 'gmail': return 'Google Gmail';
      case 'sheets': return 'Google Sheets';
      case 'slack': return 'Slack Workspace';
      case 'discord': return 'Discord Webhook';
      default: return provider;
    }
  };

  const getProviderDesc = (provider) => {
    switch (provider) {
      case 'gmail': return 'Fetch emails, monitor labels, and send update email notifications.';
      case 'sheets': return 'Monitor grid row updates and append spreadsheet data cells.';
      case 'slack': return 'Post notifications and alert records into Slack channels.';
      case 'discord': return 'Stream diagnostic reports and logs directly to Discord servers.';
      default: return '';
    }
  };

  return (
    <ProtectedRoute>
      <AppShell>
        <Head>
          <title>Integrations & OAuth | Agent Flow</title>
        </Head>

        {/* Page Header */}
        <div className="mb-8 relative flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-800 dark:text-slate-100 flex items-center gap-2.5">
              <Link2 size={28} className="text-sky-600 dark:text-sky-400" />
              <span>Third-Party Connections</span>
            </h1>
            <p className="text-slate-550 dark:text-slate-400 text-sm mt-1 font-semibold">Manage credentials and OAuth links for visual agent nodes.</p>
          </div>

          {/* Success Toast */}
          {toastMessage && (
            <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 animate-bounce">
              <CheckCircle2 size={14} />
              <span>{toastMessage}</span>
            </div>
          )}
        </div>

        {/* Main Grid content */}
        {loading && connections.length === 0 ? (
          <div className="py-24 text-center">
            <Loader className="animate-spin text-sky-500 dark:text-sky-400 mx-auto mb-4" size={28} />
            <p className="text-slate-500 dark:text-slate-450 text-sm font-semibold">Loading integration channels...</p>
          </div>
        ) : error ? (
          <div className="py-12 text-center max-w-sm mx-auto">
            <AlertTriangle className="text-rose-500 mx-auto mb-3" size={32} />
            <h3 className="font-bold text-slate-800 dark:text-slate-200">Failed to Retrieve Status</h3>
            <p className="text-slate-550 dark:text-slate-400 text-xs mt-1 leading-relaxed">{error}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {connections.map((c) => (
              <div
                key={c.provider}
                className="glass-panel p-6 flex flex-col justify-between hover:border-sky-350 dark:hover:border-sky-900/60 transition-all group"
              >
                <div>
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-850 group-hover:border-sky-100 dark:group-hover:border-sky-950 transition-colors">
                      {getProviderIcon(c.provider)}
                    </div>
                    
                    {/* Status Badge */}
                    {c.connected ? (
                      <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 select-none">
                        <CheckCircle2 size={10} /> CONNECTED
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-slate-900 text-slate-450 dark:text-slate-500 border border-slate-200 dark:border-slate-800 select-none">
                        <XCircle size={10} /> NOT LINKED
                      </span>
                    )}
                  </div>

                  <h3 className="font-bold text-slate-800 dark:text-slate-200 text-base group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">{getProviderTitle(c.provider)}</h3>
                  <p className="text-slate-500 dark:text-slate-400 text-xs mt-1.5 leading-relaxed min-h-[36px] font-semibold">
                    {getProviderDesc(c.provider)}
                  </p>
                </div>

                {/* Footer details & Action */}
                <div className="border-t border-slate-100 dark:border-slate-850 pt-4 mt-6 flex justify-between items-center text-xs">
                  <div>
                    {c.connected ? (
                      <div className="flex flex-col gap-0.5 select-none">
                        <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide">Account Identity</span>
                        <span className="font-bold text-slate-700 dark:text-slate-300 truncate max-w-[150px] sm:max-w-[200px]">
                          {c.email || 'Authorized Account'}
                        </span>
                      </div>
                    ) : (
                      <span className="text-slate-400 dark:text-slate-550 select-none italic font-semibold">Unconfigured channel</span>
                    )}
                  </div>

                  {c.connected ? (
                    <button
                      onClick={() => handleDisconnect(c.provider)}
                      className="px-4 py-2 rounded-xl border border-rose-200 dark:border-rose-500/20 bg-rose-50/50 dark:bg-rose-500/5 hover:bg-rose-100 dark:hover:bg-rose-500/10 text-rose-600 dark:text-rose-400 font-bold cursor-pointer transition-all shadow-sm"
                    >
                      Disconnect
                    </button>
                  ) : (
                    <button
                      onClick={() => handleConnect(c.provider)}
                      className="px-4 py-2 rounded-xl bg-sky-655 dark:bg-sky-600 hover:bg-sky-700 dark:hover:bg-sky-500 text-white font-bold flex items-center gap-1.5 cursor-pointer transition-all shadow-md shadow-sky-600/10"
                    >
                      <span>Connect</span>
                      <ArrowRight size={12} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </AppShell>
    </ProtectedRoute>
  );
}
