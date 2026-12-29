import Link from 'next/link';
import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';

interface UpdateItem {
  date: string;
  tag: string;
  title: string;
  desc: string;
  gradient: string;
  height: string;
}

export default function LatestUpdatesSection() {
  const updates: UpdateItem[] = [
    {
      date: '01 OCT 2026',
      tag: 'ARCHITECTURE',
      title: 'Introducing 5-Agent Chain & Self-Healing DAG Runtime',
      desc: 'How Planner, Execution, Validation, Recovery, and Monitoring agents cooperate to auto-repair broken API payloads in real time.',
      gradient: 'bg-mesh-indigo',
      height: 'h-[240px] sm:h-[300px] lg:h-[320px]',
    },
    {
      date: '18 SEP 2026',
      tag: 'COMPILER',
      title: 'From Prompt to Visual Graph in Sub-Seconds',
      desc: 'Synthesizing plain English instructions into executable React Flow node DAGs with LLM and fallback rule builders.',
      gradient: 'bg-mesh-coral',
      height: 'h-[240px] sm:h-[300px] lg:h-[320px]',
    },
    {
      date: '04 SEP 2026',
      tag: 'SECURITY',
      title: 'Zero-Trust OAuth 2.0 Credential Vault',
      desc: 'Encrypting Gmail, Slack, Discord, and Google Sheets OAuth refresh tokens at rest with AES-256 GCM security.',
      gradient: 'bg-mesh-teal',
      height: 'h-[240px] sm:h-[300px] lg:h-[320px]',
    },
  ];

  return (
    <section id="updates" className="py-20 sm:py-32 lg:py-36 px-4 sm:px-6 max-w-[1400px] mx-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-8 sm:mb-12 gap-4">
        <div>
          <div className="text-xs uppercase tracking-[0.2em] font-mono font-bold text-[var(--color-text-secondary)] mb-2">
            RESEARCH & RELEASES
          </div>
          <h2 className="text-3xl sm:text-5xl font-bold tracking-[-0.035em] text-[var(--color-text-primary)]">
            Latest Platform Updates
          </h2>
        </div>
        <Link href="/workflows/builder"
          className="text-xs sm:text-sm font-semibold text-[var(--color-text-primary)] hover:text-[var(--color-text-secondary)] flex items-center gap-1 transition-colors"
        >
          <span>Try Interactive Builder</span>
          <ArrowUpRight size={16} />
        </Link>
      </div>

      {/* Grid of Large Editorial Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {updates.map((item, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: idx * 0.15 }}
            className="group cursor-pointer"
          >
            <div className="saas-glass-card overflow-hidden p-4 rounded-[32px] hover:-translate-y-2 transition-all duration-300">
              {/* Gradient Cover */}
              <div className={`w-full ${item.height} ${item.gradient} rounded-[24px] p-6 flex flex-col justify-between text-white relative overflow-hidden shadow-sm text-left`}>
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="px-3 py-1 rounded-full bg-white/20 backdrop-blur-md font-semibold">
                    {item.tag}
                  </span>
                  <span className="opacity-80">{item.date}</span>
                </div>
                <div>
                  <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white ml-auto group-hover:scale-110 transition-transform">
                    <ArrowUpRight size={18} />
                  </div>
                </div>
              </div>

              {/* Text Meta below */}
              <div className="p-4 text-left">
                <h3 className="text-xl font-bold text-[var(--color-text-primary)] tracking-tight group-hover:text-[var(--color-text-secondary)] transition-colors">
                  {item.title}
                </h3>
                <p className="text-sm text-[var(--color-text-secondary)] mt-2 leading-relaxed font-normal">
                  {item.desc}
                </p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
