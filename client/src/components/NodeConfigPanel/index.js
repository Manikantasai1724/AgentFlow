import { useState, useEffect } from 'react';
import useWorkflowStateStore from '../../store/workflowStore';
import { X, Trash2, Sliders, Info } from 'lucide-react';

export default function NodeConfigPanel() {
  const { currentWorkflow, selectedNodeId, setSelectedNodeId, updateNodeConfig, setNodes, setEdges } = useWorkflowStateStore();
  
  const node = currentWorkflow?.nodes.find((n) => n.id === selectedNodeId);
  const [nodeLabel, setNodeLabel] = useState('');
  const [config, setConfig] = useState({});

  // Reset local state when selected node changes
  useEffect(() => {
    if (node) {
      setNodeLabel(node.data?.label || '');
      setConfig(node.data?.config || {});
    }
  }, [node, selectedNodeId]);

  if (!node) {
    return (
      <div className="w-80 border-l border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-950/40 p-6 flex flex-col justify-center items-center text-center shrink-0 select-none transition-colors">
        <Sliders className="text-slate-400 dark:text-slate-650 mb-3" size={32} />
        <p className="text-sm font-bold text-slate-500 dark:text-slate-400">No Node Selected</p>
        <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 max-w-[200px] font-semibold leading-relaxed">Select any node on the canvas to configure its parameters.</p>
      </div>
    );
  }

  // Update specific configuration key
  const handleConfigChange = (key, value) => {
    const newConfig = { ...config, [key]: value };
    setConfig(newConfig);
    updateNodeConfig(node.id, { [key]: value });
  };

  // Update node display name / label
  const handleLabelChange = (e) => {
    const newLabel = e.target.value;
    setNodeLabel(newLabel);
    
    // Update label directly in nodes array
    const updatedNodes = currentWorkflow.nodes.map((n) => {
      if (n.id === node.id) {
        return { ...n, data: { ...n.data, label: newLabel } };
      }
      return n;
    });
    setNodes(updatedNodes);
  };

  // Delete node and its connections
  const handleDeleteNode = () => {
    const updatedNodes = currentWorkflow.nodes.filter((n) => n.id !== node.id);
    const updatedEdges = currentWorkflow.edges.filter((e) => e.source !== node.id && e.target !== node.id);
    setNodes(updatedNodes);
    setEdges(updatedEdges);
    setSelectedNodeId(null);
  };

  return (
    <div className="w-80 border-l border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-950/40 p-5 flex flex-col gap-5 overflow-y-auto shrink-0 select-none transition-colors">
      {/* Panel Header */}
      <div className="flex items-center justify-between border-b border-slate-150 dark:border-slate-850 pb-3 select-none">
        <div className="flex items-center gap-2">
          <Sliders className="text-sky-600 dark:text-sky-400" size={16} />
          <h3 className="font-extrabold text-sm text-slate-800 dark:text-slate-200">Configure Node</h3>
        </div>
        <button
          onClick={() => setSelectedNodeId(null)}
          className="text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors cursor-pointer"
        >
          <X size={16} />
        </button>
      </div>

      <div className="flex-1 flex flex-col gap-5">
        {/* Node Name input (Floating Label) */}
        <div className="relative mt-2">
          <input
            id="node-label-input"
            type="text"
            placeholder=" "
            value={nodeLabel}
            onChange={handleLabelChange}
            className="peer block w-full px-3 py-2.5 text-xs text-slate-800 dark:text-slate-100 bg-transparent border border-slate-200 dark:border-slate-800 rounded-xl appearance-none focus:outline-none focus:ring-0 focus:border-sky-500 dark:focus:border-sky-400 transition-all font-semibold"
          />
          <label
            htmlFor="node-label-input"
            className="absolute text-[10px] text-slate-400 dark:text-slate-500 duration-150 transform -translate-y-3.5 scale-75 top-2 z-10 origin-[0] bg-white dark:bg-[#0c121e] px-1.5 peer-focus:px-1.5 peer-focus:text-sky-500 dark:peer-focus:text-sky-400 peer-placeholder-shown:scale-100 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:top-1/2 peer-placeholder-shown:left-3 peer-focus:top-2 peer-focus:scale-75 peer-focus:-translate-y-3.5 peer-focus:left-2 pointer-events-none font-bold uppercase transition-all"
          >
            Node Name
          </label>
        </div>

        {/* Node Type Metadata */}
        <div className="p-3 rounded-xl border border-slate-150 dark:border-slate-850 bg-slate-50/50 dark:bg-slate-900/10 flex items-start gap-2 select-none shadow-sm">
          <Info size={14} className="text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
          <div>
            <span className="text-[9px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500 block">Node Type</span>
            <span className="text-xs font-bold text-slate-650 dark:text-slate-400">{node.type}</span>
          </div>
        </div>

        {/* Dynamic configurations based on node type */}
        <div className="border-t border-slate-150 dark:border-slate-850 pt-4 flex-1 space-y-5">
          <span className="text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest block select-none">Parameters</span>

          {/* CRON TRIGGER CONFIGS */}
          {node.type === 'cron-trigger' && (
            <>
              <div className="relative">
                <input
                  id="cron-input"
                  type="text"
                  placeholder=" "
                  value={config.cron || ''}
                  onChange={(e) => handleConfigChange('cron', e.target.value)}
                  className="peer block w-full px-3 py-2.5 text-xs text-slate-800 dark:text-slate-100 bg-transparent border border-slate-200 dark:border-slate-800 rounded-xl appearance-none focus:outline-none focus:ring-0 focus:border-sky-500 dark:focus:border-sky-400 transition-all font-semibold"
                />
                <label
                  htmlFor="cron-input"
                  className="absolute text-[10px] text-slate-400 dark:text-slate-500 duration-150 transform -translate-y-3.5 scale-75 top-2 z-10 origin-[0] bg-white dark:bg-[#0c121e] px-1.5 peer-focus:px-1.5 peer-focus:text-sky-500 dark:peer-focus:text-sky-400 peer-placeholder-shown:scale-100 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:top-1/2 peer-placeholder-shown:left-3 peer-focus:top-2 peer-focus:scale-75 peer-focus:-translate-y-3.5 peer-focus:left-2 pointer-events-none font-bold uppercase transition-all"
                >
                  Cron Schedule
                </label>
                <span className="text-[9px] text-slate-400 dark:text-slate-550 italic font-semibold mt-1 block">Format: minute hour day month day-of-week</span>
              </div>
              <div className="relative">
                <input
                  id="iterations-input"
                  type="number"
                  placeholder=" "
                  value={config.maxIterations || ''}
                  onChange={(e) => handleConfigChange('maxIterations', e.target.value)}
                  className="peer block w-full px-3 py-2.5 text-xs text-slate-800 dark:text-slate-100 bg-transparent border border-slate-200 dark:border-slate-800 rounded-xl appearance-none focus:outline-none focus:ring-0 focus:border-sky-500 dark:focus:border-sky-400 transition-all font-semibold"
                />
                <label
                  htmlFor="iterations-input"
                  className="absolute text-[10px] text-slate-400 dark:text-slate-500 duration-150 transform -translate-y-3.5 scale-75 top-2 z-10 origin-[0] bg-white dark:bg-[#0c121e] px-1.5 peer-focus:px-1.5 peer-focus:text-sky-500 dark:peer-focus:text-sky-400 peer-placeholder-shown:scale-100 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:top-1/2 peer-placeholder-shown:left-3 peer-focus:top-2 peer-focus:scale-75 peer-focus:-translate-y-3.5 peer-focus:left-2 pointer-events-none font-bold uppercase transition-all"
                >
                  Max Iterations (Optional)
                </label>
              </div>
            </>
          )}

          {/* GMAIL TRIGGER CONFIGS */}
          {node.type === 'gmail-trigger' && (
            <div className="relative">
              <input
                id="query-input"
                type="text"
                placeholder=" "
                value={config.query || ''}
                onChange={(e) => handleConfigChange('query', e.target.value)}
                className="peer block w-full px-3 py-2.5 text-xs text-slate-800 dark:text-slate-100 bg-transparent border border-slate-200 dark:border-slate-800 rounded-xl appearance-none focus:outline-none focus:ring-0 focus:border-sky-500 dark:focus:border-sky-400 transition-all font-semibold"
              />
              <label
                htmlFor="query-input"
                className="absolute text-[10px] text-slate-400 dark:text-slate-500 duration-150 transform -translate-y-3.5 scale-75 top-2 z-10 origin-[0] bg-white dark:bg-[#0c121e] px-1.5 peer-focus:px-1.5 peer-focus:text-sky-500 dark:peer-focus:text-sky-400 peer-placeholder-shown:scale-100 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:top-1/2 peer-placeholder-shown:left-3 peer-focus:top-2 peer-focus:scale-75 peer-focus:-translate-y-3.5 peer-focus:left-2 pointer-events-none font-bold uppercase transition-all"
              >
                Search Query Filter
              </label>
              <span className="text-[9px] text-slate-400 dark:text-slate-555 italic font-semibold mt-1 block">Gmail search operators are fully supported.</span>
            </div>
          )}

          {/* SHEETS TRIGGER CONFIGS */}
          {node.type === 'sheets-trigger' && (
            <>
              <div className="relative">
                <input
                  id="sheets-id-input"
                  type="text"
                  placeholder=" "
                  value={config.spreadsheetId || ''}
                  onChange={(e) => handleConfigChange('spreadsheetId', e.target.value)}
                  className="peer block w-full px-3 py-2.5 text-xs text-slate-800 dark:text-slate-100 bg-transparent border border-slate-200 dark:border-slate-800 rounded-xl appearance-none focus:outline-none focus:ring-0 focus:border-sky-500 dark:focus:border-sky-400 transition-all font-semibold"
                />
                <label
                  htmlFor="sheets-id-input"
                  className="absolute text-[10px] text-slate-400 dark:text-slate-500 duration-150 transform -translate-y-3.5 scale-75 top-2 z-10 origin-[0] bg-white dark:bg-[#0c121e] px-1.5 peer-focus:px-1.5 peer-focus:text-sky-500 dark:peer-focus:text-sky-400 peer-placeholder-shown:scale-100 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:top-1/2 peer-placeholder-shown:left-3 peer-focus:top-2 peer-focus:scale-75 peer-focus:-translate-y-3.5 peer-focus:left-2 pointer-events-none font-bold uppercase transition-all"
                >
                  Spreadsheet ID
                </label>
              </div>
              <div className="relative">
                <input
                  id="sheets-range-input"
                  type="text"
                  placeholder=" "
                  value={config.range || ''}
                  onChange={(e) => handleConfigChange('range', e.target.value)}
                  className="peer block w-full px-3 py-2.5 text-xs text-slate-800 dark:text-slate-100 bg-transparent border border-slate-200 dark:border-slate-800 rounded-xl appearance-none focus:outline-none focus:ring-0 focus:border-sky-500 dark:focus:border-sky-400 transition-all font-semibold"
                />
                <label
                  htmlFor="sheets-range-input"
                  className="absolute text-[10px] text-slate-400 dark:text-slate-500 duration-150 transform -translate-y-3.5 scale-75 top-2 z-10 origin-[0] bg-white dark:bg-[#0c121e] px-1.5 peer-focus:px-1.5 peer-focus:text-sky-500 dark:peer-focus:text-sky-400 peer-placeholder-shown:scale-100 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:top-1/2 peer-placeholder-shown:left-3 peer-focus:top-2 peer-focus:scale-75 peer-focus:-translate-y-3.5 peer-focus:left-2 pointer-events-none font-bold uppercase transition-all"
                >
                  Monitoring Range
                </label>
              </div>
            </>
          )}

          {/* WEBHOOK TRIGGER */}
          {node.type === 'webhook-trigger' && (
            <div className="relative">
              <input
                id="webhook-path-input"
                type="text"
                placeholder=" "
                value={config.pathSuffix || ''}
                onChange={(e) => handleConfigChange('pathSuffix', e.target.value)}
                className="peer block w-full px-3 py-2.5 text-xs text-slate-800 dark:text-slate-100 bg-transparent border border-slate-200 dark:border-slate-800 rounded-xl appearance-none focus:outline-none focus:ring-0 focus:border-sky-500 dark:focus:border-sky-400 transition-all font-semibold"
              />
              <label
                htmlFor="webhook-path-input"
                className="absolute text-[10px] text-slate-400 dark:text-slate-500 duration-150 transform -translate-y-3.5 scale-75 top-2 z-10 origin-[0] bg-white dark:bg-[#0c121e] px-1.5 peer-focus:px-1.5 peer-focus:text-sky-500 dark:peer-focus:text-sky-400 peer-placeholder-shown:scale-100 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:top-1/2 peer-placeholder-shown:left-3 peer-focus:top-2 peer-focus:scale-75 peer-focus:-translate-y-3.5 peer-focus:left-2 pointer-events-none font-bold uppercase transition-all"
              >
                Webhook Suffix Path
              </label>
            </div>
          )}

          {/* GMAIL ACTION */}
          {node.type === 'gmail-action' && (
            <>
              <div className="relative">
                <input
                  id="gmail-to-input"
                  type="text"
                  placeholder=" "
                  value={config.to || ''}
                  onChange={(e) => handleConfigChange('to', e.target.value)}
                  className="peer block w-full px-3 py-2.5 text-xs text-slate-800 dark:text-slate-100 bg-transparent border border-slate-200 dark:border-slate-800 rounded-xl appearance-none focus:outline-none focus:ring-0 focus:border-sky-500 dark:focus:border-sky-400 transition-all font-semibold"
                />
                <label
                  htmlFor="gmail-to-input"
                  className="absolute text-[10px] text-slate-400 dark:text-slate-500 duration-150 transform -translate-y-3.5 scale-75 top-2 z-10 origin-[0] bg-white dark:bg-[#0c121e] px-1.5 peer-focus:px-1.5 peer-focus:text-sky-500 dark:peer-focus:text-sky-400 peer-placeholder-shown:scale-100 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:top-1/2 peer-placeholder-shown:left-3 peer-focus:top-2 peer-focus:scale-75 peer-focus:-translate-y-3.5 peer-focus:left-2 pointer-events-none font-bold uppercase transition-all"
                >
                  To (Recipient)
                </label>
              </div>
              <div className="relative">
                <input
                  id="gmail-subject-input"
                  type="text"
                  placeholder=" "
                  value={config.subject || ''}
                  onChange={(e) => handleConfigChange('subject', e.target.value)}
                  className="peer block w-full px-3 py-2.5 text-xs text-slate-800 dark:text-slate-100 bg-transparent border border-slate-200 dark:border-slate-800 rounded-xl appearance-none focus:outline-none focus:ring-0 focus:border-sky-500 dark:focus:border-sky-400 transition-all font-semibold"
                />
                <label
                  htmlFor="gmail-subject-input"
                  className="absolute text-[10px] text-slate-400 dark:text-slate-500 duration-150 transform -translate-y-3.5 scale-75 top-2 z-10 origin-[0] bg-white dark:bg-[#0c121e] px-1.5 peer-focus:px-1.5 peer-focus:text-sky-500 dark:peer-focus:text-sky-400 peer-placeholder-shown:scale-100 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:top-1/2 peer-placeholder-shown:left-3 peer-focus:top-2 peer-focus:scale-75 peer-focus:-translate-y-3.5 peer-focus:left-2 pointer-events-none font-bold uppercase transition-all"
                >
                  Subject
                </label>
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block pl-1">Email Body Message</label>
                <textarea
                  rows={4}
                  placeholder="Hi there, here is the update: {{input}}"
                  value={config.body || ''}
                  onChange={(e) => handleConfigChange('body', e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:border-sky-500 rounded-xl text-xs focus:outline-none text-slate-800 dark:text-slate-200 placeholder:text-slate-400 resize-none font-semibold"
                />
              </div>
            </>
          )}

          {/* SLACK ACTION */}
          {node.type === 'slack-action' && (
            <>
              <div className="relative">
                <input
                  id="slack-channel-input"
                  type="text"
                  placeholder=" "
                  value={config.channel || ''}
                  onChange={(e) => handleConfigChange('channel', e.target.value)}
                  className="peer block w-full px-3 py-2.5 text-xs text-slate-800 dark:text-slate-100 bg-transparent border border-slate-200 dark:border-slate-800 rounded-xl appearance-none focus:outline-none focus:ring-0 focus:border-sky-500 dark:focus:border-sky-400 transition-all font-semibold"
                />
                <label
                  htmlFor="slack-channel-input"
                  className="absolute text-[10px] text-slate-400 dark:text-slate-500 duration-150 transform -translate-y-3.5 scale-75 top-2 z-10 origin-[0] bg-white dark:bg-[#0c121e] px-1.5 peer-focus:px-1.5 peer-focus:text-sky-500 dark:peer-focus:text-sky-400 peer-placeholder-shown:scale-100 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:top-1/2 peer-placeholder-shown:left-3 peer-focus:top-2 peer-focus:scale-75 peer-focus:-translate-y-3.5 peer-focus:left-2 pointer-events-none font-bold uppercase transition-all"
                >
                  Slack Channel
                </label>
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block pl-1">Notification Message</label>
                <textarea
                  rows={4}
                  placeholder="Hello channel! Log output: {{input}}"
                  value={config.text || ''}
                  onChange={(e) => handleConfigChange('text', e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:border-sky-500 rounded-xl text-xs focus:outline-none text-slate-800 dark:text-slate-200 placeholder:text-slate-400 resize-none font-semibold"
                />
              </div>
            </>
          )}

          {/* DISCORD ACTION */}
          {node.type === 'discord-action' && (
            <>
              <div className="relative">
                <input
                  id="discord-url-input"
                  type="text"
                  placeholder=" "
                  value={config.webhookUrl || ''}
                  onChange={(e) => handleConfigChange('webhookUrl', e.target.value)}
                  className="peer block w-full px-3 py-2.5 text-xs text-slate-800 dark:text-slate-100 bg-transparent border border-slate-200 dark:border-slate-800 rounded-xl appearance-none focus:outline-none focus:ring-0 focus:border-sky-500 dark:focus:border-sky-400 transition-all font-semibold"
                />
                <label
                  htmlFor="discord-url-input"
                  className="absolute text-[10px] text-slate-400 dark:text-slate-500 duration-150 transform -translate-y-3.5 scale-75 top-2 z-10 origin-[0] bg-white dark:bg-[#0c121e] px-1.5 peer-focus:px-1.5 peer-focus:text-sky-500 dark:peer-focus:text-sky-400 peer-placeholder-shown:scale-100 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:top-1/2 peer-placeholder-shown:left-3 peer-focus:top-2 peer-focus:scale-75 peer-focus:-translate-y-3.5 peer-focus:left-2 pointer-events-none font-bold uppercase transition-all"
                >
                  Webhook URL
                </label>
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block pl-1">Message Content</label>
                <textarea
                  rows={3}
                  placeholder="Event parsed: {{input}}"
                  value={config.content || ''}
                  onChange={(e) => handleConfigChange('content', e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:border-sky-500 rounded-xl text-xs focus:outline-none text-slate-800 dark:text-slate-200 placeholder:text-slate-400 resize-none font-semibold"
                />
              </div>
            </>
          )}

          {/* SHEETS ACTION */}
          {node.type === 'sheets-action' && (
            <>
              <div className="relative">
                <input
                  id="sheets-action-id"
                  type="text"
                  placeholder=" "
                  value={config.spreadsheetId || ''}
                  onChange={(e) => handleConfigChange('spreadsheetId', e.target.value)}
                  className="peer block w-full px-3 py-2.5 text-xs text-slate-800 dark:text-slate-100 bg-transparent border border-slate-200 dark:border-slate-800 rounded-xl appearance-none focus:outline-none focus:ring-0 focus:border-sky-500 dark:focus:border-sky-400 transition-all font-semibold"
                />
                <label
                  htmlFor="sheets-action-id"
                  className="absolute text-[10px] text-slate-400 dark:text-slate-500 duration-150 transform -translate-y-3.5 scale-75 top-2 z-10 origin-[0] bg-white dark:bg-[#0c121e] px-1.5 peer-focus:px-1.5 peer-focus:text-sky-500 dark:peer-focus:text-sky-400 peer-placeholder-shown:scale-100 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:top-1/2 peer-placeholder-shown:left-3 peer-focus:top-2 peer-focus:scale-75 peer-focus:-translate-y-3.5 peer-focus:left-2 pointer-events-none font-bold uppercase transition-all"
                >
                  Spreadsheet ID
                </label>
              </div>
              <div className="relative">
                <input
                  id="sheets-name-input"
                  type="text"
                  placeholder=" "
                  value={config.sheetName || ''}
                  onChange={(e) => handleConfigChange('sheetName', e.target.value)}
                  className="peer block w-full px-3 py-2.5 text-xs text-slate-800 dark:text-slate-100 bg-transparent border border-slate-200 dark:border-slate-800 rounded-xl appearance-none focus:outline-none focus:ring-0 focus:border-sky-500 dark:focus:border-sky-400 transition-all font-semibold"
                />
                <label
                  htmlFor="sheets-name-input"
                  className="absolute text-[10px] text-slate-400 dark:text-slate-500 duration-150 transform -translate-y-3.5 scale-75 top-2 z-10 origin-[0] bg-white dark:bg-[#0c121e] px-1.5 peer-focus:px-1.5 peer-focus:text-sky-500 dark:peer-focus:text-sky-400 peer-placeholder-shown:scale-100 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:top-1/2 peer-placeholder-shown:left-3 peer-focus:top-2 peer-focus:scale-75 peer-focus:-translate-y-3.5 peer-focus:left-2 pointer-events-none font-bold uppercase transition-all"
                >
                  Sheet Name
                </label>
              </div>
              <div className="relative">
                <input
                  id="sheets-values-input"
                  type="text"
                  placeholder=" "
                  value={config.values || ''}
                  onChange={(e) => handleConfigChange('values', e.target.value)}
                  className="peer block w-full px-3 py-2.5 text-xs text-slate-800 dark:text-slate-100 bg-transparent border border-slate-200 dark:border-slate-800 rounded-xl appearance-none focus:outline-none focus:ring-0 focus:border-sky-500 dark:focus:border-sky-400 transition-all font-semibold"
                />
                <label
                  htmlFor="sheets-values-input"
                  className="absolute text-[10px] text-slate-400 dark:text-slate-500 duration-150 transform -translate-y-3.5 scale-75 top-2 z-10 origin-[0] bg-white dark:bg-[#0c121e] px-1.5 peer-focus:px-1.5 peer-focus:text-sky-500 dark:peer-focus:text-sky-400 peer-placeholder-shown:scale-100 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:top-1/2 peer-placeholder-shown:left-3 peer-focus:top-2 peer-focus:scale-75 peer-focus:-translate-y-3.5 peer-focus:left-2 pointer-events-none font-bold uppercase transition-all"
                >
                  Values to Append
                </label>
              </div>
            </>
          )}

          {/* LLM PROMPT AGENT */}
          {node.type === 'llm-prompt' && (
            <>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block pl-1">System Instruction Prompt</label>
                <textarea
                  rows={5}
                  placeholder="You are a data extractor. Pull the name, billingAddress, and total amount from: {{input}}"
                  value={config.prompt || ''}
                  onChange={(e) => handleConfigChange('prompt', e.target.value)}
                  className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:border-sky-500 rounded-xl text-xs focus:outline-none text-slate-800 dark:text-slate-200 placeholder:text-slate-400 resize-none font-mono font-semibold"
                />
              </div>
              <div className="space-y-1.5 select-none">
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block pl-1 mb-1">Prefer Agent Provider</label>
                <div className="relative">
                  <select
                    value={config.provider || 'openrouter'}
                    onChange={(e) => handleConfigChange('provider', e.target.value)}
                    className="block w-full px-3 py-2.5 text-xs text-slate-800 dark:text-slate-150 bg-transparent border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:border-sky-500 transition-all cursor-pointer appearance-none font-semibold"
                  >
                    <option value="openrouter" className="bg-white dark:bg-slate-905 text-slate-800 dark:text-slate-200">OpenRouter (Primary)</option>
                    <option value="gemini" className="bg-white dark:bg-slate-905 text-slate-800 dark:text-slate-200">Google Gemini (Fallback)</option>
                  </select>
                  <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-slate-400">
                    <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20">
                      <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
                    </svg>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* SENTIMENT CLASSIFY */}
          {node.type === 'sentiment-classify' && (
            <div className="relative">
              <input
                id="sentiment-input-field"
                type="text"
                placeholder=" "
                value={config.targetField || ''}
                onChange={(e) => handleConfigChange('targetField', e.target.value)}
                className="peer block w-full px-3 py-2.5 text-xs text-slate-800 dark:text-slate-100 bg-transparent border border-slate-200 dark:border-slate-800 rounded-xl appearance-none focus:outline-none focus:ring-0 focus:border-sky-500 dark:focus:border-sky-400 transition-all font-semibold"
              />
              <label
                htmlFor="sentiment-input-field"
                className="absolute text-[10px] text-slate-400 dark:text-slate-500 duration-150 transform -translate-y-3.5 scale-75 top-2 z-10 origin-[0] bg-white dark:bg-[#0c121e] px-1.5 peer-focus:px-1.5 peer-focus:text-sky-500 dark:peer-focus:text-sky-400 peer-placeholder-shown:scale-100 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:top-1/2 peer-placeholder-shown:left-3 peer-focus:top-2 peer-focus:scale-75 peer-focus:-translate-y-3.5 peer-focus:left-2 pointer-events-none font-bold uppercase transition-all"
              >
                Sentiment Input Content
              </label>
            </div>
          )}

          {/* CONDITION BRANCH */}
          {node.type === 'condition-branch' && (
            <div className="relative">
              <input
                id="condition-input-field"
                type="text"
                placeholder=" "
                value={config.condition || ''}
                onChange={(e) => handleConfigChange('condition', e.target.value)}
                className="peer block w-full px-3 py-2.5 text-xs text-slate-800 dark:text-slate-100 bg-transparent border border-slate-200 dark:border-slate-800 rounded-xl appearance-none focus:outline-none focus:ring-0 focus:border-sky-500 dark:focus:border-sky-400 transition-all font-mono font-semibold"
              />
              <label
                htmlFor="condition-input-field"
                className="absolute text-[10px] text-slate-400 dark:text-slate-500 duration-150 transform -translate-y-3.5 scale-75 top-2 z-10 origin-[0] bg-white dark:bg-[#0c121e] px-1.5 peer-focus:px-1.5 peer-focus:text-sky-500 dark:peer-focus:text-sky-400 peer-placeholder-shown:scale-100 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:top-1/2 peer-placeholder-shown:left-3 peer-focus:top-2 peer-focus:scale-75 peer-focus:-translate-y-3.5 peer-focus:left-2 pointer-events-none font-bold uppercase transition-all"
              >
                Conditional Check
              </label>
            </div>
          )}

          {/* DELAY TIMER */}
          {node.type === 'delay-timer' && (
            <div className="relative">
              <input
                id="delay-seconds-input"
                type="number"
                placeholder=" "
                value={config.seconds || ''}
                onChange={(e) => handleConfigChange('seconds', e.target.value)}
                className="peer block w-full px-3 py-2.5 text-xs text-slate-800 dark:text-slate-100 bg-transparent border border-slate-200 dark:border-slate-800 rounded-xl appearance-none focus:outline-none focus:ring-0 focus:border-sky-500 dark:focus:border-sky-400 transition-all font-semibold"
              />
              <label
                htmlFor="delay-seconds-input"
                className="absolute text-[10px] text-slate-400 dark:text-slate-500 duration-150 transform -translate-y-3.5 scale-75 top-2 z-10 origin-[0] bg-white dark:bg-[#0c121e] px-1.5 peer-focus:px-1.5 peer-focus:text-sky-500 dark:peer-focus:text-sky-400 peer-placeholder-shown:scale-100 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:top-1/2 peer-placeholder-shown:left-3 peer-focus:top-2 peer-focus:scale-75 peer-focus:-translate-y-3.5 peer-focus:left-2 pointer-events-none font-bold uppercase transition-all"
              >
                Wait Duration (Seconds)
              </label>
            </div>
          )}
        </div>
      </div>

      {/* Delete Node action */}
      <button
        onClick={handleDeleteNode}
        className="w-full py-2.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 rounded-xl text-xs font-bold flex items-center justify-center gap-2 border border-rose-200 dark:border-rose-500/20 transition-all cursor-pointer mt-auto shrink-0 shadow-sm"
      >
        <Trash2 size={14} />
        <span>Delete Selected Node</span>
      </button>
    </div>
  );
}
