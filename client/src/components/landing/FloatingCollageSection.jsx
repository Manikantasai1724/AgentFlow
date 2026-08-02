import { motion } from 'framer-motion';
import { Sliders, Sparkles, CheckCircle, Volume2, ShieldCheck, Zap, Radio, RefreshCw, Lock, Terminal } from 'lucide-react';

export default function FloatingCollageSection() {
  return (
    <section id="intelligence" className="relative py-36 sm:py-44 px-6 max-w-[1700px] mx-auto overflow-hidden">
      {/* Background Decorative Subtle Rings */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[900px] rounded-full border border-[var(--color-border-subtle)] pointer-events-none -z-10" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full border border-[var(--color-border-subtle)] pointer-events-none -z-10" />

      {/* Main Container holding the artistic composition */}
      <div className="relative min-h-[720px] lg:min-h-[840px] flex items-center justify-center">
        
        {/* CENTER MASSIVE TYPOGRAPHY */}
        <div className="relative z-10 text-center max-w-2xl mx-auto px-4 pointer-events-none select-none">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <span className="text-xs uppercase tracking-[0.2em] font-mono font-bold text-[var(--color-text-secondary)] mb-3 block">
              AUTONOMOUS ARCHITECTURE
            </span>
            <h2 className="text-5xl sm:text-7xl lg:text-[84px] font-bold tracking-[-0.04em] leading-[0.98] text-[var(--color-text-primary)]">
              5-Agent Substrate
            </h2>
            <p className="text-base sm:text-xl text-[var(--color-text-secondary)] mt-6 max-w-md mx-auto font-normal leading-relaxed">
              Planner, Execution, Validation, Recovery, and Monitoring agents cooperating in real time to run, validate, and auto-repair complex workflows.
            </p>
          </motion.div>
        </div>

        {/* FLOATING COLLAGE CARD 1: Top Left - PLANNER AGENT */}
        <motion.div
          initial={{ opacity: 0, y: 30, rotate: -2.8 }}
          whileInView={{ opacity: 1, y: 0, rotate: -2.8 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.1 }}
          animate={{ y: [0, -8, 0] }}
          transition={{
            y: { duration: 5, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }
          }}
          className="absolute top-0 left-[3%] sm:left-[7%] lg:left-[11%] z-20 w-[270px] sm:w-[310px] p-5 saas-glass-card rotate-[-2.8deg]"
        >
          <div className="relative overflow-hidden rounded-2xl bg-mesh-gold p-4 text-white shadow-md text-left">
            <div className="flex items-center justify-between text-xs mb-3 font-mono">
              <span className="flex items-center gap-1.5 font-bold">
                <Terminal size={14} />
                <span>PLANNER AGENT</span>
              </span>
              <span className="px-2 py-0.5 rounded-full bg-white/20 backdrop-blur-md text-[10px]">CONF 0.96</span>
            </div>
            <div className="space-y-1.5 font-mono text-[11px]">
              <div className="font-bold">DAG Graph Formulated</div>
              <div className="opacity-80 leading-relaxed text-[10px]">
                Gmail Trigger → LLM Sentiment → Slack Dispatch
              </div>
            </div>
          </div>
        </motion.div>

        {/* FLOATING COLLAGE CARD 2: Top Right - VALIDATION AGENT */}
        <motion.div
          initial={{ opacity: 0, y: 30, rotate: 2.2 }}
          whileInView={{ opacity: 1, y: 0, rotate: 2.2 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.2 }}
          animate={{ y: [0, -10, 0] }}
          transition={{
            y: { duration: 6, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }
          }}
          className="absolute top-4 right-[3%] sm:right-[7%] lg:right-[11%] z-20 w-[250px] sm:w-[280px] h-[180px] p-4 saas-glass-card rotate-[2.2deg]"
        >
          <div className="w-full h-full rounded-2xl bg-mesh-teal p-4 flex flex-col justify-between text-white shadow-md text-left">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-1 rounded-full bg-white/20 backdrop-blur-md text-[10px] font-mono font-bold">
                VALIDATION AGENT
              </span>
              <span className="w-2 h-2 rounded-full bg-emerald-300"></span>
            </div>
            <div className="font-mono text-xs space-y-1">
              <div className="text-emerald-200 font-bold">Schema Integrity OK</div>
              <div className="text-[10px] text-white/80">0 missing required parameters in payload</div>
            </div>
          </div>
        </motion.div>

        {/* FLOATING COLLAGE CARD 3: Left Middle - RECOVERY AGENT (SELF-HEALING) */}
        <motion.div
          initial={{ opacity: 0, x: -30, rotate: -3 }}
          whileInView={{ opacity: 1, x: 0, rotate: -3 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.3 }}
          animate={{ y: [0, -12, 0] }}
          transition={{
            y: { duration: 5.5, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }
          }}
          className="absolute top-[38%] left-[1%] sm:left-[3%] lg:left-[7%] z-30 w-[290px] sm:w-[330px] p-4 saas-glass-card rotate-[-3deg]"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-500 flex-shrink-0">
              <RefreshCw size={18} className="animate-spin" />
            </div>
            <div className="flex-1 min-w-0 text-left font-mono">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[var(--color-text-primary)]">RECOVERY AGENT</span>
                <span className="text-[9px] text-[#8C8880]">Auto-Healing</span>
              </div>
              <p className="text-[11px] text-[var(--color-text-secondary)] truncate mt-0.5">
                Intercepted HTTP 503 API timeout. Backoff scheduled 3.5s.
              </p>
            </div>
          </div>
        </motion.div>

        {/* FLOATING COLLAGE CARD 4: Right Middle - MONITORING AGENT */}
        <motion.div
          initial={{ opacity: 0, x: 30, rotate: 1.8 }}
          whileInView={{ opacity: 1, x: 0, rotate: 1.8 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.4 }}
          animate={{ y: [0, -9, 0] }}
          transition={{
            y: { duration: 4.8, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }
          }}
          className="absolute top-[40%] right-[1%] sm:right-[3%] lg:right-[6%] z-30 w-[280px] sm:w-[310px] p-4 saas-glass-card rotate-[1.8deg]"
        >
          <div className="flex items-center justify-between mb-3 text-left">
            <div className="flex items-center gap-2">
              <Radio size={16} className="text-[#181818] dark:text-white animate-pulse" />
              <span className="text-xs font-bold font-mono text-[var(--color-text-primary)]">MONITORING AGENT</span>
            </div>
            <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 font-bold">SOCKET.IO</span>
          </div>
          {/* Animated audio bars */}
          <div className="flex items-end gap-1.5 h-8 pt-2">
            {[40, 75, 100, 60, 85, 30, 90, 50, 70, 95].map((height, i) => (
              <div
                key={i}
                className="flex-1 bg-[var(--color-text-primary)] rounded-full transition-all duration-300"
                style={{ height: `${height}%` }}
              ></div>
            ))}
          </div>
        </motion.div>

        {/* FLOATING COLLAGE CARD 5: Bottom Left - EXECUTION ENGINE & QUEUES */}
        <motion.div
          initial={{ opacity: 0, y: 30, rotate: -1.5 }}
          whileInView={{ opacity: 1, y: 0, rotate: -1.5 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.5 }}
          animate={{ y: [0, -11, 0] }}
          transition={{
            y: { duration: 6.2, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }
          }}
          className="absolute bottom-4 left-[4%] sm:left-[9%] lg:left-[13%] z-20 w-[280px] sm:w-[310px] p-5 saas-glass-card rotate-[-1.5deg]"
        >
          <div className="rounded-2xl bg-mesh-coral p-4 text-white shadow-md text-left font-mono">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-bold opacity-90">BULLMQ REDIS QUEUE</span>
              <span className="px-2 py-0.5 rounded-full bg-white/20 text-[10px]">14ms Latency</span>
            </div>
            <div className="text-2xl font-bold font-mono">2,491,080 ops</div>
            <div className="text-[11px] opacity-80 mt-1 flex items-center gap-1">
              <Zap size={12} />
              <span>Background retries active</span>
            </div>
          </div>
        </motion.div>

        {/* FLOATING COLLAGE CARD 6: Bottom Right - CREDENTIAL VAULT */}
        <motion.div
          initial={{ opacity: 0, y: 30, rotate: 2.8 }}
          whileInView={{ opacity: 1, y: 0, rotate: 2.8 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.6 }}
          animate={{ y: [0, -7, 0] }}
          transition={{
            y: { duration: 5.2, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }
          }}
          className="absolute bottom-0 right-[4%] sm:right-[9%] lg:right-[12%] z-20 w-[290px] sm:w-[320px] p-5 saas-glass-card rotate-[2.8deg]"
        >
          <div className="rounded-2xl bg-mesh-indigo p-4 text-white shadow-md text-left font-mono">
            <div className="flex items-center justify-between text-xs mb-3">
              <div className="flex items-center gap-1.5">
                <Lock size={14} className="text-emerald-300" />
                <span className="font-bold">CREDENTIAL VAULT</span>
              </div>
              <span className="text-[10px] opacity-70">AES-256 GCM</span>
            </div>
            <div className="p-2.5 rounded-xl bg-white/10 backdrop-blur-md text-[11px] text-white/90">
              Gmail, Slack, Discord & Google Sheets OAuth tokens encrypted at rest.
            </div>
          </div>
        </motion.div>

      </div>
    </section>
  );
}
