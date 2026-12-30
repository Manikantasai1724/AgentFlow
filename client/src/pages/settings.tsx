import type { SettingsData } from '@/types';
import { useState, useEffect } from 'react';
import Head from 'next/head';
import ProtectedRoute from '../components/ProtectedRoute';
import AppShell from '../components/AppShell';
import useAuthStore from '../store/authStore';
import api, { apiErrorMessage } from '../utils/api';
import {
  Settings,
  User,
  Shield,
  Bell,
  CheckCircle2,
  Lock,
  Key
} from 'lucide-react';

export default function PlatformSettings() {
  const { user } = useAuthStore();
  const [saveSuccess, setSaveSuccess] = useState(false);

  const [settings, setSettings] = useState<SettingsData | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const envHealth = settings?.providers;
  const userId = user?.id;
  useEffect(() => {
    if (!userId) return;
    const controller = new AbortController();
    api.get<SettingsData>('/auth/settings', { signal: controller.signal })
      .then(({ data }) => setSettings(data))
      .catch(() => { if (!controller.signal.aborted) setError('Could not load preferences.'); });
    return () => controller.abort();
  }, [userId]);

  const handleSaveSettings = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user || !settings || saving) return;
    setSaving(true);
    setError('');
    try {
      const { data } = await api.put<SettingsData>('/auth/settings', { name: settings.name, notifications: settings.notifications });
      setSettings(data);
      useAuthStore.setState({ user: { ...user, name: data.name } });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not save preferences.'));
    } finally { setSaving(false); }
  };

  return (
    <ProtectedRoute>
      <AppShell>
        <Head>
          <title>Platform Settings | AgentFlow</title>
        </Head>

        {/* Page Header */}
        <div className="mb-8">
          <span className="text-xs uppercase tracking-[0.2em] font-mono font-bold text-[var(--color-text-secondary)]">SECURITY & PREFERENCES</span>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--color-text-primary)] mt-1">Platform Settings</h1>
          <p className="text-[var(--color-text-secondary)] text-xs sm:text-sm mt-1 font-medium">Manage your display name and notification preferences.</p>
        </div>

        {error && <p role="alert" className="text-rose-500">{error}</p>}
        {saveSuccess && (
          <div className="mb-6 p-4 rounded-2xl border border-emerald-200 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 size={16} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>Platform preferences updated successfully.</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main Form Left */}
          <div className="lg:col-span-8 space-y-6">
            {/* Operator Profile */}
            <div className="saas-glass-card p-5 sm:p-8">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-[var(--color-border-subtle)]">
                <div className="w-10 h-10 rounded-full bg-[var(--color-surface)] border border-[var(--color-border-subtle)] flex items-center justify-center text-[var(--color-text-primary)] shrink-0">
                  <User size={18} />
                </div>
                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-[var(--color-text-primary)]">Operator Profile</h2>
                  <p className="text-xs text-[var(--color-text-secondary)]">Update personal identity and contact preferences.</p>
                </div>
              </div>

              <form onSubmit={handleSaveSettings} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono font-bold text-[var(--color-text-primary)] uppercase tracking-wider mb-2">Full Name</label>
                    <input
                      type="text"
                      disabled={!settings || saving}
                      value={settings?.name || ''}
                      onChange={e => { if (!settings) return; setSaveSuccess(false); setSettings({ ...settings, name: e.target.value }); }}
                      className="w-full px-4 py-3 text-sm text-[var(--color-text-primary)] bg-[var(--color-surface)] border border-[var(--color-border-subtle)] rounded-2xl focus:outline-none focus:border-[var(--color-text-primary)] font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono font-bold text-[var(--color-text-primary)] uppercase tracking-wider mb-2">Email Address</label>
                    <input
                      type="email"
                      value={user?.email || ''}
                      readOnly
                      className="w-full px-4 py-3 text-sm text-[var(--color-text-primary)] bg-[var(--color-surface)] border border-[var(--color-border-subtle)] rounded-2xl focus:outline-none focus:border-[var(--color-text-primary)] font-medium"
                    />
                  </div>
                </div>

                <div className="pt-4 flex justify-end">
                  <button
                    type="submit" disabled={!settings || saving}
                    className="w-full sm:w-auto h-11 px-8 rounded-full bg-[var(--color-text-primary)] hover:opacity-90 text-[var(--color-canvas)] text-sm font-semibold transition-all shadow-xs cursor-pointer text-center"
                  >
                    {saving ? 'Saving?' : 'Save name and preferences'}
                  </button>
                </div>
              </form>
            </div>

            {/* Notification Rules */}
            <div className="saas-glass-card p-5 sm:p-8">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-[var(--color-border-subtle)]">
                <div className="w-10 h-10 rounded-full bg-[var(--color-surface)] border border-[var(--color-border-subtle)] flex items-center justify-center text-[var(--color-text-primary)] shrink-0">
                  <Bell size={18} />
                </div>
                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-[var(--color-text-primary)]">Notification Rules</h2>
                  <p className="text-xs text-[var(--color-text-secondary)]">Configure alerts for workflow execution events.</p>
                </div>
              </div>

              <div className="space-y-4">
                {([
                  { type: 'success', label: 'Execution Success Alerts', desc: 'Receive real-time notifications on successful graph completion.' },
                  { type: 'failure', label: 'Workflow Execution Failures', desc: 'Alert immediately when an unrecoverable failure occurs.' },
                  { type: 'warning', label: 'Recovery warnings', desc: 'Show warnings when an operation needs a retry.' },
                ] as const).map((rule, idx) => (
                  <div key={idx} className="flex items-center justify-between p-4 rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--card-bg)] gap-3 sm:gap-4">
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[var(--color-text-primary)]">{rule.label}</div>
                      <div className="text-xs text-[var(--color-text-secondary)] mt-0.5">{rule.desc}</div>
                    </div>
                    <button
                      disabled={!settings || saving}
                      role="switch" aria-label={rule.label} aria-checked={!!settings?.notifications[rule.type]}
                      onClick={() => {
                        if (!settings) return;
                        setSaveSuccess(false);
                        setSettings({ ...settings, notifications: { ...settings.notifications, [rule.type]: !settings.notifications[rule.type] } });
                      }}
                      className={`w-12 h-6 rounded-full p-1 transition-colors cursor-pointer shrink-0 ${settings?.notifications[rule.type] ? 'bg-[var(--color-text-primary)]' : 'bg-[var(--color-border-subtle)]'}`}
                    >
                      <div className={`w-4 h-4 rounded-full bg-[var(--color-canvas)] transition-transform ${settings?.notifications[rule.type] ? 'translate-x-6' : 'translate-x-0'}`}></div>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* System Health Right */}
          <div className="lg:col-span-4 space-y-6">
            <div className="saas-glass-card p-6 sm:p-8">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-[var(--color-border-subtle)]">
                <div className="w-10 h-10 rounded-full bg-[var(--color-text-primary)] text-[var(--color-canvas)] flex items-center justify-center">
                  <Shield size={18} />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-[var(--color-text-primary)]">System Keys</h2>
                  <p className="text-xs text-[var(--color-text-secondary)]">Server configuration</p>
                </div>
              </div>

              <div className="space-y-4 text-xs font-mono">
                <div className="p-4 rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--card-bg)] flex items-center justify-between">
                  <div>
                    <div className="text-[var(--color-text-secondary)] text-[10px] uppercase font-bold">OpenRouter API Key</div>
                    <div className="text-[var(--color-text-primary)] font-bold mt-0.5">{envHealth?.openrouter}</div>
                  </div>

                </div>

                <div className="p-4 rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--card-bg)] flex items-center justify-between">
                  <div>
                    <div className="text-[var(--color-text-secondary)] text-[10px] uppercase font-bold">Google Gemini API Key</div>
                    <div className="text-[var(--color-text-primary)] font-bold mt-0.5">{envHealth?.gemini}</div>
                  </div>

                </div>

                <div className="p-4 rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--card-bg)] flex items-center justify-between">
                  <div>
                    <div className="text-[var(--color-text-secondary)] text-[10px] uppercase font-bold">Credential Vault</div>
                    <div className="text-[var(--color-text-primary)] font-bold mt-0.5">{envHealth?.encryptionKey}</div>
                  </div>

                </div>
              </div>
            </div>
          </div>
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}
