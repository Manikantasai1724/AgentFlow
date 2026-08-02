import { motion } from 'framer-motion';

export default function TestimonialSection() {
  return (
    <section className="py-32 sm:py-48 px-6 max-w-[1100px] mx-auto text-center">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="space-y-12"
      >
        <span className="text-[var(--color-text-secondary)] text-3xl font-mono">“</span>

        <h2 className="text-3xl sm:text-5xl lg:text-[46px] font-bold tracking-[-0.035em] text-[var(--color-text-primary)] leading-[1.2] text-balance">
          "AgentFlow turned our complex multi-system operations into natural language prompts. Our agents execute, validate, and auto-heal broken workflows across Gmail, Slack, and Sheets without manual intervention."
        </h2>

        {/* Minimal Profile */}
        <div className="inline-flex items-center gap-4 pt-4">
          <div className="w-12 h-12 rounded-full bg-mesh-gold p-0.5 shadow-md">
            <div className="w-full h-full rounded-full bg-[#181818] flex items-center justify-center text-white font-bold text-xs font-mono">
              EV
            </div>
          </div>
          <div className="text-left">
            <div className="text-sm font-bold text-[var(--color-text-primary)]">Elena Vance</div>
            <div className="text-xs text-[var(--color-text-secondary)]">VP of AI Operations, Lumio</div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
