import type { WorkflowDraft, WorkflowResponse } from '@/types';
import { useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import ProtectedRoute from '../../components/ProtectedRoute';
import AppShell from '../../components/AppShell';
import api, { apiErrorMessage } from '../../utils/api';
import {
  BrainCircuit,
  Terminal,
  Play,
  ArrowRight,
  Sparkles,
  Zap,
  CheckCircle2,
  AlertCircle,
  FileCode,
  Tag
} from 'lucide-react';

export default function WorkflowPromptBuilder() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  const [prompt, setPrompt] = useState('');
  const [generating, setGenerating] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [compiledWorkflow, setCompiledWorkflow] = useState<WorkflowDraft | null>(null);

  const suggestions = [
    'Read invoices from Gmail, analyze sentiment, and log negative ones in Slack and positive ones in Google Sheets.',
    'Daily at 9am, search Google Sheets for active support tasks and post an alert log to my Discord webhook.',
    'When a new sheet row is modified, analyze data sentiment using AI and notify #ops-alerts channel in Slack.'
  ];

  const steps = [
    'Analyzing prompt syntax & operational requirements...',
    'Resolving third-party trigger connectors...',
    'Formulating execution actions & logical branches...',
    'Optimizing nodes layout & visual grid coordinates...',
    'Finalizing visual graph compilation...'
  ];

  const handleGenerate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setGenerating(true);
    setError(null);
    setCompiledWorkflow(null);
    setCurrentStep(0);

    const stepInterval = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev < steps.length - 1) return prev + 1;
        clearInterval(stepInterval);
        return prev;
      });
    }, 950);

    try {
      const response = await api.post<{ workflow: WorkflowDraft }>('/workflows/generate', { prompt });
      clearInterval(stepInterval);
      setCurrentStep(steps.length - 1);

      setTimeout(() => {
        setCompiledWorkflow(response.data.workflow);
        setGenerating(false);
      }, 500);
    } catch (err) {
      clearInterval(stepInterval);
      setError(apiErrorMessage(err, 'Failed to compile prompt into workflow.'));
      setGenerating(false);
    }
  };

  const handleImport = async (graph: WorkflowDraft | Pick<WorkflowDraft, 'name'>) => {
    if (saving) return;
    setSaving(true);
    setError(null);
    try {
      const { data } = await api.post<WorkflowResponse>('/workflows', graph);
      await router.push('/workflows/' + data.workflow._id);
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not save the workflow. Please retry.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <ProtectedRoute>
      <AppShell>
        <Head>
          <title>AI Workflow Generator | AgentFlow</title>
        </Head>

        {/* Page Header */}
        {/* Page Header */}
        <div className="mb-6 sm:mb-8">
          <span className="text-xs uppercase tracking-[0.2em] font-mono font-bold text-[var(--color-text-secondary)]">PROMPT COMPILER</span>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--color-text-primary)] mt-1">Generate Workflow Graph</h1>
          <p className="text-[var(--color-text-secondary)] text-xs sm:text-sm mt-1 font-medium">Describe your automation in plain English. Multi-Agent Compiler builds the visual DAG graph.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
          {/* Prompt Input Area */}
          <div className="lg:col-span-7 space-y-6">
            <div className="saas-glass-card p-4 sm:p-6 lg:p-8">
              <div className="flex items-center gap-3 mb-5 sm:mb-6 pb-4 border-b border-[var(--color-border-subtle)]">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[var(--color-text-primary)] text-[var(--color-canvas)] flex items-center justify-center shrink-0">
                  <Terminal size={17} />
                </div>
                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-[var(--color-text-primary)]">Natural Language Instruction</h2>
                  <p className="text-xs text-[var(--color-text-secondary)]">State triggers, AI nodes, and action channels.</p>
                </div>
              </div>

              <button type="button" className="mb-4 text-sm font-semibold underline underline-offset-4" disabled={generating || saving} onClick={() => handleImport({ name: 'Untitled Workflow' })}>Start with a blank canvas</button>

              {error && (
                <div className="mb-6 p-4 rounded-2xl border border-rose-200 bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:border-rose-800 dark:text-rose-300 text-xs font-medium flex items-start gap-3">
                  <AlertCircle className="mt-0.5 shrink-0" size={16} />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleGenerate} className="space-y-4">
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="e.g. Read new emails from Gmail. If sentiment is negative, post alert to Slack, else log details in Google Sheets."
                  className="w-full h-36 sm:h-40 p-3.5 sm:p-4 text-xs sm:text-sm text-[var(--color-text-primary)] bg-[var(--color-surface)] border border-[var(--color-border-subtle)] rounded-2xl focus:outline-none focus:border-[var(--color-text-primary)] transition-all font-mono leading-relaxed"
                  required
                />

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
                  <span className="text-[11px] sm:text-xs text-[var(--color-text-secondary)] font-mono text-center sm:text-left">AgentFlow Compiler v2.4</span>
                  <button
                    type="submit"
                    disabled={saving || generating || !prompt.trim()}
                    className="h-11 sm:h-12 px-6 sm:px-8 rounded-full bg-[var(--color-text-primary)] hover:opacity-90 disabled:opacity-50 text-[var(--color-canvas)] text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer w-full sm:w-auto"
                  >
                    {generating ? (
                      <>
                        <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                        <span>Compiling DAG...</span>
                      </>
                    ) : (
                      <>
                        <BrainCircuit size={16} />
                        <span>Compile Workflow</span>
                      </>
                    )}
                  </button>
                </div>
              </form>

              {/* Suggestions */}
              <div className="mt-6 sm:mt-8 pt-5 sm:pt-6 border-t border-[var(--color-border-subtle)]">
                <span className="text-xs font-mono font-bold text-[var(--color-text-secondary)] uppercase tracking-wider block mb-3">Try Prompt Presets</span>
                <div className="space-y-2">
                  {suggestions.map((s, idx) => (
                    <button
                      key={idx}
                      onClick={() => setPrompt(s)}
                      className="w-full p-2.5 sm:p-3 rounded-xl bg-[var(--card-bg)] border border-[var(--color-border-subtle)] text-left text-[11px] sm:text-xs text-[var(--color-text-primary)] hover:border-[var(--color-text-primary)] transition-all font-mono cursor-pointer break-words leading-relaxed"
                    >
                      &ldquo;{s}&rdquo;
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Compilation Result Right */}
          <div className="lg:col-span-5 space-y-6">
            <div className="saas-glass-card p-6 sm:p-8">
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-[var(--color-border-subtle)]">
                <h2 className="text-xl font-bold text-[var(--color-text-primary)]">Compiled Graph Preview</h2>
                {compiledWorkflow && (
                  <span className="px-3 py-1 rounded-full text-[10px] font-mono font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                    COMPILED OK
                  </span>
                )}
              </div>

              {generating ? (
                <div className="py-16 text-center space-y-4">
                  <div className="w-10 h-10 border-2 border-[var(--color-text-primary)] border-t-transparent rounded-full animate-spin mx-auto"></div>
                  <p className="text-xs font-mono text-[var(--color-text-primary)] font-bold">{steps[currentStep]}</p>
                </div>
              ) : compiledWorkflow ? (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-bold text-[var(--color-text-primary)]">{compiledWorkflow.name}</h3>
                    <p className="text-xs text-[var(--color-text-secondary)] mt-1">{compiledWorkflow.description}</p>
                  </div>

                  {/* Nodes List */}
                  <div className="space-y-3 font-mono text-xs">
                    {compiledWorkflow.nodes?.map((node, idx) => (
                      <div key={node.id || idx} className="p-3.5 rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--card-bg)] flex items-center justify-between shadow-xs">
                        <div className="flex items-center gap-3">
                          <span className="w-2.5 h-2.5 rounded-full bg-[var(--color-text-primary)]"></span>
                          <span className="font-bold text-[var(--color-text-primary)]">{node.data?.label || node.id}</span>
                        </div>
                        <span className="text-[10px] text-[var(--color-text-secondary)] uppercase font-bold px-2 py-0.5 bg-[var(--color-surface)] rounded-full">
                          {node.type || 'action'}
                        </span>
                      </div>
                    ))}
                  </div>

                  <button
                    disabled={saving}
                    onClick={() => handleImport(compiledWorkflow)}
                    className="w-full h-12 rounded-full bg-[var(--color-text-primary)] text-[var(--color-canvas)] font-semibold text-sm flex items-center justify-center gap-2 hover:opacity-90 transition-all shadow-md cursor-pointer"
                  >
                    <span>Open in React Flow Canvas</span>
                    <ArrowRight size={16} />
                  </button>
                </div>
              ) : (
                <div className="py-20 text-center border border-dashed border-[var(--color-border-subtle)] rounded-2xl">
                  <Sparkles size={32} className="mx-auto text-[var(--color-text-secondary)] mb-2" />
                  <p className="text-[var(--color-text-secondary)] text-xs font-medium">Enter a prompt and compile to preview the graph nodes.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}
