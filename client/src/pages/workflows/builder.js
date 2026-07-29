import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import ProtectedRoute from '../../components/ProtectedRoute';
import AppShell from '../../components/AppShell';
import api from '../../utils/api';
import useWorkflowStore from '../../store/workflowStore';
import {
  BrainCircuit,
  Terminal,
  Play,
  ArrowRight,
  Loader,
  Sparkles,
  Zap,
  CheckCircle2,
  AlertCircle,
  FileCode,
  Tag,
  Share2
} from 'lucide-react';

export default function WorkflowPromptBuilder() {
  const router = useRouter();
  const createWorkflow = useWorkflowStore((state) => state.createWorkflow);

  const [prompt, setPrompt] = useState('');
  const [generating, setGenerating] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [error, setError] = useState(null);
  const [compiledWorkflow, setCompiledWorkflow] = useState(null);

  // Suggested prompt ideas for the operator
  const suggestions = [
    'Read invoices from Gmail, analyze sentiment, and log negative ones in Slack and positive ones in Google Sheets.',
    'Daily at 9am, search Google Sheets for active support tasks and post a alert log to my Discord webhook.',
    'When a new sheet row is modified, analyze data sentiment using AI and notify #ops-alerts channel in Slack.'
  ];

  const steps = [
    'Analyzing prompt syntax & operational requirements...',
    'Resolving third-party trigger connectors...',
    'Formulating execution actions & logical branches...',
    'Optimizing nodes layout & visual grid coordinates...',
    'Finalizing visual graph compilation...'
  ];

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setGenerating(true);
    setError(null);
    setCompiledWorkflow(null);
    setCurrentStep(0);

    // Step interval simulator for visual feedback
    const stepInterval = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev < steps.length - 1) return prev + 1;
        clearInterval(stepInterval);
        return prev;
      });
    }, 950);

    try {
      const response = await api.post('/workflows/generate', { prompt });
      clearInterval(stepInterval);
      setCurrentStep(steps.length - 1);
      
      // Delay slightly for visual effect
      setTimeout(() => {
        setCompiledWorkflow(response.data.workflow);
        setGenerating(false);
      }, 500);
    } catch (err) {
      clearInterval(stepInterval);
      setError(err.response?.data?.message || 'Failed to compile prompt into workflow.');
      setGenerating(false);
    }
  };

  const handleImport = async () => {
    if (!compiledWorkflow) return;
    
    // Save to DB and redirect to builder canvas
    const saved = await createWorkflow(
      compiledWorkflow.name,
      compiledWorkflow.description
    );

    if (saved) {
      // Sync the generated nodes/edges to the database
      try {
        await api.put(`/workflows/${saved._id}`, {
          nodes: compiledWorkflow.nodes,
          edges: compiledWorkflow.edges,
          trigger: compiledWorkflow.trigger,
          tags: compiledWorkflow.tags,
          status: 'draft'
        });
        router.push(`/workflows/${saved._id}`);
      } catch (err) {
        setError('Saved shell but failed to sync node layout.');
      }
    }
  };

  return (
    <ProtectedRoute>
      <AppShell>
        <Head>
          <title>Prompt Builder | Agent Flow</title>
        </Head>

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-800 dark:text-slate-100 flex items-center gap-2.5">
            <BrainCircuit size={28} className="text-sky-655 dark:text-sky-400" />
            <span>AI Prompt Builder</span>
          </h1>
          <p className="text-slate-550 dark:text-slate-400 text-sm mt-1 font-semibold">Compile operational graphs instantly from natural language instructions.</p>
        </div>

        {/* Builder Panel Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-stretch">
          {/* Left panel: Prompt input */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            <div className="glass-panel p-6 flex flex-col h-full bg-white dark:bg-slate-900/30">
              <div className="flex items-center gap-2 text-sky-600 dark:text-sky-400 font-bold text-xs uppercase tracking-wider mb-4 select-none">
                <Terminal size={16} />
                <span>DESCRIBE AUTOMATION</span>
              </div>

              <form onSubmit={handleGenerate} className="flex-1 flex flex-col gap-4">
                <textarea
                  rows={6}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Describe your automation here... (e.g. 'Every day at 9am, read support emails from Gmail and alert Slack')"
                  className="w-full p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 focus:border-sky-500 rounded-xl text-sm font-semibold focus:outline-none text-slate-800 dark:text-slate-200 placeholder:text-slate-400 resize-none flex-1 min-h-[150px]"
                  required
                />

                <button
                  type="submit"
                  disabled={generating}
                  className="w-full py-3.5 bg-sky-600 hover:bg-sky-700 dark:bg-sky-600 dark:hover:bg-sky-500 disabled:opacity-50 text-white rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all shadow-md dark:shadow-sky-600/10 cursor-pointer shrink-0 border border-transparent"
                >
                  {generating ? (
                    <>
                      <Loader className="animate-spin" size={16} />
                      <span>Compiling pipeline...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles size={16} />
                      <span>Compile Visual Graph</span>
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </form>

              {/* Suggestions catalog */}
              <div className="border-t border-slate-100 dark:border-slate-800/80 pt-5 mt-5">
                <span className="text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest block mb-3 select-none">Operator Ideas</span>
                <div className="space-y-2.5">
                  {suggestions.map((s, idx) => (
                    <button
                      key={idx}
                      onClick={() => setPrompt(s)}
                      className="w-full text-left p-3 rounded-xl border border-slate-200 dark:border-slate-850 hover:border-sky-200 dark:hover:border-sky-900 bg-slate-50/50 dark:bg-slate-950/20 text-xs text-slate-500 dark:text-slate-400 hover:text-sky-600 dark:hover:text-sky-300 transition-colors leading-relaxed font-semibold cursor-pointer"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right panel: Graph Preview */}
          <div className="lg:col-span-3 flex flex-col">
            <div className="glass-panel p-6 flex-1 flex flex-col justify-between min-h-[400px] bg-white dark:bg-slate-900/30">
              {/* Empty state */}
              {!generating && !compiledWorkflow && !error && (
                <div className="flex-1 flex flex-col justify-center items-center text-center p-6 my-auto select-none">
                  <div className="w-14 h-14 rounded-2xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-600 dark:text-sky-400 mb-4 animate-pulse">
                    <BrainCircuit size={28} />
                  </div>
                  <h3 className="font-bold text-slate-700 dark:text-slate-200 text-base">Operational Graph Preview</h3>
                  <p className="text-slate-500 dark:text-slate-450 text-xs max-w-sm mt-2 leading-relaxed font-semibold">
                    Type your instructions on the left and click **Compile** to dynamically assemble a structured agent connection layout.
                  </p>
                </div>
              )}

              {/* Generating Loader state */}
              {generating && (
                <div className="flex-1 flex flex-col justify-center p-6 my-auto max-w-md mx-auto w-full">
                  <div className="flex items-center gap-3 mb-6">
                    <Loader className="animate-spin text-sky-600 dark:text-sky-400 shrink-0" size={24} />
                    <div>
                      <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200">AI Compiler Executing</h4>
                      <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5 font-semibold">Assembling logical canvas links...</p>
                    </div>
                  </div>
                  
                  {/* Step progress list */}
                  <div className="space-y-3 font-mono text-[11px] text-slate-500 dark:text-slate-400 border-l border-slate-250 dark:border-slate-800 pl-4 ml-3">
                    {steps.map((step, idx) => {
                      const isActive = idx === currentStep;
                      const isCompleted = idx < currentStep;
                      return (
                        <div key={idx} className="flex items-center gap-2">
                          <span className={`w-1.5 h-1.5 rounded-full ${
                            isCompleted ? 'bg-sky-500 dark:bg-sky-400' : isActive ? 'bg-sky-500 dark:bg-sky-400 animate-ping' : 'bg-slate-300 dark:bg-slate-800'
                          }`}></span>
                          <span className={`${
                            isCompleted ? 'text-slate-400 dark:text-slate-550 line-through font-normal' : isActive ? 'text-sky-655 dark:text-sky-400 font-bold' : 'text-slate-400 dark:text-slate-650'
                          }`}>{step}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Compilation Failure alert */}
              {error && (
                <div className="flex-1 flex flex-col justify-center items-center text-center p-6 my-auto max-w-md mx-auto">
                  <AlertCircle size={36} className="text-rose-500 mb-3" />
                  <h3 className="font-bold text-slate-800 dark:text-slate-200">Compilation Error</h3>
                  <p className="text-slate-550 dark:text-slate-405 text-xs mt-2 leading-relaxed font-semibold">{error}</p>
                </div>
              )}

              {/* Compilation Success preview grid */}
              {compiledWorkflow && (
                <div className="flex-1 flex flex-col justify-between h-full">
                  <div className="space-y-6">
                    {/* Header Details */}
                    <div className="flex flex-col sm:flex-row justify-between items-start gap-4 pb-4 border-b border-slate-100 dark:border-slate-850">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">{compiledWorkflow.name}</h3>
                          <span className="px-2.5 py-0.5 rounded-full text-[9px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 font-bold uppercase tracking-wider">Ready</span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed font-semibold">{compiledWorkflow.description}</p>
                      </div>

                      {/* Display Tags */}
                      <div className="flex flex-wrap gap-1">
                        {compiledWorkflow.tags.map((t, idx) => (
                          <span key={idx} className="flex items-center gap-1 px-2 py-0.5 rounded text-[10px] bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 text-slate-500 dark:text-slate-400 font-bold">
                            <Tag size={8} /> {t}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Nodes flow layout preview */}
                    <div className="space-y-3">
                      <span className="text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest block select-none">Assembled Nodes</span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {compiledWorkflow.nodes.map((node) => (
                          <div
                            key={node.id}
                            className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 flex items-center justify-between text-xs hover:border-sky-350 dark:hover:border-sky-950 transition-all font-semibold"
                          >
                            <div className="flex flex-col gap-0.5">
                              <span className="font-bold text-slate-700 dark:text-slate-200">{node.data.label}</span>
                              <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                                {node.type}
                              </span>
                            </div>
                            <div className={`w-2 h-2 rounded-full shrink-0 ${
                              node.type.includes('trigger') ? 'bg-sky-400' :
                              node.type.includes('action') ? 'bg-purple-400' :
                              node.type.includes('prompt') ? 'bg-pink-400' : 'bg-amber-400'
                            }`}></div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Edges links details */}
                    <div className="space-y-3">
                      <span className="text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest block select-none">Configured Links</span>
                      <div className="flex flex-wrap gap-2 text-[10px] font-mono text-slate-550 dark:text-slate-400 font-bold">
                        {compiledWorkflow.edges.map((edge) => (
                          <span key={edge.id} className="px-2 py-1 rounded bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850">
                            {edge.source} &rarr; {edge.target}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Actions footer */}
                  <button
                    onClick={handleImport}
                    className="w-full py-3.5 bg-sky-600 hover:bg-sky-700 dark:bg-sky-600 dark:hover:bg-sky-500 text-white rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all shadow-md dark:shadow-sky-600/10 cursor-pointer mt-6 border border-transparent"
                  >
                    <Zap size={16} />
                    <span>Import and Edit on Canvas</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}
