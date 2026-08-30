import { CheckCircle2, Play, Power, Zap } from 'lucide-react';

export default function MetricGrid() {
  const metrics = [
    {
      name: 'Total Workflows',
      value: '12',
      change: '+2 added this week',
      icon: Zap,
    },
    {
      name: 'Active Runs',
      value: '4',
      change: 'Processing in queue',
      icon: Play,
    },
    {
      name: 'System Success Rate',
      value: '98.4%',
      change: 'Last 1,000 executions',
      icon: CheckCircle2,
    },
    {
      name: 'Connected Integrations',
      value: '4 / 4',
      change: 'Gmail, Slack, Discord, Sheets',
      icon: Power,
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8 select-none">
      {metrics.map((metric) => {
        const Icon = metric.icon;
        return (
          <div
            key={metric.name}
            className="saas-glass-card p-6 relative overflow-hidden group cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <span className="text-[var(--color-text-secondary)] text-[11px] font-mono font-bold tracking-widest uppercase">{metric.name}</span>
              <div className="w-9 h-9 rounded-full bg-[var(--color-surface)] border border-[var(--color-border-subtle)] flex items-center justify-center text-[var(--color-text-primary)] group-hover:bg-[var(--color-text-primary)] group-hover:text-[var(--color-canvas)] transition-all">
                <Icon size={16} />
              </div>
            </div>
            
            <div className="mt-4">
              <span className="text-3xl font-bold font-mono tracking-tight text-[var(--color-text-primary)]">{metric.value}</span>
              <p className="text-xs text-[var(--color-text-secondary)] mt-1 font-medium">{metric.change}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
