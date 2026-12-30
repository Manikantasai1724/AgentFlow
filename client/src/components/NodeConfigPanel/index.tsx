import React, { ChangeEvent } from 'react';
import useWorkflowStateStore from '../../store/workflowStore';
import { X, Trash2, Sliders, Info } from 'lucide-react';

interface NodeConfigPanelProps {
  onClose?: () => void;
}

export default function NodeConfigPanel({ onClose }: NodeConfigPanelProps) {
  const { currentWorkflow, selectedNodeId, setSelectedNodeId, updateNodeConfig, setNodes, setEdges } = useWorkflowStateStore();
  
  const node = currentWorkflow?.nodes.find((n) => n.id === selectedNodeId);
  const nodeLabel = node?.data.label || '';
  const config = node?.data.config || {};
  const kind = node?.type === 'default' ? node.data.type : node?.type || node?.data.type;
  const fields: Record<string, [string, string]> = {
    'condition-branch': ['condition', 'Condition, e.g. {{input.sentiment}} === "negative"'],
    'sentiment-classify': ['targetField', 'Text or variable to classify'],
    'delay-timer': ['seconds', 'Delay in seconds (0?300)'],
  };

  if (!node) {
    return (
      <div className="hidden lg:flex w-80 border-l border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-6 flex-col justify-center items-center text-center shrink-0 select-none">
        <div className="w-12 h-12 rounded-full bg-[var(--card-bg)] border border-[var(--color-border-subtle)] flex items-center justify-center text-[var(--color-text-secondary)] mb-3">
          <Sliders size={20} />
        </div>
        <p className="text-sm font-bold text-[var(--color-text-primary)]">No Node Selected</p>
        <p className="text-xs text-[var(--color-text-secondary)] mt-1 max-w-[200px] leading-relaxed">Select any node on the canvas to configure its execution parameters.</p>
      </div>
    );
  }

  const handleConfigChange = (key: string, value: string | number) => {
    updateNodeConfig(node.id, { [key]: value });
  };

  const handleLabelChange = (e: ChangeEvent<HTMLInputElement>) => {
    const newLabel = e.target.value;
    
    if (!currentWorkflow) return;
    const updatedNodes = currentWorkflow.nodes.map((n) => {
      if (n.id === node.id) {
        return { ...n, data: { ...n.data, label: newLabel } };
      }
      return n;
    });
    setNodes(updatedNodes);
  };

  const handleDeleteNode = () => {
    if (!currentWorkflow) return;
    const updatedNodes = currentWorkflow.nodes.filter((n) => n.id !== node.id);
    const updatedEdges = currentWorkflow.edges.filter((e) => e.source !== node.id && e.target !== node.id);
    setNodes(updatedNodes);
    setEdges(updatedEdges);
    setSelectedNodeId(null);
    if (onClose) onClose();
  };

  return (
    <div className="w-full sm:w-80 border-l border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-5 flex flex-col gap-5 overflow-y-auto shrink-0 select-none h-full shadow-xl lg:shadow-none">
      {/* Panel Header */}
      <div className="flex items-center justify-between border-b border-[var(--color-border-subtle)] pb-3">
        <div className="flex items-center gap-2">
          <Sliders className="text-[var(--color-text-primary)]" size={16} />
          <h3 className="font-bold text-sm text-[var(--color-text-primary)]">Configure Node</h3>
        </div>
        <button
          onClick={() => {
            setSelectedNodeId(null);
            if (onClose) onClose();
          }}
          className="text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] p-1.5 rounded-full border border-[var(--color-border-subtle)] bg-[var(--card-bg)] cursor-pointer"
        >
          <X size={14} />
        </button>
      </div>

      <div className="flex-1 flex flex-col gap-5">
        <div>
          <label className="block text-[10px] font-mono font-bold text-[var(--color-text-secondary)] uppercase tracking-wider mb-1.5">
            Node Label
          </label>
          <input
            type="text"
            value={nodeLabel}
            onChange={handleLabelChange}
            className="w-full px-3.5 py-2.5 text-xs text-[var(--color-text-primary)] bg-[var(--card-bg)] border border-[var(--color-border-subtle)] rounded-2xl focus:outline-none focus:border-[var(--color-text-primary)] font-bold"
          />
        </div>

        <div className="p-3.5 rounded-2xl border border-[var(--color-border-subtle)] bg-[var(--card-bg)] flex items-start gap-2.5">
          <Info size={14} className="text-[var(--color-text-primary)] shrink-0 mt-0.5" />
          <div>
            <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-[var(--color-text-secondary)] block">Node Metadata</span>
            <span className="text-xs font-mono font-bold text-[var(--color-text-primary)] block mt-0.5">{kind || 'Custom Action'}</span>
          </div>
        </div>

        {/* Dynamic configuration options */}
        <div className="space-y-4 pt-2">
          <span className="text-[10px] font-mono font-bold text-[var(--color-text-secondary)] uppercase tracking-widest block">Parameter Settings</span>

          {/* 1. DISCORD ACTION */}
          {kind === 'discord-action' && (
            <>
              <div>
                <label className="block text-xs font-mono text-[var(--color-text-secondary)] mb-1.5">Discord Webhook URL (Live)</label>
                <input
                  type="url"
                  value={config.webhookUrl || ''}
                  onChange={(e) => handleConfigChange('webhookUrl', e.target.value)}
                  placeholder="https://discord.com/api/webhooks/..."
                  className="w-full px-3.5 py-2 text-xs text-[var(--color-text-primary)] bg-[var(--card-bg)] border border-[var(--color-border-subtle)] rounded-2xl focus:outline-none focus:border-[var(--color-text-primary)] font-mono"
                />
                <span className="text-[10px] text-[var(--color-text-secondary)] mt-1 block">Paste your Discord webhook for instant live delivery.</span>
              </div>
              <div>
                <label className="block text-xs font-mono text-[var(--color-text-secondary)] mb-1.5">Message Content</label>
                <textarea
                  value={config.content || config.text || ''}
                  onChange={(e) => handleConfigChange('content', e.target.value)}
                  placeholder="⚡ Workflow Alert: {{input}}"
                  className="w-full h-24 p-3 text-xs text-[var(--color-text-primary)] bg-[var(--card-bg)] border border-[var(--color-border-subtle)] rounded-2xl focus:outline-none focus:border-[var(--color-text-primary)] font-mono"
                />
              </div>
            </>
          )}

          {/* 2. SLACK ACTION */}
          {kind === 'slack-action' && (
            <>
              <div>
                <label className="block text-xs font-mono text-[var(--color-text-secondary)] mb-1.5">Slack Webhook URL / Channel</label>
                <input
                  type="text"
                  value={config.webhookUrl || config.channel || ''}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val.startsWith('http')) handleConfigChange('webhookUrl', val);
                    else handleConfigChange('channel', val);
                  }}
                  placeholder="https://hooks.slack.com/services/... or #ops"
                  className="w-full px-3.5 py-2 text-xs text-[var(--color-text-primary)] bg-[var(--card-bg)] border border-[var(--color-border-subtle)] rounded-2xl focus:outline-none focus:border-[var(--color-text-primary)] font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-mono text-[var(--color-text-secondary)] mb-1.5">Message Text</label>
                <textarea
                  value={config.text || config.content || ''}
                  onChange={(e) => handleConfigChange('text', e.target.value)}
                  placeholder="Alert: Step executed with result: {{input}}"
                  className="w-full h-24 p-3 text-xs text-[var(--color-text-primary)] bg-[var(--card-bg)] border border-[var(--color-border-subtle)] rounded-2xl focus:outline-none focus:border-[var(--color-text-primary)] font-mono"
                />
              </div>
            </>
          )}

          {/* 3. HTTP / WEBHOOK ACTION */}
          {(kind === 'http-action' || kind === 'webhook-action') && (
            <>
              <div>
                <label className="block text-xs font-mono text-[var(--color-text-secondary)] mb-1.5">API Endpoint URL</label>
                <input
                  type="url"
                  value={config.url || config.endpoint || ''}
                  onChange={(e) => handleConfigChange('url', e.target.value)}
                  placeholder="https://api.example.com/v1/events"
                  className="w-full px-3.5 py-2 text-xs text-[var(--color-text-primary)] bg-[var(--card-bg)] border border-[var(--color-border-subtle)] rounded-2xl focus:outline-none focus:border-[var(--color-text-primary)] font-mono"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-mono text-[var(--color-text-secondary)] mb-1.5">HTTP Method</label>
                  <select
                    value={config.method || 'POST'}
                    onChange={(e) => handleConfigChange('method', e.target.value)}
                    className="w-full px-3 py-2 text-xs text-[var(--color-text-primary)] bg-[var(--card-bg)] border border-[var(--color-border-subtle)] rounded-2xl focus:outline-none font-mono"
                  >
                    <option value="POST">POST</option>
                    <option value="GET">GET</option>
                    <option value="PUT">PUT</option>
                    <option value="DELETE">DELETE</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-mono text-[var(--color-text-secondary)] mb-1.5">Request Body / JSON</label>
                <textarea
                  value={config.body || config.payload || ''}
                  onChange={(e) => handleConfigChange('body', e.target.value)}
                  placeholder='{"event": "trigger", "data": "{{input}}"}'
                  className="w-full h-24 p-3 text-xs text-[var(--color-text-primary)] bg-[var(--card-bg)] border border-[var(--color-border-subtle)] rounded-2xl focus:outline-none focus:border-[var(--color-text-primary)] font-mono"
                />
              </div>
            </>
          )}

          {/* 4. GMAIL ACTION */}
          {kind === 'gmail-action' && (
            <>
              <div>
                <label className="block text-xs font-mono text-[var(--color-text-secondary)] mb-1.5">Recipient Email (To)</label>
                <input
                  type="email"
                  value={config.to || config.recipient || ''}
                  onChange={(e) => handleConfigChange('to', e.target.value)}
                  placeholder="recipient@company.com"
                  className="w-full px-3.5 py-2 text-xs text-[var(--color-text-primary)] bg-[var(--card-bg)] border border-[var(--color-border-subtle)] rounded-2xl focus:outline-none focus:border-[var(--color-text-primary)] font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-mono text-[var(--color-text-secondary)] mb-1.5">Email Subject</label>
                <input
                  type="text"
                  value={config.subject || ''}
                  onChange={(e) => handleConfigChange('subject', e.target.value)}
                  placeholder="Automated Workflow Notice"
                  className="w-full px-3.5 py-2 text-xs text-[var(--color-text-primary)] bg-[var(--card-bg)] border border-[var(--color-border-subtle)] rounded-2xl focus:outline-none focus:border-[var(--color-text-primary)] font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-mono text-[var(--color-text-secondary)] mb-1.5">Email Body</label>
                <textarea
                  value={config.body || config.text || ''}
                  onChange={(e) => handleConfigChange('body', e.target.value)}
                  placeholder="Hello, here is the automated report: {{input}}"
                  className="w-full h-24 p-3 text-xs text-[var(--color-text-primary)] bg-[var(--card-bg)] border border-[var(--color-border-subtle)] rounded-2xl focus:outline-none focus:border-[var(--color-text-primary)] font-mono"
                />
              </div>
            </>
          )}

          {/* 5. DEFAULT / OTHER NODES */}
          {kind && fields[kind] && (
            <label className="block text-xs font-semibold">
              {fields[kind][1]}
              <input className="mt-2 w-full rounded-xl border p-3" type={kind === 'delay-timer' ? 'number' : 'text'}
                min={0} max={300} value={config[fields[kind][0]] ?? ''}
                onChange={e => handleConfigChange(fields[kind][0], e.target.value)} />
            </label>
          )}
          {!fields[kind || ''] && !['discord-action', 'slack-action', 'http-action', 'webhook-action', 'gmail-action'].includes(kind || '') && (
            <>
              <div>
                <label className="block text-xs font-mono text-[var(--color-text-secondary)] mb-1.5">
                  {kind?.includes('llm') ? 'AI Instruction / Prompt' : 'Action Parameter'}
                </label>
                <textarea
                  value={config.prompt || config.text || ''}
                  onChange={(e) => handleConfigChange(kind?.includes('llm') ? 'prompt' : 'text', e.target.value)}
                  placeholder="Enter parameters or instructions (use {{input}} for upstream data)..."
                  className="w-full h-24 p-3 text-xs text-[var(--color-text-primary)] bg-[var(--card-bg)] border border-[var(--color-border-subtle)] rounded-2xl focus:outline-none focus:border-[var(--color-text-primary)] font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-[var(--color-text-secondary)] mb-1.5">Target Destination / Identifier</label>
                <input
                  type="text"
                  value={config.recipient || config.channel || config.spreadsheetId || ''}
                  onChange={(e) => handleConfigChange(kind?.includes('sheets') ? 'spreadsheetId' : 'channel', e.target.value)}
                  placeholder="Identifier or target channel..."
                  className="w-full px-3.5 py-2 text-xs text-[var(--color-text-primary)] bg-[var(--card-bg)] border border-[var(--color-border-subtle)] rounded-2xl focus:outline-none focus:border-[var(--color-text-primary)] font-mono"
                />
              </div>
            </>
          )}
        </div>

        <div className="mt-auto pt-6 border-t border-[var(--color-border-subtle)]">
          <button
            onClick={handleDeleteNode}
            className="w-full h-11 rounded-full border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:bg-rose-950/40 dark:border-rose-800 dark:text-rose-300 text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <Trash2 size={14} />
            <span>Remove Node</span>
          </button>
        </div>
      </div>
    </div>
  );
}
