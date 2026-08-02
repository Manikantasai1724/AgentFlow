import { useState } from 'react';
import { motion } from 'framer-motion';
import { Cpu, Zap, Lock, Sparkles, CheckCircle2, RefreshCw, Terminal, Shield } from 'lucide-react';

export default function AlternatingFeaturesSection() {
  const foundationFeatures = [
    {
      title: 'Planner & Execution Agents',
      desc: 'Translates natural language prompts into optimized node ordering DAGs with real-time confidence scores.',
      icon: Cpu,
    },
    {
      title: 'Validation & Parameter Integrity',
      desc: 'Checks payload parameters against required schemas before triggering downstream actions.',
      icon: Shield,
    },
    {
      title: 'Recovery & Self-Healing Engine',
      desc: 'Intercepts API 503s, rate limits, and missing fields, automatically scheduling exponential backoffs.',
      icon: RefreshCw,
    },
  ];

  return (
    <section id="features" className="py-24 sm:py-36 px-6 md:px-12 max-w-[1400px] mx-auto space-y-36 sm:space-y-48">
      {/* ========================================================================= */}
      {/* FEATURE BLOCK 1: Card/Visual Left, Text Right */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20 items-center">
        {/* Visual Panel Left */}
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-6 order-2 lg:order-1"
        >
          <div className="saas-glass-card p-6 sm:p-10 relative overflow-hidden bg-[var(--color-surface)]">
            <div className="flex items-center justify-between pb-6 border-b border-[var(--color-border-subtle)]">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-[var(--color-text-primary)] text-[var(--color-canvas)] flex items-center justify-center font-mono text-xs font-bold">
                  AF
                </div>
                <div className="text-left">
                  <div className="text-sm font-bold text-[var(--color-text-primary)]">Agent Flow Execution Chain</div>
                  <div className="text-xs text-[var(--color-text-secondary)] font-mono">Run Session ID #94812</div>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold border border-emerald-500/20">
                100% HEALED
              </span>
            </div>

            {/* Tree Nodes List */}
            <div className="mt-8 space-y-4 font-mono text-xs">
              <div className="p-4 rounded-2xl bg-[var(--card-bg)] border border-[var(--color-border-subtle)] flex items-center justify-between shadow-xs">
                <div className="flex items-center gap-3">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span>
                  <span className="font-bold text-[var(--color-text-primary)]">Gmail Inbox Trigger</span>
                </div>
                <span className="text-[10px] text-[var(--color-text-secondary)] font-bold">On New Email</span>
              </div>

              <div className="ml-6 pl-4 border-l-2 border-[var(--color-border-subtle)] space-y-4">
                <div className="p-4 rounded-2xl bg-[var(--card-bg)] border border-[var(--color-border-subtle)] flex items-center justify-between shadow-xs">
                  <div className="flex items-center gap-3">
                    <span className="w-2.5 h-2.5 rounded-full bg-purple-500"></span>
                    <span className="font-bold text-[var(--color-text-primary)]">AI Sentiment Classifier</span>
                  </div>
                  <span className="text-[10px] text-purple-600 dark:text-purple-400 font-bold bg-purple-500/10 px-2 py-0.5 rounded">LLM Node</span>
                </div>

                <div className="p-4 rounded-2xl bg-[var(--color-text-primary)] text-[var(--color-canvas)] flex items-center justify-between shadow-md">
                  <div className="flex items-center gap-3">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></span>
                    <span className="font-bold">Slack #urgent Channel Post</span>
                  </div>
                  <span className="text-[10px] text-emerald-400 font-bold">DISPATCHED</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Text Column Right */}
        <motion.div
          initial={{ opacity: 0, x: 40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-6 order-1 lg:order-2 text-left"
        >
          <div className="text-xs uppercase tracking-[0.2em] font-mono font-bold text-[var(--color-text-secondary)] mb-4">
            GOVERNANCE & ENGINE
          </div>
          <h2 className="text-3xl sm:text-5xl font-bold tracking-[-0.035em] text-[var(--color-text-primary)] leading-[1.1]">
            5-Agent Chain & Self-Healing Execution.
          </h2>

          <div className="mt-10 space-y-8">
            {foundationFeatures.map((item, idx) => {
              const IconComp = item.icon;
              return (
                <div key={idx} className="flex gap-5 group">
                  <div className="w-12 h-12 rounded-2xl bg-[var(--color-surface)] border border-[var(--color-border-subtle)] flex items-center justify-center text-[var(--color-text-primary)] flex-shrink-0 group-hover:bg-[var(--color-text-primary)] group-hover:text-[var(--color-canvas)] transition-all duration-300">
                    <IconComp size={20} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-[var(--color-text-primary)] tracking-tight">{item.title}</h3>
                    <p className="text-[var(--color-text-secondary)] text-base mt-1 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>

      {/* ========================================================================= */}
      {/* FEATURE BLOCK 2: Text Left, Visual/Interactive Right */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20 items-center">
        {/* Text Column Left */}
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-6 text-left"
        >
          <div className="text-xs uppercase tracking-[0.2em] font-mono font-bold text-[var(--color-text-secondary)] mb-4">
            INTEGRATIONS & VAULT
          </div>
          <h2 className="text-3xl sm:text-5xl font-bold tracking-[-0.035em] text-[var(--color-text-primary)] leading-[1.1]">
            Zero-Trust OAuth Integration Vault.
          </h2>
          <p className="text-lg text-[var(--color-text-secondary)] mt-6 leading-relaxed">
            Connect Gmail, Slack, Discord, and Google Sheets over production OAuth 2.0 PKCE. Credentials and tokens are encrypted at rest with hardware-backed AES-256 key wrappers.
          </p>

          <div className="mt-8 pt-8 border-t border-[var(--color-border-subtle)] grid grid-cols-2 gap-6 font-mono">
            <div>
              <div className="text-3xl font-bold text-[var(--color-text-primary)]">99.98%</div>
              <div className="text-xs text-[var(--color-text-secondary)] uppercase tracking-wider mt-1">SLA Execution Guarantee</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-[var(--color-text-primary)]">&lt; 15ms</div>
              <div className="text-xs text-[var(--color-text-secondary)] uppercase tracking-wider mt-1">Inter-agent Event Dispatch</div>
            </div>
          </div>
        </motion.div>

        {/* Visual Right */}
        <motion.div
          initial={{ opacity: 0, x: 40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-6"
        >
          <div className="saas-glass-card p-6 sm:p-10 relative overflow-hidden bg-mesh-indigo text-white shadow-xl">
            <div className="flex items-center justify-between pb-6 border-b border-white/15">
              <div className="flex items-center gap-3">
                <span className="p-2 rounded-xl bg-white/15 backdrop-blur-md">
                  <Sparkles size={18} />
                </span>
                <span className="font-bold text-sm tracking-wide font-mono">SOCKET.IO TIMELINE EVENT</span>
              </div>
              <span className="text-xs font-mono px-3 py-1 rounded-full bg-white/15 backdrop-blur-md">
                STREAMING
              </span>
            </div>

            <div className="mt-6 p-5 rounded-2xl bg-black/30 backdrop-blur-md border border-white/10 text-xs font-mono space-y-3 text-left">
              <div className="text-emerald-300 font-bold flex items-center justify-between">
                <span>[VALIDATION AGENT]</span>
                <span className="text-[10px] text-white/50">OK 200</span>
              </div>
              <p className="text-white/80 leading-relaxed">
                "Payload verified against schema v2.4. Customer sentiment: NEGATIVE. Dispatched alert to Slack #urgent and appended lead to Google Sheets."
              </p>
              <div className="pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-white/60">
                <span>Retries required: 0</span>
                <span>Latency: 14ms</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
