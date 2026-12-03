import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import net from 'node:net';
import { setTimeout as delay } from 'node:timers/promises';
import jwt from 'jsonwebtoken';
import { Pool } from 'pg';
import { seed } from '../src/fixtures.js';

const accounts = JSON.parse(await readFile(new URL('../../mock/data/seed.json', import.meta.url))).accounts;
const secret = 'test-only-' + randomUUID();
const schema = 'auth_' + randomUUID().replaceAll('-', '');
const cwd = new URL('../', import.meta.url);
let db, child, origin;
before(async () => {
  const url = new URL(process.env.DATABASE_URL);
  db = new Pool({ connectionString: url.href });
  await db.query('CREATE SCHEMA ' + schema);
  const client = await db.connect();
  try {
    await client.query('SET search_path TO ' + schema);
    await seed(client);
  } finally { client.release(); }
  url.searchParams.set('options', '-c search_path=' + schema);
  const probe = net.createServer().listen(0, '127.0.0.1');
  await once(probe, 'listening');
  const port = probe.address().port;
  await new Promise(resolve => probe.close(resolve));
  origin = 'http://127.0.0.1:' + port;
  child = spawn(process.execPath, ['src/start.js'], { cwd, env: {
    ...process.env, PORT: String(port), DATABASE_URL: url.href, JWT_SECRET: secret,
  } });
  for (let i = 0; i < 100; i++) {
    try { await fetch(origin); return; } catch { await delay(50); }
  }
  throw new Error('Server did not start');
});
after(async () => {
  if (child && child.exitCode === null && child.signalCode === null) {
    const exited = once(child, 'exit');
    child.kill();
    await exited;
  }
  if (db) {
    try { await db.query('DROP SCHEMA IF EXISTS ' + schema + ' CASCADE'); }
    finally { await db.end(); }
  }
});
const login = body => fetch(origin + '/api/auth/login', {
  method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(body),
});
const me = authorization => fetch(origin + '/api/auth/me', { headers: authorization ? {authorization} : {} });
const errorBody = (code, message, fieldErrors = {}) => ({code, message, fieldErrors, details:{}});
for (const { id, name, email, role, password, demoLogin } of accounts) {
  const identity = {id,name,email,role};
  for (const [identifier, pass] of [[email,password], ...(demoLogin ? [[demoLogin.id,demoLogin.password]] : [])]) {
    test('login and me: ' + identifier, async () => {
      const response = await login({email:identifier,password:pass});
      assert.equal(response.status,200);
      const body = await response.json();
      assert.deepEqual(Object.keys(body).sort(), ['token','user']);
      assert.deepEqual(body.user,identity);
      const claims = jwt.verify(body.token,secret,{algorithms:['HS256']});
      assert.equal(claims.sub,id);
      assert.equal(claims.role,role);
      const now = Math.floor(Date.now()/1000);
      assert.ok(claims.exp > now && claims.exp <= now + 86400);
      const current = await me('Bearer ' + body.token);
      assert.equal(current.status,200);
      assert.deepEqual(await current.json(),{user:identity});
    });
  }
}
test('credential failures are indistinguishable', async () => {
  for (const email of [accounts[0].email,'unknown@clubflow.test']) {
    const response = await login({email,password:'incorrect'});
    assert.equal(response.status,401);
    assert.deepEqual(await response.json(),errorBody('invalid_credentials','Email or password is incorrect.'));
  }
});
test('caller-supplied role is refused', async () => {
  const response = await login({email:'2',password:'2',role:'executive'});
  assert.equal(response.status,400);
  assert.deepEqual(await response.json(),errorBody('validation_failed','Check the highlighted fields.',{role:'Unexpected field.'}));
});
const claims = {sub:'U-A',role:'applicant'};
const valid = jwt.sign(claims,secret,{expiresIn:'1h'});
const changed = valid.split('.');
changed[1] = Buffer.from(JSON.stringify({...jwt.decode(valid),role:'executive'})).toString('base64url');
for (const [label, authorization] of [
  ['missing',undefined], ['malformed','Basic invalid'],
  ['invalid signature','Bearer ' + jwt.sign(claims,randomUUID(),{expiresIn:'1h'})],
  ['modified payload','Bearer ' + changed.join('.')],
  ['expired','Bearer ' + jwt.sign(claims,secret,{expiresIn:-1})],
  ['unsigned','Bearer ' + jwt.sign(claims,null,{algorithm:'none',expiresIn:'1h'})],
  ['malformed Bearer','Bearer invalid'],
]) {
  test('me rejects ' + label, async () => {
    const response = await me(authorization);
    assert.equal(response.status,401);
    assert.deepEqual(await response.json(),errorBody('authentication_required','Sign in to continue.'));
  });
}
test('S2 startup requires JWT_SECRET', () => {
  const env = {...process.env};
  delete env.JWT_SECRET;
  const result = spawnSync(process.execPath,['src/start.js'],{cwd,env,timeout:3000,encoding:'utf8'});
  assert.equal(result.status,1);
  assert.match(result.stderr,/JWT_SECRET is required/);
});

test('role middleware permits executive and refuses applicant', async () => {
  const { allowRoles } = await import('../src/auth.js');
  const { default: express } = await import('express');
  const app = express();
  app.use((req, res, next) => {
    req.user = {role: req.path === '/executive' ? 'executive' : 'applicant'};
    next();
  });
  app.use(allowRoles('executive'), (req, res) => res.sendStatus(204));
  const listener = app.listen(0, '127.0.0.1');
  try {
    await once(listener, 'listening');
    const base = 'http://127.0.0.1:' + listener.address().port;
    assert.equal((await fetch(base + '/executive')).status, 204);
    const denied = await fetch(base + '/applicant');
    assert.equal(denied.status, 403);
    assert.deepEqual(await denied.json(), errorBody('forbidden','This role cannot perform this action.'));
  } finally { await new Promise(resolve => listener.close(resolve)); }
});

test('signed JWTs pass through authentication and the executive role guard', async (t) => {
  const { authenticate, allowRoles } = await import('../src/auth.js');
  const { default: express } = await import('express');
  const scopedUrl = new URL(process.env.DATABASE_URL);
  scopedUrl.searchParams.set('options', '-c search_path=' + schema);
  const pool = new Pool({ connectionString: scopedUrl.href });
  t.after(() => pool.end());

  const app = express();
  app.get('/executive', authenticate(pool, secret), allowRoles('executive'), (req, res) => {
    res.json({ user: req.user });
  });
  const listener = app.listen(0, '127.0.0.1');
  t.after(() => new Promise(resolve => listener.close(resolve)));
  await once(listener, 'listening');
  const base = 'http://127.0.0.1:' + listener.address().port + '/executive';

  async function issueSession(account) {
    const { id, name, email, role, password } = account;
    const response = await login({ email, password });
    assert.equal(response.status, 200);
    const { token, user } = await response.json();
    assert.deepEqual(user, { id, name, email, role });
    return { user, authorization: 'Bearer ' + token };
  }

  const request = authorization => fetch(base, { headers: { authorization } });
  const executive = await issueSession(accounts.find(account => account.role === 'executive'));
  const applicant = await issueSession(accounts.find(account => account.role === 'applicant'));
  const interviewer = await issueSession(accounts.find(account => account.role === 'interviewer'));

  const allowed = await request(executive.authorization);
  assert.equal(allowed.status, 200);
  assert.deepEqual(await allowed.json(), { user: executive.user });
  const denied = await request(applicant.authorization);
  assert.equal(denied.status, 403);
  assert.deepEqual(await denied.json(), errorBody('forbidden', 'This role cannot perform this action.'));

  const unauthorized = errorBody('authentication_required', 'Sign in to continue.');
  await t.test('changing an account role invalidates its previously issued JWT', async () => {
    const { id, role } = executive.user;
    const updated = await pool.query('UPDATE accounts SET role = $1 WHERE id = $2', ['applicant', id]);
    assert.equal(updated.rowCount, 1);
    try {
      for (const response of [await request(executive.authorization), await me(executive.authorization)]) {
        assert.equal(response.status, 401);
        assert.deepEqual(await response.json(), unauthorized);
      }
    } finally {
      await pool.query('UPDATE accounts SET role = $1 WHERE id = $2', [role, id]);
    }
  });

  await t.test('deleting an account invalidates its previously issued JWT', async () => {
    const beforeDelete = await me(interviewer.authorization);
    assert.equal(beforeDelete.status, 200);
    assert.deepEqual(await beforeDelete.json(), { user: interviewer.user });
    await pool.query('DELETE FROM credentials WHERE account_id = $1', [interviewer.user.id]);
    const deleted = await pool.query('DELETE FROM accounts WHERE id = $1', [interviewer.user.id]);
    assert.equal(deleted.rowCount, 1);
    for (const response of [await request(interviewer.authorization), await me(interviewer.authorization)]) {
      assert.equal(response.status, 401);
      assert.deepEqual(await response.json(), unauthorized);
    }
  });
});
