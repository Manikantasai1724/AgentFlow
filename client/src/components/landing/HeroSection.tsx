import { motion } from 'framer-motion';
import Link from 'next/link';
import useAuthStore from '@/store/authStore';
import { ArrowRight, Terminal, BrainCircuit } from 'lucide-react';

export default function HeroSection() {
  const { user } = useAuthStore();

  return (
    <section className="pt-28 sm:pt-40 pb-16 sm:pb-24 px-4 sm:px-6 md:px-12 flex flex-col items-center text-center overflow-hidden">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold uppercase tracking-[0.14em] sm:tracking-[0.18em] text-[var(--color-text-secondary)] bg-[var(--color-surface)] border border-[var(--color-border-subtle)] mb-6 sm:mb-8 max-w-full text-center"
      >
        <span className="w-2 h-2 rounded-full bg-[var(--color-text-primary)] shrink-0"></span>
        <span className="truncate">Multi-Agent Operations Automation Substrate</span>
      </motion.div>

      <motion.h1
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
        className="text-3xl sm:text-6xl lg:text-[84px] font-bold tracking-[-0.035em] leading-[1.08] sm:leading-[1.02] text-[var(--color-text-primary)] max-w-[960px] mx-auto text-balance break-words"
      >
        Turn Natural Language into Executable Workflows
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className="text-base sm:text-lg lg:text-[20px] text-[var(--color-text-secondary)] max-w-[680px] mt-6 sm:mt-8 leading-relaxed font-normal text-balance px-2"
      >
        Describe an automation in plain English. AgentFlow compiles it into a visual graph and executes it using an autonomous chain of cooperating AI agents with self-healing retries across Gmail, Slack, Discord, and Google Sheets.
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5 sm:gap-4 mt-8 sm:mt-10 w-full sm:w-auto px-4"
      >
        {user ? (
          <Link
            href="/dashboard"
            className="h-12 sm:h-14 px-7 sm:px-8 rounded-full bg-[var(--color-text-primary)] text-[var(--color-canvas)] text-sm sm:text-base font-semibold hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-2.5 sm:gap-3 shadow-xl shadow-black/10 w-full sm:w-auto"
          >
            <span>Open Operator Console</span>
            <ArrowRight size={18} />
          </Link>
        ) : (
          <>
            <Link
              href="/register"
              className="h-12 sm:h-14 px-7 sm:px-8 rounded-full bg-[var(--color-text-primary)] text-[var(--color-canvas)] text-sm sm:text-base font-semibold hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-2.5 sm:gap-3 shadow-xl shadow-black/10 w-full sm:w-auto"
            >
              <span>Compile Automation Prompt</span>
              <ArrowRight size={18} />
            </Link>
            <Link
              href="/workflows/builder"
              className="h-12 sm:h-14 px-7 sm:px-8 rounded-full border border-[var(--color-border-subtle)] bg-[var(--color-surface)] text-[var(--color-text-primary)] text-sm sm:text-base font-semibold hover:bg-[var(--color-card-soft)] transition-all duration-200 flex items-center justify-center gap-2 w-full sm:w-auto"
            >
              <BrainCircuit size={18} />
              <span>Try Interactive Builder</span>
            </Link>
          </>
        )}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.9, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-[1340px] mt-12 sm:mt-20 p-2 sm:p-4 rounded-[32px] sm:rounded-[44px] border border-[var(--color-border-subtle)] bg-[var(--color-surface)] shadow-2xl"
      >
        <div className="relative w-full min-h-[480px] sm:min-h-[580px] lg:h-[680px] rounded-[26px] sm:rounded-[36px] overflow-hidden bg-mesh-warm flex flex-col justify-between p-4 sm:p-8 lg:p-12 text-white gap-6">
          <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/60 pointer-events-none" />

          <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-[11px] sm:text-xs font-mono">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0"></span>
              <span className="truncate">5-AGENTIC CHAIN // SUBSTRATE ONLINE</span>
            </div>

            <div className="hidden md:flex items-center gap-4 text-xs text-white/70 font-mono">
              <span>ORCHESTRATOR: LANGGRAPH</span>
              <span>•</span>
              <span>LIVE RETRIES: BULLMQ</span>
              <span>•</span>
              <span>STREAM: SOCKET.IO</span>
            </div>
          </div>

          <div className="relative z-10 max-w-3xl mx-auto w-full my-auto">
            <div className="p-4 sm:p-8 rounded-2xl sm:rounded-3xl bg-black/50 backdrop-blur-xl border border-white/15 shadow-2xl text-left font-mono">
              <div className="flex items-center justify-between pb-3 sm:pb-4 border-b border-white/10 mb-3 sm:mb-4">
                <div className="flex items-center gap-2">
                  <Terminal size={14} className="text-amber-300" />
                  <span className="text-xs text-white/70 font-bold">prompt_compiler.sh</span>
                </div>
                <span className="text-[10px] text-emerald-300 px-2 py-0.5 rounded bg-emerald-500/20 font-bold">CONF: 0.96</span>
              </div>

              <div className="space-y-3 text-xs sm:text-sm">
                <div className="text-white/90 font-medium leading-relaxed">
                  <span className="text-amber-300 font-bold">&gt; PROMPT:</span> &ldquo;Read new customer support emails from Gmail. Use AI to classify sentiment. If negative, post alert to Slack #urgent, else append details to Google Sheet.&rdquo;
                </div>
                <div className="pl-3 sm:pl-4 border-l-2 border-emerald-400/50 space-y-1.5 text-white/75 text-[11px] sm:text-xs">
                  <p className="text-purple-300 flex items-start gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-400 mt-1 shrink-0"></span>
                    <span>[PLANNER AGENT] Compiled 4-node DAG graph [Gmail → LLM → Slack | Sheets]</span>
                  </p>
                  <p className="text-sky-300 flex items-start gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-sky-400 mt-1 shrink-0"></span>
                    <span>[EXECUTION AGENT] Subscribed to Gmail inbox OAuth webhook (14ms latency)</span>
                  </p>
                  <p className="text-emerald-300 flex items-start gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1 shrink-0"></span>
                    <span>[VALIDATION AGENT] Payload sentiment verified: &apos;NEGATIVE&apos;. Required parameters ok.</span>
                  </p>
                  <p className="text-amber-300 flex items-start gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-1 shrink-0"></span>
                    <span>[RECOVERY AGENT] Circuit breaker idle. Zero API failure retries required.</span>
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between text-xs text-white/80 gap-3 sm:gap-4 pt-2">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-6">
              <div>
                <div className="text-[10px] uppercase tracking-wider text-white/50 font-mono">Supported OAuth Connectors</div>
                <div className="text-xs sm:text-base font-bold font-mono">Gmail, Slack, Discord, Google Sheets</div>
              </div>
              <div className="hidden sm:block">
                <div className="text-[10px] uppercase tracking-wider text-white/50 font-mono">Self-Healing Guarantee</div>
                <div className="text-sm sm:text-base font-bold text-emerald-300 font-mono">99.98% DAG Uptime</div>
              </div>
            </div>

            <div className="px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-[11px] sm:text-xs font-medium self-start sm:self-auto shrink-0">
              Enterprise SOC2 Type II
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
