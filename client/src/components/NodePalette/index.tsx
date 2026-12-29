import React, { useState, DragEvent } from 'react';
import useWorkflowStore from '../../store/workflowStore';
import useThemeStore from '../../store/themeStore';
import {
  Mail,
  MessageSquare,
  FileSpreadsheet,
  Clock,
  Brain,
  GitBranch,
  Timer,
  Webhook,
  Search,
  X,
  Plus,
  LucideIcon
} from 'lucide-react';
import { WorkflowNode } from '../../types';

interface NodeCatalogItem {
  type: string;
  label: string;
  icon: LucideIcon;
}

const NODE_CATALOG: Record<string, NodeCatalogItem[]> = {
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

let clickNodeIdCounter = 0;

interface NodePaletteProps {
  onClose?: () => void;
}

export default function NodePalette({ onClose }: NodePaletteProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const addNode = useWorkflowStore((state) => state.addNode);
  const currentWorkflow = useWorkflowStore((state) => state.currentWorkflow);
  const theme = useThemeStore((state) => state.theme);
  const isDark = theme === 'dark';

  const onDragStart = (event: DragEvent<HTMLDivElement>, nodeType: string, label: string) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.setData('application/reactflow-label', label);
    event.dataTransfer.effectAllowed = 'move';
  };

  const handleTapAdd = (nodeType: string, label: string) => {
    const existingCount = currentWorkflow?.nodes?.length || 0;
    const xOffset = 180 + (existingCount % 4) * 40;
    const yOffset = 120 + existingCount * 80;

    const newNode: WorkflowNode = {
      id: `node_${Date.now()}_${clickNodeIdCounter++}`,
      type: 'default',
      position: { x: xOffset, y: yOffset },
      data: {
        label: label,
        type: nodeType,
        config: {},
      },
      style: {
        background: isDark ? '#14171D' : '#ffffff',
        color: isDark ? '#FAF9F5' : '#181818',
        border: isDark ? '1px solid rgba(255, 255, 255, 0.12)' : '1px solid #D9D7D0',
        borderRadius: '20px',
        padding: '14px 18px',
        fontSize: '12px',
        fontWeight: '700',
        fontFamily: 'Inter, sans-serif',
        width: 200,
        boxShadow: isDark ? '0 10px 25px -5px rgba(0, 0, 0, 0.5)' : '0 10px 25px -5px rgba(24, 24, 24, 0.08)',
      },
    };

    addNode(newNode);
    if (onClose) {
      onClose();
    }
  };

  const filteredCatalog = Object.entries(NODE_CATALOG).reduce<Record<string, NodeCatalogItem[]>>((acc, [category, items]) => {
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
    <div className="w-full sm:w-72 lg:w-64 border-r border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-4 flex flex-col gap-4 overflow-y-auto shrink-0 select-none h-full shadow-lg lg:shadow-none">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-[var(--color-text-primary)] tracking-tight">Node Palette</h3>
          <p className="text-[11px] text-[var(--color-text-secondary)] mt-0.5 font-medium leading-relaxed">
            Drag or tap to add nodes to graph.
          </p>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="p-1.5 rounded-full border border-[var(--color-border-subtle)] bg-[var(--card-bg)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] cursor-pointer"
            aria-label="Close palette"
          >
            <X size={15} />
          </button>
        )}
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

      <div className="space-y-4 flex-1 mt-1">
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
                      onClick={() => handleTapAdd(item.type, item.label)}
                      className="flex items-center justify-between px-3.5 py-2.5 rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--card-bg)] font-semibold text-xs text-[var(--color-text-primary)] cursor-grab hover:border-[var(--color-text-primary)] active:cursor-grabbing shadow-xs transition-all group"
                      title="Drag or click to add"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-6 h-6 rounded-full bg-[var(--color-surface)] flex items-center justify-center text-[var(--color-text-primary)] shrink-0">
                          <Icon size={12} />
                        </div>
                        <span className="truncate">{item.label}</span>
                      </div>
                      <Plus size={13} className="text-[var(--color-text-secondary)] group-hover:text-[var(--color-text-primary)] shrink-0 opacity-70 group-hover:opacity-100" />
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
