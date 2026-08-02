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
    <div className="w-64 border-r border-[#D9D7D0] bg-[#F0EFEB] p-4 flex flex-col gap-4 overflow-y-auto shrink-0 select-none">
      <div>
        <h3 className="text-sm font-bold text-[#181818] tracking-tight">Node Palette</h3>
        <p className="text-[11px] text-[#8C8880] mt-0.5 font-medium leading-relaxed">Drag nodes onto the canvas to construct your workflow graph.</p>
      </div>

      <div className="relative">
        <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-[#8C8880] pointer-events-none">
          <Search size={13} />
        </span>
        <input
          type="text"
          placeholder="Filter nodes..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-8 pr-3 py-2 bg-white border border-[#D9D7D0] rounded-full text-xs font-medium focus:outline-none focus:border-[#181818] text-[#181818]"
        />
      </div>

      <div className="space-y-5 flex-1 mt-1">
        {Object.entries(filteredCatalog).length === 0 ? (
          <p className="text-[11px] text-[#8C8880] italic text-center py-4">No matching nodes...</p>
        ) : (
          Object.entries(filteredCatalog).map(([category, items]) => (
            <div key={category} className="space-y-2">
              <span className="text-[10px] font-mono font-bold text-[#8C8880] uppercase tracking-widest block">{category}</span>
              <div className="grid grid-cols-1 gap-2">
                {items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.type}
                      draggable
                      onDragStart={(e) => onDragStart(e, item.type, item.label)}
                      className="flex items-center gap-3 px-3.5 py-2.5 rounded-2xl border border-[#D9D7D0] bg-white font-semibold text-xs text-[#181818] cursor-grab hover:border-[#181818] active:cursor-grabbing shadow-xs transition-all"
                    >
                      <div className="w-6 h-6 rounded-full bg-[#F0EFEB] flex items-center justify-center text-[#181818] shrink-0">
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
