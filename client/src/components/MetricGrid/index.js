import { CheckCircle2, Play, Power, Zap } from 'lucide-react';

// Renders the statistics cards for the operator dashboard
export default function MetricGrid() {
  const metrics = [
    {
      name: 'Total Workflows',
      value: '12',
      change: '+2 added this week',
      icon: Zap,
      color: 'text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-500/10 border-sky-100 dark:border-sky-500/20',
    },
    {
      name: 'Active Runs',
      value: '4',
      change: 'Processing in queue',
      icon: Play,
      color: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 border-amber-100 dark:border-amber-500/20',
    },
    {
      name: 'System Success Rate',
      value: '98.4%',
      change: 'Last 1,000 executions',
      icon: CheckCircle2,
      color: 'text-emerald-600 dark:text-emerald-450 bg-emerald-50 dark:bg-emerald-500/10 border-emerald-100 dark:border-emerald-500/20',
    },
    {
      name: 'Connected Integrations',
      value: '4 / 4',
      change: 'Gmail, Slack, Discord, Sheets',
      icon: Power,
      color: 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/10 border-indigo-100 dark:border-indigo-500/20',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8 select-none">
      {metrics.map((metric) => {
        const Icon = metric.icon;
        return (
          <div
            key={metric.name}
            className="glass-panel-interactive p-6 relative overflow-hidden group cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <span className="text-slate-450 dark:text-slate-400 text-[10px] font-extrabold tracking-wider uppercase">{metric.name}</span>
              <div className={`p-2 rounded-xl border ${metric.color} transition-all`}>
                <Icon size={16} />
              </div>
            </div>
            
            <div className="mt-4">
              <span className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-800 dark:text-slate-100">{metric.value}</span>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-bold">{metric.change}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
