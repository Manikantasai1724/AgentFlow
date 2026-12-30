import './environment';
import { createServer, type Server } from 'node:http';
import type { AgentEvent, WorkflowDraft, ExecutionStatus } from '../src/types';
import { encrypt, decrypt } from '../src/utils/encryption';
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { io } from 'socket.io-client';
import { setTimeout as wait } from 'node:timers/promises';

import app from '../src/app';
import { initSocket } from '../src/config/socket';
import User from '../src/models/User';

let mongo: MongoMemoryServer;
let server: Server;
let sockets: ReturnType<typeof initSocket>;
let url: string;
let owner: string;
let other: string;

type SavedWorkflow = { workflow: WorkflowDraft & { _id: string } };
type Dashboard = { metrics: { totalExecutions: number }; workflows: { successRate: string | null }[] };
type History = { count: number; executions: { workflow: { _id: string } }[] };
type Timeline = { status: ExecutionStatus; logs: AgentEvent[] };

async function request<T extends object = object>(
  path: string, cookie: string, body?: object | null, method = body ? 'POST' : 'GET', expected = 200
) {
  const r = await fetch(url + '/api' + path, {
    method, headers: { cookie, 'Content-Type': 'application/json', 'X-AgentFlow-Session': 'cookie' },
    body: body && JSON.stringify(body),
  });
  const data = await r.json() as T & { message?: string };
  assert.equal(r.status, expected, data.message);
  return { ...data, cookie: r.headers.get('set-cookie')?.split(';')[0] };
}

before(async () => {
  mongo = await MongoMemoryServer.create({ instance: { launchTimeout: 60000 } });
  await mongoose.connect(mongo.getUri());
  await User.init();
  server = createServer(app);
  sockets = initSocket(server);
  server.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  const address = server.address();
  assert.ok(address && typeof address !== 'string');
  url = 'http://127.0.0.1:' + address.port;
  async function register(name: string) {
    const { cookie } = await request('/auth/register', '', {
      name, email: name + '@example.com', password: randomBytes(12).toString('hex'),
    }, 'POST', 201);
    assert.ok(cookie);
    return cookie;
  }
  owner = await register('owner');
  other = await register('other');
});
after(async () => {
  await sockets?.close();
  await mongoose.disconnect();
  await mongo?.stop();
});

async function run(id: string) {
  const { execution } = await request<{ execution: { _id: string } }>('/workflows/' + id + '/execute', owner, {}, 'POST', 201);
  for (let i = 0; i < 100; i++) {
    await wait(100);
    const data = await request<Timeline>('/executions/' + execution._id + '/timeline', owner);
    if (['COMPLETED', 'FAILED'].includes(data.status)) return { ...data, id: execution._id };
  }
  assert.fail('Run failed to reach a terminal status');
}

async function subscribe(id: string, cookie: string) {
  const client = io(url, { transports: ['websocket'], extraHeaders: { cookie }, reconnection: false });
  try {
    return await client.timeout(4000).emitWithAck('subscribe:execution', id);
  } finally {
    client.disconnect();
  }
}

test('generated graph saves once, branches correctly and isolates dashboards, history and live logs', async () => {
  const draft = await request<{ workflow: WorkflowDraft }>('/workflows/generate', owner, { prompt: 'Classify Gmail sentiment and if negative alert Slack, otherwise use Sheets' });
  const { workflow } = await request<SavedWorkflow>('/workflows', owner, draft.workflow, 'POST', 201);
  assert.equal(workflow.nodes.length, 5);
  const result = await run(workflow._id);
  assert.equal(result.status, 'COMPLETED');
  assert.ok(result.logs.some(log => log.nodeId === 'node_action_true' && log.agent === 'execution'));
  assert.ok(!result.logs.some(log => log.nodeId === 'node_action_false' && log.agent === 'execution'));
  const dashboard = await request<Dashboard>('/workflows/dashboard', owner);
  assert.equal(dashboard.metrics.totalExecutions, 1);
  assert.equal(dashboard.workflows[0].successRate, '100.0%');
  assert.equal((await request<History>('/executions', owner)).executions[0].workflow._id, workflow._id);
  assert.equal((await request<Dashboard>('/workflows/dashboard', other)).workflows.length, 0);
  assert.equal((await request<History>('/executions', other)).count, 0);
  await request('/executions/' + result.id + '/timeline', other, null, 'GET', 404);
  assert.equal(await subscribe(result.id, owner), true);
  assert.equal(await subscribe(result.id, other), false);
});

test('blank canvas, manual trigger, delay, save, run and cycle rejection', async () => {
  const { workflow } = await request<SavedWorkflow>('/workflows', owner, { name: 'Manual' }, 'POST', 201);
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
  const saved = await request<{ notifications: typeof notifications }>('/auth/settings', owner);
  assert.deepEqual(saved.notifications, notifications);
  assert.equal((await request<{ user: { name: string } }>('/auth/me', owner)).user.name, 'Test Operator');
  assert.ok((await request<{ notifications: { type: string }[] }>('/notifications', owner)).notifications.every(item => item.type !== 'success'));
  await request('/auth/register', '', { name: 'Role check', role: 'admin',
    email: 'role@example.com', password: randomBytes(12).toString('hex') }, 'POST', 400);
});

test('credential storage uses the configured key and a fresh nonce', () => {
  const value = randomBytes(16).toString('hex');
  const first = encrypt(value);
  assert.match(first, /^v2:/);
  assert.notEqual(first, encrypt(value));
  assert.equal(decrypt(first), value);
});
