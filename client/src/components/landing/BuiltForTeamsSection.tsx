import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Server, MessageSquare, Terminal, Shield, LucideIcon } from 'lucide-react';

interface TabItem {
  id: 'ops' | 'support' | 'engineering' | 'security';
  label: string;
  icon: LucideIcon;
}

interface TeamMetric {
  label: string;
  val: string;
}

interface TabContent {
  badge: string;
  title: string;
  desc: string;
  metrics: TeamMetric[];
  bg: string;
}

export default function BuiltForTeamsSection() {
  const [activeTab, setActiveTab] = useState<'ops' | 'support' | 'engineering' | 'security'>('ops');

  const tabs: TabItem[] = [
    { id: 'ops', label: 'Operations', icon: Server },
    { id: 'support', label: 'Customer Support', icon: MessageSquare },
    { id: 'engineering', label: 'Engineering', icon: Terminal },
    { id: 'security', label: 'Security & Governance', icon: Shield },
  ];

  const content: Record<string, TabContent> = {
    ops: {
      badge: 'PROMPT-TO-WORKFLOW COMPILER',
      title: 'Natural Language Automation Substrate',
      desc: 'Describe an automation prompt in plain text. AgentFlow parses triggers, AI reasoning nodes, and action channels into a visual DAG.',
      metrics: [
        { label: 'Prompt Compiler', val: 'LLM + Rules' },
        { label: 'Connectors', val: '4 Providers' },
        { label: 'Graph Builder', val: 'React Flow' },
      ],
      bg: 'bg-mesh-warm',
    },
    support: {
      badge: 'AUTOMATED TRIAGE & SENTIMENT',
      title: 'Gmail & Slack Support Escalation',
      desc: 'Intercept incoming emails, run sentiment analysis, and dispatch urgent alerts directly to Slack and Discord channels.',
      metrics: [
        { label: 'Sentiment Speed', val: '< 0.05s' },
        { label: 'Channels', val: '#urgent-ops' },
        { label: 'Auto Escalation', val: 'Enabled' },
      ],
      bg: 'bg-mesh-gold',
    },
    engineering: {
      badge: 'SELF-HEALING RUNTIME',
      title: 'Autonomous Retry & Queue Infrastructure',
      desc: 'BullMQ on Redis handles execution queues with automatic circuit breaking and exponential backoffs when third-party APIs fail.',
      metrics: [
        { label: 'DAG Uptime', val: '99.98%' },
        { label: 'Queue Engine', val: 'BullMQ / Redis' },
        { label: 'Live Logging', val: 'Socket.IO' },
      ],
      bg: 'bg-mesh-coral',
    },
    security: {
      badge: 'ENTERPRISE GOVERNANCE',
      title: 'Zero-Trust Token Vault & RBAC',
      desc: 'Encrypt access and refresh tokens with AES-256 GCM encryption at rest, enforcing JWT sessions and Admin vs. Operator roles.',
      metrics: [
        { label: 'Encryption', val: 'AES-256 GCM' },
        { label: 'Role Control', val: 'Admin / Ops' },
        { label: 'Audit Trail', val: 'Immutable' },
      ],
      bg: 'bg-mesh-teal',
    },
  };

  const current = content[activeTab];

  return (
    <section id="teams" className="py-20 sm:py-32 lg:py-36 px-4 sm:px-6 max-w-[1400px] mx-auto text-center">
      <div className="text-xs uppercase tracking-[0.2em] font-mono font-bold text-[var(--color-text-secondary)] mb-3 sm:mb-4">
        ADAPTABLE ENTERPRISE ARCHITECTURE
      </div>
      <h2 className="text-3xl sm:text-5xl lg:text-6xl font-bold tracking-[-0.035em] text-[var(--color-text-primary)]">
        Built for every team.
      </h2>

      {/* Pill Segmented Tab Control */}
      <div className="inline-flex items-center gap-1.5 sm:gap-2 p-1.5 sm:p-2 rounded-2xl sm:rounded-full bg-[var(--color-surface)] border border-[var(--color-border-subtle)] mt-8 sm:mt-10 shadow-xs flex-wrap justify-center max-w-full">
        {tabs.map((t) => {
          const Icon = t.icon;
          const isActive = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`h-10 sm:h-11 px-3.5 sm:px-6 rounded-xl sm:rounded-full text-xs sm:text-sm font-semibold flex items-center gap-2 transition-all duration-300 cursor-pointer ${
                isActive
                  ? 'bg-[var(--color-text-primary)] text-[var(--color-canvas)] shadow-md scale-[1.02]'
                  : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
              }`}
            >
              <Icon size={15} />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Panel Content */}
      <div className="mt-8 sm:mt-12 max-w-[1200px] mx-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4 }}
            className={`p-6 sm:p-10 lg:p-14 rounded-[28px] sm:rounded-[36px] ${current.bg} text-white shadow-2xl text-left relative overflow-hidden`}
          >
            <div className="relative z-10 max-w-2xl">
              <span className="inline-block px-3 sm:px-3.5 py-1 rounded-full bg-white/15 backdrop-blur-md text-[10px] sm:text-[11px] font-mono tracking-widest uppercase font-semibold mb-4 sm:mb-6">
                {current.badge}
              </span>
              <h3 className="text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-tight">
                {current.title}
              </h3>
              <p className="text-sm sm:text-base lg:text-lg text-white/85 mt-3 sm:mt-4 leading-relaxed font-normal">
                {current.desc}
              </p>

              {/* Metrics Grid */}
              <div className="mt-8 sm:mt-10 pt-6 sm:pt-8 border-t border-white/20 grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-6">
                {current.metrics.map((m, i) => (
                  <div key={i} className="p-3.5 sm:p-4 rounded-2xl bg-black/25 backdrop-blur-md border border-white/10 font-mono">
                    <div className="text-xl sm:text-2xl lg:text-3xl font-bold">{m.val}</div>
                    <div className="text-[10px] sm:text-xs text-white/70 uppercase tracking-wider mt-1">{m.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
