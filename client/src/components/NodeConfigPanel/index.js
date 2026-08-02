import { useState, useEffect } from 'react';
import useWorkflowStateStore from '../../store/workflowStore';
import { X, Trash2, Sliders, Info } from 'lucide-react';

export default function NodeConfigPanel() {
  const { currentWorkflow, selectedNodeId, setSelectedNodeId, updateNodeConfig, setNodes, setEdges } = useWorkflowStateStore();
  
  const node = currentWorkflow?.nodes.find((n) => n.id === selectedNodeId);
  const [nodeLabel, setNodeLabel] = useState('');
  const [config, setConfig] = useState({});

  useEffect(() => {
    if (node) {
      setNodeLabel(node.data?.label || '');
      setConfig(node.data?.config || {});
    }
  }, [node, selectedNodeId]);

  if (!node) {
    return (
      <div className="w-80 border-l border-[#D9D7D0] bg-[#F0EFEB] p-6 flex flex-col justify-center items-center text-center shrink-0 select-none">
        <div className="w-12 h-12 rounded-full bg-white border border-[#D9D7D0] flex items-center justify-center text-[#8C8880] mb-3">
          <Sliders size={20} />
        </div>
        <p className="text-sm font-bold text-[#181818]">No Node Selected</p>
        <p className="text-xs text-[#8C8880] mt-1 max-w-[200px] leading-relaxed">Select any node on the canvas to configure its execution parameters.</p>
      </div>
    );
  }

  const handleConfigChange = (key, value) => {
    const newConfig = { ...config, [key]: value };
    setConfig(newConfig);
    updateNodeConfig(node.id, { [key]: value });
  };

  const handleLabelChange = (e) => {
    const newLabel = e.target.value;
    setNodeLabel(newLabel);
    
    const updatedNodes = currentWorkflow.nodes.map((n) => {
      if (n.id === node.id) {
        return { ...n, data: { ...n.data, label: newLabel } };
      }
      return n;
    });
    setNodes(updatedNodes);
  };

  const handleDeleteNode = () => {
    const updatedNodes = currentWorkflow.nodes.filter((n) => n.id !== node.id);
    const updatedEdges = currentWorkflow.edges.filter((e) => e.source !== node.id && e.target !== node.id);
    setNodes(updatedNodes);
    setEdges(updatedEdges);
    setSelectedNodeId(null);
  };

  return (
    <div className="w-80 border-l border-[#D9D7D0] bg-[#F0EFEB] p-5 flex flex-col gap-5 overflow-y-auto shrink-0 select-none">
      {/* Panel Header */}
      <div className="flex items-center justify-between border-b border-[#D9D7D0] pb-3">
        <div className="flex items-center gap-2">
          <Sliders className="text-[#181818]" size={16} />
          <h3 className="font-bold text-sm text-[#181818]">Configure Node</h3>
        </div>
        <button
          onClick={() => setSelectedNodeId(null)}
          className="text-[#8C8880] hover:text-[#181818] p-1.5 rounded-full border border-[#D9D7D0] bg-white cursor-pointer"
        >
          <X size={14} />
        </button>
      </div>

      <div className="flex-1 flex flex-col gap-5">
        <div>
          <label className="block text-[10px] font-mono font-bold text-[#8C8880] uppercase tracking-wider mb-1.5">
            Node Label
          </label>
          <input
            type="text"
            value={nodeLabel}
            onChange={handleLabelChange}
            className="w-full px-3.5 py-2.5 text-xs text-[#181818] bg-white border border-[#D9D7D0] rounded-2xl focus:outline-none focus:border-[#181818] font-bold"
          />
        </div>

        <div className="p-3.5 rounded-2xl border border-[#D9D7D0] bg-white flex items-start gap-2.5">
          <Info size={14} className="text-[#181818] shrink-0 mt-0.5" />
          <div>
            <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-[#8C8880] block">Node Metadata</span>
            <span className="text-xs font-mono font-bold text-[#181818] block mt-0.5">{node.type || 'Custom Action'}</span>
          </div>
        </div>

        {/* Dynamic configuration options */}
        <div className="space-y-4 pt-2">
          <span className="text-[10px] font-mono font-bold text-[#8C8880] uppercase tracking-widest block">Parameter Settings</span>

          <div>
            <label className="block text-xs font-mono text-[#8C8880] mb-1.5">Prompt / Action Text</label>
            <textarea
              value={config.prompt || config.text || ''}
              onChange={(e) => handleConfigChange(node.type?.includes('llm') ? 'prompt' : 'text', e.target.value)}
              placeholder="Enter node execution parameters..."
              className="w-full h-24 p-3 text-xs text-[#181818] bg-white border border-[#D9D7D0] rounded-2xl focus:outline-none focus:border-[#181818] font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-[#8C8880] mb-1.5">Target Destination / Recipient</label>
            <input
              type="text"
              value={config.recipient || config.channel || ''}
              onChange={(e) => handleConfigChange(node.type?.includes('gmail') ? 'recipient' : 'channel', e.target.value)}
              placeholder="#urgent-ops / user@domain.com"
              className="w-full px-3.5 py-2 text-xs text-[#181818] bg-white border border-[#D9D7D0] rounded-2xl focus:outline-none focus:border-[#181818] font-mono"
            />
          </div>
        </div>

        <div className="mt-auto pt-6 border-t border-[#D9D7D0]">
          <button
            onClick={handleDeleteNode}
            className="w-full h-11 rounded-full border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <Trash2 size={14} />
            <span>Remove Node</span>
          </button>
        </div>
      </div>
    </div>
  );
}
