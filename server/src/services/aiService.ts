import { asError } from '../utils/errors';
import type { WorkflowDraft, WorkflowNode, WorkflowEdge, NodeConfig } from '../types';
import { readGeminiText, readOpenRouterText } from './providerResponse';
import config from '../config/env';

const SYSTEM_PROMPT = `You are an AI Workflow Compiler for Agent Flow. Your job is to compile a natural language description of an automation into a structured visual workflow JSON object.

The JSON object must match this schema EXACTLY:
{
  "name": "Short name for the workflow",
  "description": "Short explanation",
  "trigger": { "type": "cron-trigger|gmail-trigger|sheets-trigger|webhook-trigger", "config": {} },
  "nodes": [
    {
      "id": "node_1",
      "type": "cron-trigger|gmail-trigger|sheets-trigger|webhook-trigger|gmail-action|slack-action|discord-action|sheets-action|llm-prompt|sentiment-classify|condition-branch|delay-timer",
      "position": { "x": 100, "y": 150 },
      "data": {
        "label": "Display Name",
        "type": "matching node type (same as parent type)",
        "config": {}
      }
    }
  ],
  "edges": [
    {
      "id": "e_1-2",
      "source": "node_1",
      "target": "node_2",
      "animated": true
    }
  ],
  "tags": ["string"]
}

Important layout & graph rules:
1. The first node (e.g. node_1) MUST be a trigger matching the "trigger" field's type.
2. Layout positions sequentially by incrementing x coordinates: trigger at x: 100, y: 150; node 2 at x: 350, y: 150; node 3 at x: 600, y: 150.
3. If using a conditional-branch node (If/Else), place the target 'True' action node at x: 850, y: 50, and the target 'False' action node at x: 850, y: 250.
4. Keep per-node config structures simple (e.g. for slack-action include { channel: "#feed", text: "Alert: {{input}}" }).
5. For conditions use config.condition with a single comparison such as {{input.sentiment}} === 'negative'. Label the outgoing edges "true" and "false".
6. Respond ONLY with valid, minified JSON. Do not write explanations. Do not wrap in markdown code blocks.`;

function parseGraph(text: string): WorkflowDraft {
  const graph: WorkflowDraft = JSON.parse(text);
  if (!Array.isArray(graph?.nodes) || !graph.nodes.some(n => n.type?.endsWith('-trigger')) ||
      !graph.nodes.every(n => n.id && n.data?.label && Number.isFinite(n.position?.x) && Number.isFinite(n.position?.y)) ||
      !Array.isArray(graph.edges)) {
    throw new Error('Provider returned an incomplete workflow');
  }
  return graph;
}

// Deterministic fallback rule-based builder
function compileRuleBasedGraph(prompt: string): WorkflowDraft {
  const p = prompt.toLowerCase();

  let name = 'Automated Workflow';
  let description = `Compiled from prompt: "${prompt}"`;
  let triggerType = 'cron-trigger';
  let triggerConfig: NodeConfig = {};
  let tags = ['automated'];

  // 1. Detect Trigger
  if (p.includes('gmail') || p.includes('email') || p.includes('mail')) {
    triggerType = 'gmail-trigger';
    triggerConfig = { query: 'label:unread' };
    tags.push('gmail');
  } else if (p.includes('sheet') || p.includes('google sheet') || p.includes('sheets')) {
    triggerType = 'sheets-trigger';
    triggerConfig = { range: 'Sheet1!A:Z' };
    tags.push('sheets');
  } else if (p.includes('webhook') || p.includes('api') || p.includes('catch')) {
    triggerType = 'webhook-trigger';
    triggerConfig = { pathSuffix: 'catch-event' };
    tags.push('api');
  } else {
    triggerType = 'cron-trigger';
    triggerConfig = { cron: '0 9 * * *' }; // Daily 9am
    tags.push('scheduled');
  }

  // Define nodes array
  const nodes: WorkflowNode[] = [];
  const edges: WorkflowEdge[] = [];

  // Always insert trigger node first
  nodes.push({
    id: 'node_trigger',
    type: triggerType,
    position: { x: 100, y: 150 },
    data: {
      label: triggerType === 'gmail-trigger' ? 'On Gmail Received' :
             triggerType === 'sheets-trigger' ? 'On Sheets Modified' :
             triggerType === 'webhook-trigger' ? 'Webhook Receiver' : 'Daily Schedule',
      type: triggerType,
      config: triggerConfig
    },
    style: {
      background: 'rgba(15, 23, 42, 0.9)',
      color: '#f3f4f6',
      border: '1px solid rgba(99, 102, 241, 0.7)',
      borderRadius: '12px',
      padding: '12px',
      fontSize: '12px',
      fontWeight: '600',
      width: 180,
      boxShadow: '0 0 15px -3px rgba(99, 102, 241, 0.2)'
    }
  });

  let currentX = 350;
  let lastNodeId = 'node_trigger';

  // 2. Detect AI classification / sentiment nodes
  if (p.includes('sentiment') || p.includes('classify')) {
    const aiNodeId = 'node_ai_sentiment';
    nodes.push({
      id: aiNodeId,
      type: 'sentiment-classify',
      position: { x: currentX, y: 150 },
      data: {
        label: 'Sentiment Classifier',
        type: 'sentiment-classify',
        config: { targetField: '{{input.body}}' }
      },
      style: {
        background: 'rgba(15, 23, 42, 0.9)',
        color: '#f3f4f6',
        border: '1px solid rgba(236, 72, 153, 0.7)',
        borderRadius: '12px',
        padding: '12px',
        fontSize: '12px',
        fontWeight: '600',
        width: 180
      }
    });

    edges.push({
      id: `e_${lastNodeId}-${aiNodeId}`,
      source: lastNodeId,
      target: aiNodeId,
      animated: true,
      style: { stroke: 'rgba(255, 255, 255, 0.2)', strokeWidth: 2 }
    });

    lastNodeId = aiNodeId;
    currentX += 250;
    tags.push('ai');
  } else if (p.includes('extract') || p.includes('ai') || p.includes('llm') || p.includes('gpt')) {
    const aiNodeId = 'node_ai_prompt';
    nodes.push({
      id: aiNodeId,
      type: 'llm-prompt',
      position: { x: currentX, y: 150 },
      data: {
        label: 'LLM Node',
        type: 'llm-prompt',
        config: { prompt: 'Summarize: {{input}}', provider: 'openrouter' }
      },
      style: {
        background: 'rgba(15, 23, 42, 0.9)',
        color: '#f3f4f6',
        border: '1px solid rgba(236, 72, 153, 0.7)',
        borderRadius: '12px',
        padding: '12px',
        fontSize: '12px',
        fontWeight: '600',
        width: 180
      }
    });

    edges.push({
      id: `e_${lastNodeId}-${aiNodeId}`,
      source: lastNodeId,
      target: aiNodeId,
      animated: true,
      style: { stroke: 'rgba(255, 255, 255, 0.2)', strokeWidth: 2 }
    });

    lastNodeId = aiNodeId;
    currentX += 250;
    tags.push('ai');
  }

  // 3. Detect Logic Condition
  const hasBranch = /\bif\b/.test(p) || p.includes('branch') || p.includes('negative') || p.includes('condition');

  if (hasBranch) {
    const branchId = 'node_logic_branch';
    nodes.push({
      id: branchId,
      type: 'condition-branch',
      position: { x: currentX, y: 150 },
      data: {
        label: 'If / Else Branch',
        type: 'condition-branch',
        config: { condition: '{{input.sentiment}} === \'negative\'' }
      },
      style: {
        background: 'rgba(15, 23, 42, 0.9)',
        color: '#f3f4f6',
        border: '1px solid rgba(245, 158, 11, 0.7)',
        borderRadius: '12px',
        padding: '12px',
        fontSize: '12px',
        fontWeight: '600',
        width: 180
      }
    });

    edges.push({
      id: `e_${lastNodeId}-${branchId}`,
      source: lastNodeId,
      target: branchId,
      animated: true,
      style: { stroke: 'rgba(255, 255, 255, 0.2)', strokeWidth: 2 }
    });

    // Branch logic creates split action nodes
    let actionTypeTrue = 'slack-action';
    let actionTypeFalse = 'sheets-action';

    if (p.includes('discord')) actionTypeTrue = 'discord-action';
    if (p.includes('slack')) actionTypeTrue = 'slack-action';
    if (p.includes('send email') || p.includes('send gmail')) actionTypeFalse = 'gmail-action';

    // True Action Node (placed at y: 50)
    const nodeTrueId = 'node_action_true';
    nodes.push({
      id: nodeTrueId,
      type: actionTypeTrue,
      position: { x: currentX + 250, y: 50 },
      data: {
        label: actionTypeTrue === 'slack-action' ? 'Alert Slack' : 'Notify Discord',
        type: actionTypeTrue,
        config: actionTypeTrue === 'slack-action' ? { channel: '#urgent', text: 'Alert: {{input}}' } : { content: 'Alert: {{input}}' }
      },
      style: {
        background: 'rgba(15, 23, 42, 0.9)',
        color: '#f3f4f6',
        border: '1px solid rgba(168, 85, 247, 0.7)',
        borderRadius: '12px',
        padding: '12px',
        fontSize: '12px',
        fontWeight: '600',
        width: 180
      }
    });

    // False Action Node (placed at y: 250)
    const nodeFalseId = 'node_action_false';
    nodes.push({
      id: nodeFalseId,
      type: actionTypeFalse,
      position: { x: currentX + 250, y: 250 },
      data: {
        label: actionTypeFalse === 'sheets-action' ? 'Log Google Sheets' : 'Send Gmail Update',
        type: actionTypeFalse,
        config: actionTypeFalse === 'sheets-action' ? { sheetName: 'Log', values: '{{input}}' } : { to: 'operator@agentflow.ai', subject: 'Workflow Log' }
      },
      style: {
        background: 'rgba(15, 23, 42, 0.9)',
        color: '#f3f4f6',
        border: '1px solid rgba(168, 85, 247, 0.7)',
        borderRadius: '12px',
        padding: '12px',
        fontSize: '12px',
        fontWeight: '600',
        width: 180
      }
    });

    edges.push(
      {
        id: `e_${branchId}-${nodeTrueId}`,
        source: branchId,
        target: nodeTrueId, label: 'true',
        animated: true,
        style: { stroke: 'rgba(255, 255, 255, 0.2)', strokeWidth: 2 }
      },
      {
        id: `e_${branchId}-${nodeFalseId}`,
        source: branchId,
        target: nodeFalseId, label: 'false',
        animated: true,
        style: { stroke: 'rgba(255, 255, 255, 0.2)', strokeWidth: 2 }
      }
    );

    name = 'Conditional Alert Workflow';
    description = 'Evaluates input logic to route alerts dynamically.';
    tags.push('alerts', 'conditional');
  } else {
    // Single sequential action flow
    let actionType = 'slack-action';
    if (p.includes('slack')) {
      actionType = 'slack-action';
      tags.push('slack');
    } else if (p.includes('discord')) {
      actionType = 'discord-action';
      tags.push('discord');
    } else if (p.includes('gmail') || p.includes('email') || p.includes('send')) {
      actionType = 'gmail-action';
      tags.push('gmail');
    } else if (p.includes('sheet') || p.includes('google sheets') || p.includes('append')) {
      actionType = 'sheets-action';
      tags.push('sheets');
    }

    const actionId = 'node_action';
    nodes.push({
      id: actionId,
      type: actionType,
      position: { x: currentX, y: 150 },
      data: {
        label: actionType === 'slack-action' ? 'Send Slack Message' :
               actionType === 'discord-action' ? 'Discord Webhook' :
               actionType === 'gmail-action' ? 'Send Gmail Notification' : 'Append Google Sheets',
        type: actionType,
        config: {}
      },
      style: {
        background: 'rgba(15, 23, 42, 0.9)',
        color: '#f3f4f6',
        border: '1px solid rgba(168, 85, 247, 0.7)',
        borderRadius: '12px',
        padding: '12px',
        fontSize: '12px',
        fontWeight: '600',
        width: 180
      }
    });

    edges.push({
      id: `e_${lastNodeId}-${actionId}`,
      source: lastNodeId,
      target: actionId,
      animated: true,
      style: { stroke: 'rgba(255, 255, 255, 0.2)', strokeWidth: 2 }
    });

    name = `Sync Pipeline: ${tags.slice(1).join(' & ')}`;
    description = `Automated trigger-action sync pipeline.`;
  }

  return {
    name,
    description,
    trigger: { type: triggerType, config: triggerConfig },
    nodes,
    edges,
    tags
  };
}

// Generate workflow graph using OpenRouter, Gemini or rule-based fallback compiler
async function generateGraphFromPrompt(prompt: string): Promise<WorkflowDraft> {
  // Option 1: OpenRouter (Primary)
  if (config.openrouterApiKey && config.openrouterApiKey.trim() !== '') {
    console.log('Using OpenRouter API to compile prompt...');
    try {
      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        signal: AbortSignal.timeout(25000),
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${config.openrouterApiKey}`,
          'HTTP-Referer': config.clientUrl,
          'X-Title': 'Agent Flow'
        },
        body: JSON.stringify({
          model: 'google/gemini-2.5-flash',
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            { role: 'user', content: `Compile this prompt: "${prompt}"` }
          ]
        })
      });

      if (!response.ok) {
        throw new Error(`OpenRouter HTTP ${response.status}`);
      }

      const text = readOpenRouterText(await response.json());
      if (text) {
        // Strip markdown code fences if output by LLM
        const cleanedText = text.replace(/```json/g, '').replace(/```/g, '').trim();
        return parseGraph(cleanedText);
      }
    } catch (cause) {
      const err = asError(cause);
      console.error('OpenRouter generation failed, trying Gemini API fallback...', err.message);
    }
  }

  // Option 2: Google Gemini REST API (Fallback)
  if (config.geminiApiKey && config.geminiApiKey.trim() !== '') {
    console.log('Using Google Gemini API to compile prompt...');
    try {
      const model = 'gemini-2.5-flash';
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${config.geminiApiKey}`;

      const response = await fetch(url, {
        method: 'POST',
        signal: AbortSignal.timeout(25000),
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: SYSTEM_PROMPT + `\n\nCompile this prompt: "${prompt}"` }
              ]
            }
          ],
          generationConfig: {
            responseMimeType: 'application/json'
          }
        })
      });

      if (!response.ok) {
        throw new Error(`Gemini API HTTP ${response.status}`);
      }

      const text = readGeminiText(await response.json());
      if (text) {
        const cleanedText = text.replace(/```json/g, '').replace(/```/g, '').trim();
        return parseGraph(cleanedText);
      }
    } catch (cause) {
      const err = asError(cause);
      console.error('Gemini API generation failed, executing rule-based compiler...', err.message);
    }
  }

  // Option 3: Deterministic Rule-Based Fallback Compiler
  console.log('Using local deterministic compiler for workflow generation...');
  return compileRuleBasedGraph(prompt);
}

export {
  generateGraphFromPrompt,
  compileRuleBasedGraph // exported for verification tests
};
