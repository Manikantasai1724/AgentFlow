import React from 'react';
import { motion } from 'framer-motion';

export default function EditorialStatementSection() {
  return (
    <section className="py-20 sm:py-32 lg:py-40 px-4 sm:px-6 md:px-12 max-w-[1200px] mx-auto text-center border-t border-[var(--color-border-subtle)]">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="relative"
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 sm:w-64 h-48 sm:h-64 border border-[var(--color-border-subtle)] rounded-full pointer-events-none -z-10 animate-spin" style={{ animationDuration: '60s' }} />

        <p className="text-2xl sm:text-4xl lg:text-[48px] font-bold tracking-[-0.035em] leading-[1.2] text-[var(--color-text-primary)] text-balance">
          As autonomous AI agents expand across enterprise operations, the need for deterministic visual execution, self-healing retries, and strict OAuth governance has never been more critical.{' '}
          <span className="text-[var(--color-text-secondary)] font-normal block sm:inline mt-2 sm:mt-0">AgentFlow unifies your substrate.</span>
        </p>
      </motion.div>
    </section>
  );
}
