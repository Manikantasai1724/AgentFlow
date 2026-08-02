import { useState } from 'react';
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
  Sparkles,
  Zap,
  CheckCircle2,
  AlertCircle,
  FileCode,
  Tag
} from 'lucide-react';

export default function WorkflowPromptBuilder() {
  const router = useRouter();
  const createWorkflow = useWorkflowStore((state) => state.createWorkflow);

  const [prompt, setPrompt] = useState('');
  const [generating, setGenerating] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [error, setError] = useState(null);
  const [compiledWorkflow, setCompiledWorkflow] = useState(null);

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

  const handleGenerate = async (e) => {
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
      const response = await api.post('/workflows/generate', { prompt });
      clearInterval(stepInterval);
      setCurrentStep(steps.length - 1);
      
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
    
    const saved = await createWorkflow(
      compiledWorkflow.name,
      compiledWorkflow.description
    );

    if (saved) {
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
        router.push(`/workflows/${saved._id}`);
      }
    }
  };

  return (
    <ProtectedRoute>
      <AppShell>
        <Head>
          <title>AI Workflow Generator | AgentFlow</title>
        </Head>

        {/* Page Header */}
        <div className="mb-8">
          <span className="text-xs uppercase tracking-[0.2em] font-mono font-bold text-[#8C8880]">PROMPT COMPILER</span>
          <h1 className="text-3xl font-bold tracking-tight text-[#181818] mt-1">Generate Workflow Graph</h1>
          <p className="text-[#8C8880] text-sm mt-1 font-medium">Describe your automation in plain English. Multi-Agent Compiler builds the visual DAG graph.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Prompt Input Area */}
          <div className="lg:col-span-7 space-y-6">
            <div className="saas-glass-card p-6 sm:p-8">
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-[#D9D7D0]">
                <div className="w-10 h-10 rounded-full bg-[#181818] text-white flex items-center justify-center">
                  <Terminal size={18} />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-[#181818]">Natural Language Instruction</h2>
                  <p className="text-xs text-[#8C8880]">State triggers, AI nodes, and action channels.</p>
                </div>
              </div>

              {error && (
                <div className="mb-6 p-4 rounded-2xl border border-rose-200 bg-rose-50 text-rose-700 text-xs font-medium flex items-start gap-3">
                  <AlertCircle className="mt-0.5 shrink-0" size={16} />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleGenerate} className="space-y-4">
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="e.g. Read new emails from Gmail. If sentiment is negative, post alert to Slack, else log details in Google Sheets."
                  className="w-full h-40 p-4 text-sm text-[#181818] bg-[#F0EFEB] border border-[#D9D7D0] rounded-2xl focus:outline-none focus:border-[#181818] transition-all font-mono leading-relaxed"
                  required
                />

                <div className="flex items-center justify-between pt-2">
                  <span className="text-xs text-[#8C8880] font-mono">AgentFlow Compiler v2.4</span>
                  <button
                    type="submit"
                    disabled={generating || !prompt.trim()}
                    className="h-12 px-8 rounded-full bg-[#181818] hover:bg-black disabled:opacity-50 text-[#FAF9F5] text-sm font-semibold flex items-center gap-2 transition-all shadow-md cursor-pointer"
                  >
                    {generating ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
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
              <div className="mt-8 pt-6 border-t border-[#D9D7D0]">
                <span className="text-xs font-mono font-bold text-[#8C8880] uppercase tracking-wider block mb-3">Try Prompt Presets</span>
                <div className="space-y-2">
                  {suggestions.map((s, idx) => (
                    <button
                      key={idx}
                      onClick={() => setPrompt(s)}
                      className="w-full p-3 rounded-xl bg-white border border-[#D9D7D0] text-left text-xs text-[#181818] hover:border-[#181818] transition-all font-mono"
                    >
                      "{s}"
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Compilation Result Right */}
          <div className="lg:col-span-5 space-y-6">
            <div className="saas-glass-card p-6 sm:p-8">
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#D9D7D0]">
                <h2 className="text-xl font-bold text-[#181818]">Compiled Graph Preview</h2>
                {compiledWorkflow && (
                  <span className="px-3 py-1 rounded-full text-[10px] font-mono font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    COMPILED OK
                  </span>
                )}
              </div>

              {generating ? (
                <div className="py-16 text-center space-y-4">
                  <div className="w-10 h-10 border-2 border-[#181818] border-t-transparent rounded-full animate-spin mx-auto"></div>
                  <p className="text-xs font-mono text-[#181818] font-bold">{steps[currentStep]}</p>
                </div>
              ) : compiledWorkflow ? (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-bold text-[#181818]">{compiledWorkflow.name}</h3>
                    <p className="text-xs text-[#8C8880] mt-1">{compiledWorkflow.description}</p>
                  </div>

                  {/* Nodes List */}
                  <div className="space-y-3 font-mono text-xs">
                    {compiledWorkflow.nodes?.map((node, idx) => (
                      <div key={node.id || idx} className="p-3.5 rounded-2xl border border-[#D9D7D0] bg-white flex items-center justify-between shadow-xs">
                        <div className="flex items-center gap-3">
                          <span className="w-2.5 h-2.5 rounded-full bg-[#181818]"></span>
                          <span className="font-bold text-[#181818]">{node.data?.label || node.id}</span>
                        </div>
                        <span className="text-[10px] text-[#8C8880] uppercase font-bold px-2 py-0.5 bg-[#F0EFEB] rounded-full">
                          {node.type || 'action'}
                        </span>
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={handleImport}
                    className="w-full h-12 rounded-full bg-[#181818] text-white font-semibold text-sm flex items-center justify-center gap-2 hover:bg-black transition-all shadow-md"
                  >
                    <span>Open in React Flow Canvas</span>
                    <ArrowRight size={16} />
                  </button>
                </div>
              ) : (
                <div className="py-20 text-center border border-dashed border-[#D9D7D0] rounded-2xl">
                  <Sparkles size={32} className="mx-auto text-[#8C8880] mb-2" />
                  <p className="text-[#8C8880] text-xs font-medium">Enter a prompt and compile to preview the graph nodes.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}
