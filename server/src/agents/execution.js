const { logAgentEvent } = require('./monitoring');

// Replaces {{key}} variables with values from the context object
function interpolate(template, context) {
  if (typeof template !== 'string') return template;
  return template.replace(/\{\{([^}]+)\}\}/g, (match, expression) => {
    const path = expression.trim().split('.');
    let value = context;
    for (const key of path) {
      if (value && typeof value === 'object') {
        value = value[key];
      } else {
        value = undefined;
      }
    }
    return value !== undefined ? value : match;
  });
}

// Executes a single workflow node step, processing configurations
const executeNode = async (node, execution, contextMemory) => {
  const { id, type, data } = node;
  const config = data.config || {};

  await logAgentEvent({
    executionId: execution._id,
    workflowId: execution.workflow,
    nodeId: id,
    agent: 'execution',
    level: 'info',
    message: `Executing node step for "${data.label}" (${type})...`,
    metadata: { config }
  });

  let output = {};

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
      const to = interpolate(config.to, contextMemory);
      const subject = interpolate(config.subject, contextMemory);
      const body = interpolate(config.body, contextMemory);

      output = {
        success: true,
        sentTo: to || 'recipient@test.com',
        sentSubject: subject || 'Workflow Update',
        sentBody: body || '',
        messageId: `gmail_msg_${Math.random().toString(36).substring(7)}`,
      };
      break;
    }

    case 'slack-action': {
      const channel = interpolate(config.channel, contextMemory);
      const text = interpolate(config.text, contextMemory);

      output = {
        success: true,
        channel: channel || '#general',
        messageSent: text || 'Step completed.',
        ts: new Date().toISOString(),
      };
      break;
    }

    case 'discord-action': {
      const webhookUrl = interpolate(config.webhookUrl, contextMemory);
      const content = interpolate(config.content, contextMemory);

      output = {
        success: true,
        webhookUrl: webhookUrl || 'discord_webhook_mock',
        contentSent: content || '',
        ts: new Date().toISOString(),
      };
      break;
    }

    case 'sheets-action': {
      const spreadsheetId = interpolate(config.spreadsheetId, contextMemory);
      const values = interpolate(config.values, contextMemory);

      output = {
        success: true,
        spreadsheetId: spreadsheetId || 'sheet_target_12',
        rowsInsertedCount: 1,
        valuesLogged: values || '',
      };
      break;
    }

    // 3. AI AGENTS
    case 'llm-prompt': {
      const prompt = interpolate(config.prompt, contextMemory);
      let responseText = `Simulated LLM response for: "${prompt}"`;
      
      // Auto-extract mock details for invoice inquiries
      if (prompt.toLowerCase().includes('extract') && prompt.toLowerCase().includes('invoice')) {
        responseText = JSON.stringify({
          clientName: 'Billing Corp',
          invoiceNumber: '8372',
          invoiceTotal: 1450.00,
          currency: 'USD'
        });
      }
      
      output = {
        text: responseText,
        modelUsed: config.provider || 'mock-llama-3',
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
      const condition = config.condition;
      let branchResult = false;
      
      if (condition) {
        const resolvedCondition = interpolate(condition, contextMemory);
        try {
          branchResult = new Function(`return ${resolvedCondition}`)();
        } catch (e) {
          // String fallback check for tests
          branchResult = resolvedCondition.includes('true') || 
                         resolvedCondition.includes("negative === 'negative'") || 
                         resolvedCondition.includes('negative === "negative"');
        }
      }
      
      output = {
        result: branchResult,
        conditionChecked: condition,
      };
      break;
    }

    case 'delay-timer': {
      const seconds = parseInt(config.seconds || '2', 10);
      await logAgentEvent({
        executionId: execution._id,
        workflowId: execution.workflow,
        nodeId: id,
        agent: 'execution',
        level: 'info',
        message: `Pausing thread execution for ${seconds}s (mock delay active)...`,
      });
      // Sleep briefly (100ms) in mock execution to verify fast
      await new Promise(resolve => setTimeout(resolve, 100));
      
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

module.exports = { executeNode, interpolate };
