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
    { type: 'cron-trigger', label: 'Schedule Timer', icon: Clock },
    { type: 'gmail-trigger', label: 'Gmail Hook', icon: Mail },
    { type: 'sheets-trigger', label: 'Sheets Monitor', icon: FileSpreadsheet },
    { type: 'webhook-trigger', label: 'Webhook Catch', icon: Webhook },
  ],
  Actions: [
    { type: 'gmail-action', label: 'Send Email', icon: Mail },
    { type: 'slack-action', label: 'Slack Message', icon: MessageSquare },
    { type: 'discord-action', label: 'Discord Notice', icon: MessageSquare },
    { type: 'sheets-action', label: 'Sheets Append', icon: FileSpreadsheet },
  ],
  'AI Reasoning': [
    { type: 'llm-prompt', label: 'LLM Agent Prompt', icon: Brain },
    { type: 'sentiment-classify', label: 'Sentiment Classify', icon: Brain },
  ],
  Logic: [
    { type: 'condition-branch', label: 'If / Else Branch', icon: GitBranch },
    { type: 'delay-timer', label: 'Delay Wait', icon: Timer },
  ],
};

export default function NodePalette() {
  const [searchTerm, setSearchTerm] = useState('');

  const onDragStart = (event, nodeType, label) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.setData('application/reactflow-label', label);
    event.dataTransfer.effectAllowed = 'move';
  };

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
    <div className="w-64 border-r border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-4 flex flex-col gap-4 overflow-y-auto shrink-0 select-none">
      <div>
        <h3 className="text-sm font-bold text-[var(--color-text-primary)] tracking-tight">Node Palette</h3>
        <p className="text-[11px] text-[var(--color-text-secondary)] mt-0.5 font-medium leading-relaxed">Drag nodes onto the canvas to construct your workflow graph.</p>
      </div>

      <div className="relative">
        <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-[var(--color-text-secondary)] pointer-events-none">
          <Search size={13} />
        </span>
        <input
          type="text"
          placeholder="Filter nodes..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-8 pr-3 py-2 bg-[var(--card-bg)] border border-[var(--color-border-subtle)] rounded-full text-xs font-medium focus:outline-none focus:border-[var(--color-text-primary)] text-[var(--color-text-primary)]"
        />
      </div>

      <div className="space-y-5 flex-1 mt-1">
        {Object.entries(filteredCatalog).length === 0 ? (
          <p className="text-[11px] text-[var(--color-text-secondary)] italic text-center py-4">No matching nodes...</p>
        ) : (
          Object.entries(filteredCatalog).map(([category, items]) => (
            <div key={category} className="space-y-2">
              <span className="text-[10px] font-mono font-bold text-[var(--color-text-secondary)] uppercase tracking-widest block">{category}</span>
              <div className="grid grid-cols-1 gap-2">
                {items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.type}
                      draggable
                      onDragStart={(e) => onDragStart(e, item.type, item.label)}
                      className="flex items-center gap-3 px-3.5 py-2.5 rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--card-bg)] font-semibold text-xs text-[var(--color-text-primary)] cursor-grab hover:border-[var(--color-text-primary)] active:cursor-grabbing shadow-xs transition-all"
                    >
                      <div className="w-6 h-6 rounded-full bg-[var(--color-surface)] flex items-center justify-center text-[var(--color-text-primary)] shrink-0">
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
