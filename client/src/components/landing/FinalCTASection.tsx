import React from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import useAuthStore from '@/store/authStore';
import { ArrowRight, BrainCircuit } from 'lucide-react';

export default function FinalCTASection() {
  const { user } = useAuthStore();

  return (
    <section className="py-24 sm:py-36 lg:py-44 px-4 sm:px-6 max-w-[1200px] mx-auto text-center border-t border-[var(--color-border-subtle)]">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="space-y-6 sm:space-y-8"
      >
        <div className="text-xs uppercase tracking-[0.2em] font-mono font-bold text-[var(--color-text-secondary)]">
          AUTONOMOUS OPERATIONS SUBSTRATE
        </div>

        <h2 className="text-3xl sm:text-5xl lg:text-[68px] font-bold tracking-[-0.035em] text-[var(--color-text-primary)] leading-[1.08] max-w-4xl mx-auto text-balance">
          Experience the future of autonomous operations
        </h2>

        <p className="text-base sm:text-lg text-[var(--color-text-secondary)] max-w-xl mx-auto leading-relaxed">
          Transform natural language automation prompts into self-healing multi-agent networks across Gmail, Slack, Discord, and Google Sheets in seconds.
        </p>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5 sm:gap-4 pt-4 sm:pt-6 w-full sm:w-auto px-4 max-w-md sm:max-w-none mx-auto">
          {user ? (
            <Link
              href="/dashboard"
              className="h-12 sm:h-14 px-8 rounded-full bg-[var(--color-text-primary)] text-[var(--color-canvas)] text-sm sm:text-base font-semibold hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-3 shadow-xl shadow-black/10 w-full sm:w-auto"
            >
              <span>Operator Console</span>
              <ArrowRight size={18} />
            </Link>
          ) : (
            <>
              <Link
                href="/register"
                className="h-12 sm:h-14 px-8 rounded-full bg-[var(--color-text-primary)] text-[var(--color-canvas)] text-sm sm:text-base font-semibold hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-3 shadow-xl shadow-black/10 w-full sm:w-auto"
              >
                <span>Get Started Now</span>
                <ArrowRight size={18} />
              </Link>
              <Link
                href="/workflows/builder"
                className="h-12 sm:h-14 px-8 rounded-full border border-[var(--color-border-subtle)] bg-[var(--color-surface)] text-[var(--color-text-primary)] text-sm sm:text-base font-semibold hover:bg-[var(--color-card-soft)] transition-all duration-200 flex items-center justify-center gap-2 w-full sm:w-auto"
              >
                <BrainCircuit size={18} />
                <span>Try Visual Builder</span>
              </Link>
            </>
          )}
        </div>
      </motion.div>
    </section>
  );
}
