const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { randomBytes } = require('node:crypto');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const { io } = require('socket.io-client');
const { setTimeout: wait } = require('node:timers/promises');

Object.assign(process.env, {
  NODE_ENV: 'test', JWT_SECRET: randomBytes(32).toString('hex'), CLIENT_URL: 'http://localhost:3000',
  OPENROUTER_API_KEY: '', GEMINI_API_KEY: '', SLACK_WEBHOOK_URL: '', DISCORD_WEBHOOK_URL: '',
  MONGO_URI: '', REDIS_URL: '',
});
const app = require('../src/app');
const { initSocket } = require('../src/config/socket');
const User = require('../src/models/User');
let mongo, server, sockets, url, owner, other;

async function request(path, cookie, body, method = body ? 'POST' : 'GET', expected = 200) {
  const r = await fetch(url + '/api' + path, {
    method, headers: { cookie, 'Content-Type': 'application/json', 'X-AgentFlow-Session': 'cookie' },
    body: body && JSON.stringify(body),
  });
  const data = await r.json();
  assert.equal(r.status, expected, data.message);
  return { ...data, cookie: r.headers.get('set-cookie')?.split(';')[0] };
}

before(async () => {
  mongo = await MongoMemoryServer.create({ instance: { launchTimeout: 60000 } });
  await mongoose.connect(mongo.getUri());
  await User.init();
  server = require('node:http').createServer(app);
  sockets = initSocket(server);
  server.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  url = 'http://127.0.0.1:' + server.address().port;
  const register = name => request('/auth/register', '', {
    name, email: name + '@example.com', password: randomBytes(12).toString('hex'),
  }, 'POST', 201);
  owner = (await register('owner')).cookie;
  other = (await register('other')).cookie;
});
after(async () => {
  await sockets?.close();
  await mongoose.disconnect();
  await mongo?.stop();
});

async function run(id) {
  const { execution } = await request('/workflows/' + id + '/execute', owner, {}, 'POST', 201);
  for (let i = 0; i < 100; i++) {
    await wait(100);
    const data = await request('/executions/' + execution._id + '/timeline', owner);
    if (['COMPLETED', 'FAILED'].includes(data.status)) return { ...data, id: execution._id };
  }
  assert.fail('Run failed to reach a terminal status');
}

async function subscribe(id, cookie) {
  const client = io(url, { transports: ['websocket'], extraHeaders: { cookie }, reconnection: false });
  try {
    return await client.timeout(4000).emitWithAck('subscribe:execution', id);
  } finally {
    client.disconnect();
  }
}

test('generated graph saves once, branches correctly and isolates dashboards, history and live logs', async () => {
  const draft = await request('/workflows/generate', owner, { prompt: 'Classify Gmail sentiment and if negative alert Slack, otherwise use Sheets' });
  const { workflow } = await request('/workflows', owner, draft.workflow, 'POST', 201);
  assert.equal(workflow.nodes.length, 5);
  const result = await run(workflow._id);
  assert.equal(result.status, 'COMPLETED');
  assert.ok(result.logs.some(log => log.nodeId === 'node_action_true' && log.agent === 'execution'));
  assert.ok(!result.logs.some(log => log.nodeId === 'node_action_false' && log.agent === 'execution'));
  const dashboard = await request('/workflows/dashboard', owner);
  assert.equal(dashboard.metrics.totalExecutions, 1);
  assert.equal(dashboard.workflows[0].successRate, '100.0%');
  assert.equal((await request('/executions', owner)).executions[0].workflow._id, workflow._id);
  assert.equal((await request('/workflows/dashboard', other)).workflows.length, 0);
  assert.equal((await request('/executions', other)).count, 0);
  await request('/executions/' + result.id + '/timeline', other, null, 'GET', 404);
  assert.equal(await subscribe(result.id, owner), true);
  assert.equal(await subscribe(result.id, other), false);
});

test('blank canvas, manual trigger, delay, save, run and cycle rejection', async () => {
  const { workflow } = await request('/workflows', owner, { name: 'Manual' }, 'POST', 201);
  const path = '/workflows/' + workflow._id;
  await request(path + '/execute', owner, {}, 'POST', 400);
  const nodes = ['webhook-trigger', 'delay-timer'].map((type, i) => ({
    id: 'n' + i, type: 'default', position: { x: i * 200, y: 0 },
    data: { type, label: type, config: { seconds: 0 } },
  }));
  const edges = [{ id: 'one', source: 'n0', target: 'n1' }];
  await request(path, owner, { nodes, edges }, 'PUT');
  assert.equal((await run(workflow._id)).status, 'COMPLETED');
  edges.push({ id: 'two', source: 'n1', target: 'n0' });
  await request(path, owner, { nodes, edges }, 'PUT');
  const failed = await run(workflow._id);
  assert.equal(failed.status, 'FAILED');
  assert.ok(failed.logs.some(log => log.level === 'error'));
});

test('settings persist and registration cannot grant administrator privileges', async () => {
  const notifications = { success: false, warning: true, failure: true };
  await request('/auth/settings', owner, { name: 'Test Operator', notifications }, 'PUT');
  const saved = await request('/auth/settings', owner);
  assert.deepEqual(saved.notifications, notifications);
  assert.equal((await request('/auth/me', owner)).user.name, 'Test Operator');
  assert.ok((await request('/notifications', owner)).notifications.every(item => item.type !== 'success'));
  await request('/auth/register', '', { name: 'Role check', role: 'admin',
    email: 'role@example.com', password: randomBytes(12).toString('hex') }, 'POST', 400);
});

test('credential storage uses the configured key and a fresh nonce', () => {
  const { encrypt, decrypt } = require('../src/utils/encryption');
  const value = randomBytes(16).toString('hex');
  const first = encrypt(value);
  assert.match(first, /^v2:/);
  assert.notEqual(first, encrypt(value));
  assert.equal(decrypt(first), value);
});
