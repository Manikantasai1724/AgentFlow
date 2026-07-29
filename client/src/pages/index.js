import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import useAuthStore from '../store/authStore';
import { ArrowRight, Bot, Cpu, Network, Play, ShieldAlert, Sparkles, Terminal, Sun, Moon } from 'lucide-react';

export default function Home() {
  const { user } = useAuthStore();
  const [theme, setTheme] = useState('light');

  // Initialize theme on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedTheme = localStorage.getItem('theme') || 'light';
      setTheme(savedTheme);
      if (savedTheme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    }
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    if (typeof window !== 'undefined') {
      localStorage.setItem('theme', nextTheme);
      if (nextTheme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    }
  };

  return (
    <>
      <Head>
        <title>Agent Flow | Multi-Agent Operations Automation Platform</title>
        <meta name="description" content="Describe your automation workflow in plain English and compile it into an executable agentic graph with real-time healing, validation, and analytics." />
      </Head>

      <div className="min-h-screen bg-slate-50 dark:bg-[#090d16] text-slate-800 dark:text-slate-100 flex flex-col relative overflow-hidden font-sans transition-colors duration-200">
        {/* Decorative Glow Highlights */}
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-sky-500/5 dark:bg-sky-500/10 rounded-full blur-[160px] pointer-events-none"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-500/5 dark:bg-indigo-500/10 rounded-full blur-[160px] pointer-events-none"></div>

        {/* Global Navigation */}
        <header className="w-full border-b border-slate-200 dark:border-slate-850 bg-white/60 dark:bg-[#090d16]/40 backdrop-blur-md px-6 py-4 flex items-center justify-between z-10 transition-colors duration-200 shadow-sm">
          <div className="flex items-center gap-2 font-extrabold text-xl tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-600 dark:from-sky-400 dark:via-blue-400 dark:to-indigo-400 select-none">
            <span>Agent Flow</span>
          </div>
          
          <div className="flex items-center gap-4">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:border-slate-350 dark:hover:border-slate-700 transition-all cursor-pointer"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            {user ? (
              <Link href="/dashboard" className="px-4 py-2 rounded-xl text-sm font-bold border border-sky-500/30 bg-sky-500/10 text-sky-600 dark:text-sky-400 hover:bg-sky-500/20 transition-all shadow-sm">
                Console Dashboard
              </Link>
            ) : (
              <>
                <Link href="/login" className="text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 text-sm font-bold transition-colors">
                  Sign In
                </Link>
                <Link href="/register" className="px-4 py-2 rounded-xl text-sm font-bold bg-sky-600 hover:bg-sky-700 dark:bg-sky-600 dark:hover:bg-sky-500 text-white transition-all shadow-md shadow-sky-600/10">
                  Get Started
                </Link>
              </>
            )}
          </div>
        </header>

        {/* Hero Section */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-16 sm:py-24 flex flex-col items-center text-center z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20 mb-6 select-none animate-pulse">
            <Sparkles size={12} />
            <span>Next-Generation Operational AI Orchestration</span>
          </div>
          
          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight max-w-4xl leading-tight text-slate-900 dark:text-white">
            Turn Natural Language into{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-600 dark:from-sky-400 dark:via-blue-400 dark:to-indigo-400">
              Executable Workflows
            </span>
          </h1>

          <p className="text-slate-500 dark:text-slate-400 text-base sm:text-lg max-w-2xl mt-6 leading-relaxed font-semibold">
            Describe an automation in plain English. Agentflow compiles it into a visual graph and executes it using an autonomous chain of cooperating AI agents.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 mt-8">
            {user ? (
              <Link href="/dashboard" className="px-8 py-4 rounded-xl text-base font-bold bg-sky-600 hover:bg-sky-700 dark:bg-sky-600 dark:hover:bg-sky-500 text-white flex items-center gap-2 transition-all shadow-md shadow-sky-600/15">
                <span>Enter Operator Console</span>
                <ArrowRight size={18} />
              </Link>
            ) : (
              <>
                <Link href="/register" className="px-8 py-4 rounded-xl text-base font-bold bg-sky-600 hover:bg-sky-700 dark:bg-sky-600 dark:hover:bg-sky-500 text-white flex items-center gap-2 transition-all shadow-md shadow-sky-600/15">
                  <span>Start Automating Free</span>
                  <ArrowRight size={18} />
                </Link>
                <Link href="/login" className="px-8 py-4 rounded-xl text-base font-bold border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/40 text-slate-600 dark:text-slate-350 hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-slate-700 transition-all shadow-sm">
                  Sign In to Platform
                </Link>
              </>
            )}
          </div>

          {/* Prompt-to-Workflow Compilation Preview */}
          <div className="w-full max-w-4xl mt-16 p-2.5 rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-white/40 dark:bg-slate-900/10 backdrop-blur-md shadow-lg">
            <div className="border border-slate-200 dark:border-slate-800/80 rounded-xl bg-white dark:bg-[#090d16] overflow-hidden flex flex-col">
              <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-900 flex items-center justify-between bg-slate-50 dark:bg-[#090d16] select-none">
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-rose-450 dark:bg-rose-500/80"></span>
                  <span className="w-3 h-3 rounded-full bg-amber-450 dark:bg-amber-500/80"></span>
                  <span className="w-3 h-3 rounded-full bg-emerald-450 dark:bg-emerald-500/80"></span>
                </div>
                <div className="text-xs text-slate-400 dark:text-slate-500 font-mono">agentflow: prompt_compiler.sh</div>
                <div className="w-4"></div>
              </div>
              
              <div className="p-6 flex flex-col md:flex-row gap-6 text-left">
                {/* Prompt block */}
                <div className="flex-1 flex flex-col gap-4">
                  <div className="flex items-center gap-2 text-sky-600 dark:text-sky-400 font-bold text-xs uppercase tracking-wider">
                    <Terminal size={16} />
                    <span>OPERATOR PROMPT</span>
                  </div>
                  <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-800/60 bg-slate-50 dark:bg-slate-950/40 font-mono text-xs leading-relaxed text-slate-650 dark:text-slate-300">
                    "Read new customer support emails from Gmail. Use AI to classify their sentiment. If the sentiment is negative, post an alert to Slack, else append the feedback details to my Google Sheet."
                  </div>
                  <div className="flex items-center gap-2 text-sky-600 dark:text-sky-400 font-bold text-xs uppercase tracking-wider mt-2">
                    <Play size={16} />
                    <span>AGENT LOG EVENTS</span>
                  </div>
                  <div className="space-y-2 font-mono text-[10px] text-slate-500 dark:text-slate-400">
                    <p className="flex items-center gap-2"><span className="text-purple-600 dark:text-purple-400 font-bold">[PLANNER]</span> Graph parsed successfully. Confidence: 0.94</p>
                    <p className="flex items-center gap-2"><span className="text-sky-655 dark:text-sky-400 font-bold">[EXECUTION]</span> Subscribed to Gmail inbox hook...</p>
                    <p className="flex items-center gap-2"><span className="text-amber-550 dark:text-amber-400 font-bold">[VALIDATION]</span> Sentiment analysis output verified: 'negative'</p>
                    <p className="flex items-center gap-2"><span className="text-emerald-600 dark:text-emerald-450 font-bold">[MONITORING]</span> Posted warning card to Slack channel #alerts</p>
                  </div>
                </div>

                {/* Graph preview */}
                <div className="flex-1 border border-slate-100 dark:border-slate-850 rounded-xl bg-slate-50/50 dark:bg-slate-900/10 p-5 flex flex-col items-center justify-center gap-4 relative min-h-[250px]">
                  <div className="absolute top-2 right-2 flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[9px] font-bold bg-sky-500/10 text-sky-600 dark:text-sky-350 border border-sky-500/20">
                    <span className="w-1.5 h-1.5 bg-sky-400 rounded-full animate-ping"></span>
                    <span>Graph Preview</span>
                  </div>
                  
                  <div className="w-full space-y-3.5 relative z-10">
                    <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 flex items-center justify-between text-xs shadow-sm">
                      <span className="font-bold text-sky-600 dark:text-sky-400">Gmail Trigger</span>
                      <span className="px-1.5 py-0.5 bg-slate-100 dark:bg-slate-900 rounded text-[10px] text-slate-500 dark:text-slate-400 font-bold">On New Email</span>
                    </div>
                    <div className="w-0.5 h-4 bg-sky-500/40 dark:bg-sky-500/30 mx-auto"></div>
                    <div className="p-3.5 rounded-xl border border-sky-100 dark:border-sky-500/20 bg-sky-50/40 dark:bg-sky-500/5 flex items-center justify-between text-xs shadow-sm">
                      <span className="font-bold text-indigo-600 dark:text-indigo-400">AI Sentiment Classifier</span>
                      <span className="px-1.5 py-0.5 bg-sky-500/10 rounded text-[10px] text-sky-600 dark:text-sky-400 font-bold">LLM Node</span>
                    </div>
                    <div className="flex justify-between w-full px-8">
                      <div className="w-0.5 h-6 bg-sky-500/40 dark:bg-sky-500/30"></div>
                      <div className="w-0.5 h-6 bg-sky-500/40 dark:bg-sky-500/30"></div>
                    </div>
                    <div className="flex gap-4">
                      <div className="flex-1 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 flex flex-col gap-1 text-[10px] shadow-sm">
                        <span className="font-bold text-rose-500">Slack Notification</span>
                        <span className="text-slate-450 dark:text-slate-500 font-bold">Post #urgent</span>
                      </div>
                      <div className="flex-1 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 flex flex-col gap-1 text-[10px] shadow-sm">
                        <span className="font-bold text-slate-600 dark:text-slate-350">Google Sheets</span>
                        <span className="text-slate-450 dark:text-slate-500 font-bold">Append Row</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Value Propositions */}
          <div className="w-full max-w-5xl mt-24 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass-panel-interactive p-6 text-left">
              <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-600 dark:text-sky-400 mb-4">
                <Network size={20} />
              </div>
              <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100">Multi-Agent Chain</h3>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-2 leading-relaxed font-semibold">
                Workflows run through Planner, Execution, Validation, Recovery, and Monitoring agents to guarantee execution safety and error resolution.
              </p>
            </div>
            
            <div className="glass-panel-interactive p-6 text-left">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400 mb-4">
                <ShieldAlert size={20} />
              </div>
              <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100">Self-Healing Execution</h3>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-2 leading-relaxed font-semibold">
                The Recovery Agent intercepts API timeouts, rate limits, and missing fields, automatically scheduling retries or repairing configuration errors.
              </p>
            </div>

            <div className="glass-panel-interactive p-6 text-left">
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-600 dark:text-purple-400 mb-4">
                <Cpu size={20} />
              </div>
              <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100">Real OAuth Integrations</h3>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-2 leading-relaxed font-semibold">
                Secure connection layers encrypting access credentials for production access to Slack channels, Gmail inboxes, and Google Sheets files.
              </p>
            </div>
          </div>
        </main>

        <footer className="w-full border-t border-slate-200 dark:border-slate-850 px-6 py-6 text-center text-slate-450 dark:text-slate-500 text-xs z-10 bg-white/20 dark:bg-[#090d16]/40 transition-colors duration-200">
          <p className="font-bold">© {new Date().getFullYear()} Agent Flow. All Rights Reserved. Built for Autonomous Operations.</p>
        </footer>
      </div>
    </>
  );
}
