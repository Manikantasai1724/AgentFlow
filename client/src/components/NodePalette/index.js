import { useState } from 'react';
import {
  Mail,
  MessageSquare,
  FileSpreadsheet,
  Clock,
  Brain,
  GitBranch,
  Timer,
  Webhook,
  Search
} from 'lucide-react';

const NODE_CATALOG = {
  Triggers: [
    { type: 'cron-trigger', label: 'Schedule Timer', icon: Clock, color: 'text-sky-500 bg-sky-500/5 dark:bg-sky-500/10 border-sky-500/20' },
    { type: 'gmail-trigger', label: 'Gmail Hook', icon: Mail, color: 'text-rose-500 bg-rose-500/5 dark:bg-rose-500/10 border-rose-500/20' },
    { type: 'sheets-trigger', label: 'Sheets Monitor', icon: FileSpreadsheet, color: 'text-emerald-500 bg-emerald-500/5 dark:bg-emerald-500/10 border-emerald-500/20' },
    { type: 'webhook-trigger', label: 'Webhook Catch', icon: Webhook, color: 'text-cyan-500 bg-cyan-500/5 dark:bg-cyan-500/10 border-cyan-500/20' },
  ],
  Actions: [
    { type: 'gmail-action', label: 'Send Email', icon: Mail, color: 'text-rose-500 bg-rose-500/5 dark:bg-rose-500/10 border-rose-500/20' },
    { type: 'slack-action', label: 'Slack Message', icon: MessageSquare, color: 'text-purple-500 bg-purple-500/5 dark:bg-purple-500/10 border-purple-500/20' },
    { type: 'discord-action', label: 'Discord Notice', icon: MessageSquare, color: 'text-blue-500 bg-blue-500/5 dark:bg-blue-500/10 border-blue-500/20' },
    { type: 'sheets-action', label: 'Sheets Append', icon: FileSpreadsheet, color: 'text-emerald-500 bg-emerald-500/5 dark:bg-emerald-500/10 border-emerald-500/20' },
  ],
  'AI Reasoning': [
    { type: 'llm-prompt', label: 'LLM Agent Prompt', icon: Brain, color: 'text-fuchsia-500 bg-fuchsia-500/5 dark:bg-fuchsia-500/10 border-fuchsia-500/20' },
    { type: 'sentiment-classify', label: 'Sentiment Classify', icon: Brain, color: 'text-pink-500 bg-pink-500/5 dark:bg-pink-500/10 border-pink-500/20' },
  ],
  Logic: [
    { type: 'condition-branch', label: 'If / Else Branch', icon: GitBranch, color: 'text-amber-500 bg-amber-500/5 dark:bg-amber-500/10 border-amber-500/20' },
    { type: 'delay-timer', label: 'Delay Wait', icon: Timer, color: 'text-orange-500 bg-orange-500/5 dark:bg-orange-500/10 border-orange-500/20' },
  ],
};

// Left Sidebar rendering categorised drag-and-drop workflow elements
export default function NodePalette() {
  const [searchTerm, setSearchTerm] = useState('');

  const onDragStart = (event, nodeType, label) => {
    // Save element attributes in HTML5 drag payload
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.setData('application/reactflow-label', label);
    event.dataTransfer.effectAllowed = 'move';
  };

  // Filter NODE_CATALOG dynamically based on input query
  const filteredCatalog = Object.entries(NODE_CATALOG).reduce((acc, [category, items]) => {
    const matches = items.filter(
      (item) =>
        item.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.type.toLowerCase().includes(searchTerm.toLowerCase())
    );
    if (matches.length > 0) {
      acc[category] = matches;
    }
    return acc;
  }, {});

  return (
    <div className="w-64 border-r border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-950/40 p-4 flex flex-col gap-4 overflow-y-auto shrink-0 select-none transition-colors">
      <div>
        <h3 className="text-sm font-bold text-slate-850 dark:text-slate-200">Node Palette</h3>
        <p className="text-[11px] text-slate-500 dark:text-slate-450 mt-1 font-semibold leading-relaxed">Drag nodes onto the canvas to construct your workflow graph.</p>
      </div>

      {/* Palette Search Input */}
      <div className="relative">
        <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center text-slate-400 pointer-events-none">
          <Search size={13} />
        </span>
        <input
          type="text"
          placeholder="Filter nodes..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-8 pr-3 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-lg text-xs font-semibold focus:outline-none focus:border-sky-500 transition-colors placeholder:text-slate-400 dark:text-slate-350"
        />
      </div>

      <div className="space-y-5 flex-1 mt-1">
        {Object.entries(filteredCatalog).length === 0 ? (
          <p className="text-[11px] text-slate-450 dark:text-slate-600 italic text-center py-4">No matching nodes...</p>
        ) : (
          Object.entries(filteredCatalog).map(([category, items]) => (
            <div key={category} className="space-y-2">
              <span className="text-[9px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">{category}</span>
              <div className="grid grid-cols-1 gap-2">
                {items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.type}
                      draggable
                      onDragStart={(e) => onDragStart(e, item.type, item.label)}
                      className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl border border-slate-150 dark:border-slate-850 bg-white dark:bg-slate-950/20 font-bold text-xs text-slate-600 dark:text-slate-300 cursor-grab hover:bg-slate-50 dark:hover:bg-slate-900/40 hover:border-sky-300 dark:hover:border-sky-950 active:cursor-grabbing hover:shadow-sm transition-all"
                    >
                      <div className={`p-1 rounded-lg border ${item.color} shrink-0`}>
                        <Icon size={12} />
                      </div>
                      <span className="truncate">{item.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
