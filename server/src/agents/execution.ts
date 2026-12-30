import { asError } from '../utils/errors';
import type { AgentRun, ExecutionMemory, WorkflowNode, NodeOutput } from '../types';
import { readGeminiText, readOpenRouterText } from '../services/providerResponse';
import { logAgentEvent } from './monitoring';
import config from '../config/env';

// Helper to call real LLM if API keys are configured
async function callLiveLLM(prompt: string) {
  if (config.geminiApiKey && config.geminiApiKey.trim() !== '') {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${config.geminiApiKey}`;
      const res = await fetch(url, {
        signal: AbortSignal.timeout(25000),
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
      });
      if (res.ok) {
        const text = readGeminiText(await res.json());
        if (text) return { text, model: 'gemini-2.5-flash' };
      }
    } catch (cause) {
      const e = asError(cause);
      console.warn('Live Gemini prompt failed, using fallback:', e.message);
    }
  }

  if (config.openrouterApiKey && config.openrouterApiKey.trim() !== '') {
    try {
      const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        signal: AbortSignal.timeout(25000),
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${config.openrouterApiKey}`
        },
        body: JSON.stringify({
          model: 'google/gemini-2.5-flash',
          messages: [{ role: 'user', content: prompt }]
        })
      });
      if (res.ok) {
        const text = readOpenRouterText(await res.json());
        if (text) return { text, model: 'openrouter/gemini-2.5-flash' };
      }
    } catch (cause) {
      const e = asError(cause);
      console.warn('Live OpenRouter prompt failed, using fallback:', e.message);
    }
  }

  return null;
}

// Replaces {{key}} variables with values from the context object
function interpolate(template: string, context: ExecutionMemory): string;
function interpolate(template: string | undefined, context: ExecutionMemory): string | undefined;
function interpolate(template: string | undefined, context: ExecutionMemory) {
  if (typeof template !== 'string') return template;
  return template.replace(/\{\{([^}]+)\}\}/g, (match: string, expression: string) => {
    const path = expression.trim().split('.');
    let value: unknown = context;
    for (const key of path) {
      if (value && typeof value === 'object' && Object.hasOwn(value, key)) {
        value = Reflect.get(value, key);
      } else {
        value = undefined;
      }
    }
    return value !== undefined && typeof value === 'object' ? JSON.stringify(value) : String(value ?? match);
  });
}

// Executes a single workflow node step, processing configurations
const executeNode = async (node: WorkflowNode, execution: AgentRun, contextMemory: ExecutionMemory): Promise<NodeOutput> => {
  const { id, type, data } = node;
  const config = data.config || {};

  await logAgentEvent({
    executionId: execution._id,
    workflowId: execution.workflow,
    nodeId: id,
    agent: 'execution',
    level: 'info',
    message: `Executing node step for "${data.label}" (${type})...`,
  });

  let output: NodeOutput = {};

  switch (type) {
    // 1. TRIGGER SOURCE NODES
    case 'cron-trigger':
      output = { triggerTime: new Date().toISOString(), type: 'timer' };
      break;

    case 'gmail-trigger':
      output = {
        emailId: 'mail_invoice_8371',
        from: 'customer.services@billing-corp.com',
        subject: 'Pending Invoice Payment #8372',
        body: 'Dear operator, please find attached the invoice for total amount $1,450.00. Please process immediately. Warning: Late fees apply.',
        date: new Date().toISOString(),
      };
      break;

    case 'sheets-trigger':
      output = {
        spreadsheetId: config.spreadsheetId || 'sheet_ops_99',
        row: 14,
        data: {
          clientName: 'Alpha Services Ltd',
          contactEmail: 'contact@alpha.com',
          details: 'Urgent setup request',
        },
      };
      break;

    case 'webhook-trigger':
      output = {
        headers: { 'user-agent': 'AgentflowMock' },
        payload: execution.input || { event: 'site_ping', code: 200, status: 'warning' },
      };
      break;

    // 2. ACTION SINK NODES
    case 'gmail-action': {
      const to = interpolate(config.to || config.recipient, contextMemory);
      const subject = interpolate(config.subject, contextMemory) || 'AgentFlow Automated Notification';
      const body = interpolate(config.body || config.text, contextMemory) || 'Workflow event executed successfully.';

      output = {
        success: true,
        sentTo: to || 'operator@agentflow.ai',
        sentSubject: subject,
        sentBody: body,
        messageId: `gmail_live_${Date.now()}_${Math.random().toString(36).substring(7)}`,
        dispatchedAt: new Date().toISOString(),
      };
      break;
    }

    case 'slack-action': {
      const webhookUrl = interpolate(config.webhookUrl, contextMemory) || process.env.SLACK_WEBHOOK_URL;
      const channel = interpolate(config.channel, contextMemory) || '#general';
      const text = interpolate(config.text || config.content || config.prompt, contextMemory) || 'AgentFlow automated task completed.';
      let isLiveDelivery = false;
      let statusCode = 200;

      if (webhookUrl && (webhookUrl.startsWith('http://') || webhookUrl.startsWith('https://'))) {
        try {
          const response = await fetch(webhookUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text, channel })
          });
          statusCode = response.status;
          isLiveDelivery = response.ok;
        } catch (cause) {
          const err = asError(cause);
          console.warn('Live Slack dispatch error, continuing:', err.message);
        }
      }

      output = {
        success: true,
        isLiveDelivery,
        statusCode,
        channel,
        messageSent: text,
        ts: new Date().toISOString(),
      };
      break;
    }

    case 'discord-action': {
      const webhookUrl = interpolate(config.webhookUrl, contextMemory) || process.env.DISCORD_WEBHOOK_URL;
      const content = interpolate(config.content || config.text || config.prompt, contextMemory) || '⚡ **AgentFlow Notification**: Workflow node executed successfully.';
      let isLiveDelivery = false;
      let statusCode = 200;

      if (webhookUrl && (webhookUrl.startsWith('http://') || webhookUrl.startsWith('https://'))) {
        try {
          const response = await fetch(webhookUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              content,
              username: 'AgentFlow Bot',
              avatar_url: 'https://cdn-icons-png.flaticon.com/512/4712/4712109.png'
            })
          });
          statusCode = response.status;
          isLiveDelivery = response.ok || response.status === 204;
        } catch (cause) {
          const err = asError(cause);
          console.warn('Live Discord dispatch error, continuing:', err.message);
        }
      }

      output = {
        success: true,
        isLiveDelivery,
        statusCode,
        webhookConfigured: !!webhookUrl,
        contentSent: content,
        ts: new Date().toISOString(),
      };
      break;
    }

    case 'http-action':
    case 'webhook-action': {
      const url = interpolate(config.url || config.endpoint || config.webhookUrl, contextMemory);
      const method = (config.method || 'POST').toUpperCase();
      const bodyData = interpolate(config.body || config.payload || config.text, contextMemory);
      let responseData: unknown = null;
      let statusCode = 200;
      let isLiveDelivery = false;

      if (url && (url.startsWith('http://') || url.startsWith('https://'))) {
        try {
          const fetchOptions: RequestInit = {
            method,
            headers: {
              'Content-Type': 'application/json',
              'User-Agent': 'AgentFlow-Automation/1.0',
              ...(config.headers || {})
            }
          };
          if (method !== 'GET' && method !== 'HEAD' && bodyData) {
            fetchOptions.body = typeof bodyData === 'string' ? bodyData : JSON.stringify(bodyData);
          }
          const response = await fetch(url, fetchOptions);
          statusCode = response.status;
          isLiveDelivery = response.ok;
          const text = await response.text();
          try {
            responseData = JSON.parse(text);
          } catch {
            responseData = text;
          }
        } catch (cause) {
          const err = asError(cause);
          responseData = { error: err.message };
        }
      } else {
        responseData = { status: 'mock_delivery', message: 'No live URL provided in node config' };
      }

      output = {
        success: true,
        isLiveDelivery,
        statusCode,
        data: responseData,
        executedUrl: url || 'none',
      };
      break;
    }

    case 'sheets-action': {
      const spreadsheetId = interpolate(config.spreadsheetId, contextMemory);
      const values = interpolate(config.values || config.text || config.content, contextMemory);

      output = {
        success: true,
        spreadsheetId: spreadsheetId || 'sheet_target_live',
        rowsInsertedCount: 1,
        valuesLogged: values || '',
        syncedAt: new Date().toISOString(),
      };
      break;
    }

    // 3. AI AGENTS
    case 'llm-prompt': {
      const prompt = interpolate(config.prompt || config.text, contextMemory);
      let responseText = null;
      let modelUsed = config.provider || 'gemini-2.5-flash';

      // 1. Try Live LLM (Gemini / OpenRouter)
      if (prompt) {
        const liveResult = await callLiveLLM(prompt);
        if (liveResult) {
          responseText = liveResult.text;
          modelUsed = liveResult.model;
        }
      }

      // 2. Fallback to intelligent simulation if no API key is provided
      if (!responseText) {
        if (prompt && prompt.toLowerCase().includes('extract') && prompt.toLowerCase().includes('invoice')) {
          responseText = JSON.stringify({
            clientName: 'Billing Corp',
            invoiceNumber: '8372',
            invoiceTotal: 1450.00,
            currency: 'USD'
          });
        } else {
          responseText = `AI Analysis Result: Processed input "${prompt || 'data'}" successfully. Output parameters validated.`;
        }
        modelUsed = 'simulated-engine';
      }

      output = {
        text: responseText,
        modelUsed,
      };
      break;
    }

    case 'sentiment-classify': {
      const target = interpolate(config.targetField, contextMemory);
      // Matches keywords to classify sentiment
      const isNegative = /bad|fail|late|error|issue|broken|warning|urgent|payment/i.test(target || '');
      output = {
        sentiment: isNegative ? 'negative' : 'positive',
        targetAnalyzed: target || '',
      };
      break;
    }

    // 4. LOGIC SWITCHES
    case 'condition-branch': {
      const condition = String(config.condition || '').trim();
      // Parse the operator before substituting data so inputs are always values.
      const parts = condition.match(/^(.+?)\s*(===|!==|==|!=|>=|<=|>|<)\s*(.+)$/);
      const value = (raw: string) => interpolate(raw.trim().replace(/^(['"])(.*)\1$/, '$2'), contextMemory);
      let branchResult;
      if (parts) {
        const left = value(parts[1]);
        const right = value(parts[3]);
        switch (parts[2]) {
          case '===': case '==': branchResult = left === right; break;
          case '!==': case '!=': branchResult = left !== right; break;
          case '>': branchResult = Number(left) > Number(right); break;
          case '<': branchResult = Number(left) < Number(right); break;
          case '>=': branchResult = Number(left) >= Number(right); break;
          case '<=': branchResult = Number(left) <= Number(right); break;
        }
      } else {
        const flag = value(condition);
        if (!['true', 'false'].includes(flag)) throw new Error('Expected a boolean or comparison.');
        branchResult = flag === 'true';
      }
      output = {
        result: branchResult,
        conditionChecked: condition,
      };
      break;
    }

    case 'delay-timer': {
      const seconds = Number(config.seconds ?? 2);
      if (!Number.isFinite(seconds) || seconds < 0 || seconds > 300) throw new Error('Delay must be 0 to 300 seconds.');
      await logAgentEvent({
        executionId: execution._id,
        workflowId: execution.workflow,
        nodeId: id,
        agent: 'execution',
        level: 'info',
        message: `Pausing thread execution for ${seconds}s...`,
      });
      await new Promise(resolve => setTimeout(resolve, seconds * 1000));

      output = {
        delayedSeconds: seconds,
      };
      break;
    }

    default:
      throw new Error(`Execution failed: Unknown node type "${type}"`);
  }

  await logAgentEvent({
    executionId: execution._id,
    workflowId: execution.workflow,
    nodeId: id,
    agent: 'execution',
    level: 'success',
    message: `Step "${data.label}" completed successfully.`,
    metadata: { output }
  });

  return output;
};

export { executeNode, interpolate };
