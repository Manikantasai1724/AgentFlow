import React from 'react';
import { CheckCircle2, Play, Power, Zap, LucideIcon } from 'lucide-react';

interface MetricItem {
  name: string;
  value: string;
  change: string;
  icon: LucideIcon;
}

export default function MetricGrid({ data }: { data?: { totalWorkflows: number; activeWorkflows: number; activeRuns: string; successRate: string | null; totalExecutions: number } }) {
  const metrics: MetricItem[] = [
    {
      name: 'Total Workflows',
      value: String(data?.totalWorkflows ?? '?'),
      change: data ? `${data.activeWorkflows} active` : '',
      icon: Zap,
    },
    {
      name: 'Active Runs',
      value: data?.activeRuns ?? '?',
      change: 'Queued or running',
      icon: Play,
    },
    {
      name: 'Success Rate',
      value: data?.successRate ?? '?',
      change: 'Across all runs',
      icon: CheckCircle2,
    },
    {
      name: 'Total Runs',
      value: String(data?.totalExecutions ?? '?'),
      change: 'Across saved workflows',
      icon: Power,
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 mb-6 sm:mb-8 select-none">
      {metrics.map((metric) => {
        const Icon = metric.icon;
        return (
          <div
            key={metric.name}
            className="saas-glass-card p-4 sm:p-6 relative overflow-hidden group"
          >
            <div className="flex items-center justify-between">
              <span className="text-[var(--color-text-secondary)] text-[10px] sm:text-[11px] font-mono font-bold tracking-widest uppercase">{metric.name}</span>
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[var(--color-surface)] border border-[var(--color-border-subtle)] flex items-center justify-center text-[var(--color-text-primary)] group-hover:bg-[var(--color-text-primary)] group-hover:text-[var(--color-canvas)] transition-all shrink-0">
                <Icon size={15} />
              </div>
            </div>

            <div className="mt-3 sm:mt-4">
              <span className="text-2xl sm:text-3xl font-bold font-mono tracking-tight text-[var(--color-text-primary)]">{metric.value}</span>
              <p className="text-[11px] sm:text-xs text-[var(--color-text-secondary)] mt-1 font-medium">{metric.change}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
