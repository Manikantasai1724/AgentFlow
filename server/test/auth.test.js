const { test, before, after, mock } = require('node:test');
const assert = require('node:assert/strict');
const { createHash, generateKeyPairSync, randomBytes } = require('node:crypto');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');

const origin = 'http://localhost:3000';
const redirect = 'http://localhost:5000/api/auth/google/callback';
Object.assign(process.env, {
  NODE_ENV: 'test', JWT_SECRET: randomBytes(32).toString('hex'), CLIENT_URL: origin,
  GOOGLE_CLIENT_ID: 'test.apps.googleusercontent.com', GOOGLE_CLIENT_SECRET: 'test-only',
  GOOGLE_REDIRECT_URI: redirect, MONGO_URI: '', REDIS_URL: '',
});
const app = require('../src/app');
const config = require('../src/config/env');
const User = require('../src/models/User');
const GoogleLogin = require('../src/models/GoogleLogin');

let mongo, server, base;
const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const codes = new Map();
before(async () => {
  mongo = await MongoMemoryServer.create({ instance: { launchTimeout: 60000 } });
  await mongoose.connect(mongo.getUri());
  await Promise.all([User.init(), GoogleLogin.init()]);
  server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  base = 'http://127.0.0.1:' + server.address().port + '/api/auth';
  // Replace only Google's network calls. The SDK still verifies signed ID tokens.
  mock.method(OAuth2Client.prototype, 'getFederatedSignonCertsAsync', async () => ({
    certs: { test: publicKey.export({ type: 'spki', format: 'pem' }) },
  }));
  mock.method(OAuth2Client.prototype, 'getToken', async ({ code, codeVerifier, redirect_uri }) => {
    const { challenge, claims, corrupt } = codes.get(code);
    assert.equal(createHash('sha256').update(codeVerifier).digest('base64url'), challenge);
    assert.equal(redirect_uri, redirect);
    const idToken = jwt.sign(claims, privateKey, { algorithm: 'RS256', keyid: 'test' });
    return { tokens: { id_token: corrupt ? idToken + 'bad' : idToken } };
  });
});

after(async () => {
  mock.restoreAll();
  server?.close();
  await mongoose.disconnect();
  await mongo?.stop();
});

const request = (path, headers = {}, data) => fetch(base + path, {
  redirect: 'manual', method: data ? 'POST' : 'GET',
  headers: { origin, 'Content-Type': 'application/json', ...headers },
  body: data && JSON.stringify(data),
});
const location = response => response.headers.get('location');
const cookie = response => response.headers.getSetCookie().at(-1).split(';')[0];

async function start(overrides = {}) {
  const r = await request('/google?page=register');
  assert.equal(r.status, 303);
  const url = new URL(location(r));
  assert.equal(url.origin, 'https://accounts.google.com');
  const p = url.searchParams;
  assert.equal(p.get('redirect_uri'), redirect);
  assert.equal(p.get('code_challenge_method'), 'S256');
  assert.equal(p.get('scope'), 'openid email profile');
  assert.ok(p.get('nonce') && p.get('state'));
  assert.ok(!p.has('client_secret'));
  const code = randomBytes(16).toString('hex');
  codes.set(code, {
    challenge: p.get('code_challenge'),
    claims: {
      nonce: p.get('nonce'), sub: 'google-one', aud: config.googleClientId,
      iss: 'https://accounts.google.com', exp: Math.floor(Date.now() / 1000) + 300,
      email: 'Example@example.com', email_verified: true, name: 'Example', ...overrides,
    },
  });
  const path = '/google/callback?state=' + p.get('state') + '&code=' + code;
  return { code, path, headers: { cookie: cookie(r) } };
}

test('Google creates a passwordless operator, restores the session and reuses the subject', async () => {
  for (let i = 0; i < 2; i++) {
    const { path, headers } = await start();
    const r = await request(path, headers);
    assert.equal(location(r), origin + '/dashboard');
    assert.match(r.headers.getSetCookie().at(-1), /HttpOnly; SameSite=Lax/);
    const session = { cookie: cookie(r) };
    const me = await (await request('/me', session)).json();
    assert.equal(me.user.email, 'example@example.com');
    assert.equal(me.user.role, 'operator');
    assert.equal(me.user.googleSub, undefined);
    assert.equal((await request('/session', session)).status, 200);
    assert.match(location(await request(path, headers)), /google=expired/);
    const logout = await request('/logout', session, {});
    assert.match(logout.headers.get('set-cookie'), /Expires=.*1970/);
  }
  assert.equal(await User.countDocuments(), 1);
  assert.equal((await User.findOne().select('+password')).password, undefined);
  assert.equal((await request('/login', {}, { email: 'example@example.com', password: 'bad' })).status, 401);
});

test('checks state, browser binding, denial and server-side expiry', async () => {
  const { path, headers } = await start();
  assert.match(location(await request(path)), /google=expired/);
  assert.match(location(await request(path.replace('state=', 'state=x'), headers)), /google=expired/);
  assert.equal(location(await request(path + '&error=access_denied', headers)), origin + '/register?google=denied');
  const stale = await start();
  await GoogleLogin.updateMany({}, { expiresAt: new Date(0) });
  assert.match(location(await request(stale.path, stale.headers)), /google=expired/);
});

for (const [claim, value] of Object.entries({
  iss: 'https://other.example', aud: 'other', azp: 'other', nonce: 'wrong',
  email_verified: false, exp: Math.floor(Date.now() / 1000) - 1,
})) {
  test('rejects invalid ' + claim, async () => {
    const { path, headers } = await start({ [claim]: value });
    const r = await request(path, headers);
    assert.equal(location(r), origin + '/register?google=' + (claim === 'email_verified' ? 'unverified' : 'failed'));
    assert.equal(r.headers.getSetCookie().length, 1);
  });
}

test('password registration, bearer API, browser cookie, CSRF and email collision', async () => {
  const data = { name: 'Local', email: 'local@example.com', password: randomBytes(12).toString('hex') };
  const signup = await request('/register', {}, data);
  assert.equal(signup.status, 201);
  const { token } = await signup.json();
  const bearer = { Authorization: 'Bearer ' + token };
  assert.equal((await request('/me', bearer)).status, 200);
  const browser = { 'X-AgentFlow-Session': 'cookie' };
  const migrated = await request('/session', { ...bearer, ...browser });
  assert.ok(cookie(migrated));
  const login = await request('/login', browser, data);
  assert.equal((await login.json()).token, undefined);
  assert.equal((await request('/me', { cookie: cookie(login) })).status, 200);
  assert.equal((await request('/logout', { cookie: cookie(login), origin: 'https://other.example' }, {})).status, 403);
  const { path, headers } = await start({ email: data.email, sub: 'different' });
  assert.match(location(await request(path, headers)), /google=conflict/);
  assert.equal((await User.findOne({ email: data.email })).googleSub, undefined);
  assert.equal((await request('/register', {}, data)).status, 400);
});

test('rejects a tampered signature and never returns a session', async () => {
  const { path, headers, code } = await start();
  codes.get(code).corrupt = true;
  const r = await request(path, headers);
  assert.match(location(r), /google=failed/);
  assert.equal(r.headers.getSetCookie().length, 1);
});

test('Google cookie authorizes integrations without URL tokens', async () => {
  const { path, headers } = await start();
  const session = { cookie: cookie(await request(path, headers)) };
  const result = await request('/../connections/oauth/slack', session, {});
  assert.equal(result.status, 200);
  assert.equal((await request('/../connections/oauth/slack', {}, {})).status, 401);
  assert.equal((await request('/../connections/disconnect/slack', session, {})).status, 200);
});

test('parallel Google registrations create just one operator', async () => {
  const claims = { sub: 'parallel', email: 'parallel@example.com' };
  const attempts = await Promise.all([start(claims), start(claims)]);
  const results = await Promise.all(attempts.map(({ path, headers }) => request(path, headers)));
  for (const result of results) assert.equal(location(result), origin + '/dashboard');
  assert.equal(await User.countDocuments({ googleSub: claims.sub }), 1);
});

test('rejects unconfigured or unsafe redirect destinations', async () => {
  try {
    for (const uri of ['', 'http://example.com/api/auth/google/callback', redirect + '?next=evil']) {
      config.googleRedirectUri = uri;
      assert.equal(location(await request('/google?page=https://other.example')), origin + '/login?google=unavailable');
    }
  } finally {
    config.googleRedirectUri = redirect;
  }
});
