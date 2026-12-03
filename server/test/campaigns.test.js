import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { randomBytes, randomUUID, scryptSync } from 'node:crypto';
import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:net';
import { setTimeout as delay } from 'node:timers/promises';
import { test } from 'node:test';
import { Pool } from 'pg';
import { seed } from '../src/fixtures.js';

const path = '/api/campaigns';
const item = path + '/CF-2026';
const clock = '2026-11-02T09:00:00+07:00';
const draft = {
  name: ' Campaign ', clubName: 'Club', description: 'Description', instructions: 'Instructions',
  opensAt: '2026-11-02T02:00:00Z', closesAt: '2026-11-03T09:00:00+07:00',
  timeZone: 'Asia/Ho_Chi_Minh',
  departments: [{ name: 'Team', positions: [{ name: 'Writer', quota: 1, description: 'Write', requirements: 'Apply' }] }],
};

async function fixture(t, seeded = false) {
  const url = new URL(process.env.DATABASE_URL);
  const db = new Pool({ connectionString: url.href });
  const schema = 'campaign_' + randomUUID().replaceAll('-', '');
  await db.query('CREATE SCHEMA ' + schema);
  url.searchParams.set('options', '-c search_path=' + schema);
  const scoped = new Pool({ connectionString: url.href });
  let child, base;
  async function stop() {
    if (child && child.exitCode === null && child.signalCode === null) {
      const exited = once(child, 'exit');
      child.kill();
      await exited;
    }
  }
  t.after(async () => {
    try {
      await stop();
      await scoped.end();
      await db.query('DROP SCHEMA ' + schema + ' CASCADE');
    } finally {
      await db.end();
    }
  });
  const client = await scoped.connect();
  try {
    if (seeded) await seed(client);
    else {
      await client.query(await readFile(new URL('../src/schema.sql', import.meta.url), 'utf8'));
      const roles = ['executive', 'applicant', 'interviewer'];
      for (const [index, role] of roles.entries()) {
        const id = String(index + 1);
        const salt = randomBytes(16).toString('hex');
        const hash = scryptSync(id, salt, 64).toString('hex');
        await client.query('INSERT INTO accounts VALUES ($1,$2,$3,$4)', [id, role, role + '@clubflow.test', role]);
        await client.query('INSERT INTO credentials VALUES ($1,$2,$3)', [id, id, salt + ':' + hash]);
      }
    }
  } finally { client.release(); }

  const secret = 'test-only-' + randomUUID();
  async function start(today = clock) {
    await stop();
    const reservation = createServer().listen(0, '127.0.0.1');
    await once(reservation, 'listening');
    const { port } = reservation.address();
    await new Promise(resolve => reservation.close(resolve));
    base = 'http://127.0.0.1:' + port;
    child = spawn(process.execPath, ['src/start.js'], {
      cwd: new URL('../', import.meta.url),
      env: { ...process.env, DATABASE_URL: url.href, JWT_SECRET: secret, PORT: String(port), APP_TODAY: today },
    });
    let errors = '';
    child.stderr.on('data', chunk => { errors += chunk; });
    for (let attempt = 0; attempt < 100; attempt++) {
      try { await fetch(base); return; } catch { await delay(50); }
      if (child.exitCode !== null) break;
    }
    throw new Error('Campaign test server failed to start: ' + errors);
  }

  async function request(route, { method = 'GET', token, body } = {}) {
    const headers = {};
    if (token) headers.authorization = 'Bearer ' + token;
    if (body !== undefined) headers['content-type'] = 'application/json';
    const res = await fetch(base + route, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
    return { status: res.status, location: res.headers.get('location'), body: await res.json() };
  }

  await start();
  async function login(id) {
    const result = await request('/api/auth/login', { method: 'POST', body: { email: id, password: id } });
    assert.equal(result.status, 200);
    return result.body.token;
  }
  return { scoped, start, request, executive: await login('1'), applicant: await login('2'), interviewer: await login('3') };
}

function expectValidation(response, fieldErrors) {
  assert.equal(response.status, 400);
  assert.deepEqual(response.body, {
    code: 'validation_failed', message: 'Check the highlighted fields.', fieldErrors, details: {},
  });
}

test('R1 incomplete and invalid publication leave the persisted campaign in draft', async t => {
  const { request, executive, start } = await fixture(t);
  assert.deepEqual((await request(path + '/current')).body, { campaign: null });
  assert.deepEqual((await request(path, { token: executive })).body, { items: [] });
  const created = await request(path, { method: 'POST', token: executive, body: { name: ' Draft ' } });
  assert.equal(created.status, 201);
  assert.equal(created.location, item);
  assert.deepEqual(created.body.campaign, {
    id: 'CF-2026', name: 'Draft', clubName: '', description: '', instructions: '', opensAt: null, closesAt: null,
    timeZone: 'Asia/Ho_Chi_Minh', departments: [], publishedAt: null, closedAt: null,
    applicationState: 'not_open', status: 'draft', locked: false,
  });
  expectValidation(await request(item + '/publish', { method: 'POST', token: executive, body: {} }), {
    name: 'Enter a valid name.', clubName: 'Enter a valid clubName.', description: 'Enter a valid description.',
    instructions: 'Enter a valid instructions.', opensAt: 'Enter a date and time with an explicit offset.',
    closesAt: 'Enter a date and time with an explicit offset.', departments: 'Select between 1 and 20 items.',
  });
  const invalid = structuredClone(draft);
  invalid.closesAt = clock;
  invalid.departments[0].positions[0].quota = null;
  expectValidation(await request(item + '/publish', { method: 'POST', token: executive, body: invalid }), {
    closesAt: 'Closing must be after opening.', 'departments.0.positions.0.quota': 'Enter a whole number from 1 to 100.',
  });
  await start();
  assert.deepEqual((await request(item, { token: executive })).body, created.body);
  assert.deepEqual((await request(path + '/current')).body, { campaign: null });
});

test('campaign lifecycle persists edits, stable IDs, publication and early closure', async t => {
  const { request, executive, start } = await fixture(t);
  assert.equal((await request(path, { method: 'POST', token: executive, body: {} })).status, 201);
  assert.equal((await request(item + '/close', { method: 'POST', token: executive })).body.code, 'campaign_not_open');
  const saved = await request(item, { method: 'PATCH', token: executive, body: draft });
  assert.equal(saved.status, 200);
  assert.equal(saved.body.campaign.name, 'Campaign');
  const { id, status, locked, applicationState, publishedAt, closedAt, ...form } = saved.body.campaign;
  assert.equal(form.departments[0].id, 'D01');
  assert.equal(form.departments[0].positions[0].id, 'P01');
  assert.equal(form.opensAt, clock);
  const published = await request(item + '/publish', { method: 'POST', token: executive, body: form });
  assert.equal(published.status, 200);
  assert.equal(published.body.campaign.publishedAt, clock);
  assert.equal(published.body.campaign.applicationState, 'open');
  assert.deepEqual((await request(item + '/publish', { method: 'POST', token: executive, body: form })).body, published.body);
  assert.equal((await request(item + '/publish', { method: 'POST', token: executive, body: { ...form, name: 'New name' } })).body.code, 'campaign_already_published');
  await start('2026-11-02T08:59:59+07:00');
  assert.equal((await request(path + '/current')).body.campaign.applicationState, 'not_open');
  await start(form.closesAt);
  assert.equal((await request(path + '/current')).body.campaign.applicationState, 'closed');
  await start();
  const closed = await request(item + '/close', { method: 'POST', token: executive });
  assert.equal(closed.status, 200);
  assert.equal(closed.body.campaign.closedAt, clock);
  assert.equal(closed.body.campaign.applicationState, 'closed');
  await start();
  const edited = await request(item, { method: 'PATCH', token: executive, body: { closesAt: '2026-11-04T09:00:00+07:00' } });
  assert.equal(edited.status, 200);
  assert.equal(edited.body.campaign.closedAt, clock);
  assert.equal(edited.body.campaign.applicationState, 'closed');
  assert.deepEqual((await request(item + '/close', { method: 'POST', token: executive })).body, edited.body);
  const { status: finalStatus, locked: finalLock, ...publicCampaign } = edited.body.campaign;
  assert.deepEqual((await request(path + '/current')).body, { campaign: publicCampaign });
});

test('campaign role, path, query and field validation return contract errors', async t => {
  const { request, executive, applicant, interviewer } = await fixture(t, true);
  for (const [method, route] of [
    ['GET', path], ['POST', path], ['GET', item], ['PATCH', item], ['POST', item + '/publish'], ['POST', item + '/close'],
  ]) {
    const unauthorized = await request(route, { method });
    assert.equal(unauthorized.status, 401);
    assert.deepEqual(unauthorized.body, { code: 'authentication_required', message: 'Sign in to continue.', fieldErrors: {}, details: {} });
    for (const token of [applicant, interviewer]) {
      const forbidden = await request(route, { method, token });
      assert.equal(forbidden.status, 403);
      assert.deepEqual(forbidden.body, { code: 'forbidden', message: 'This role cannot perform this action.', fieldErrors: {}, details: {} });
    }
  }
  const current = await request(path + '/current');
  assert.equal(current.status, 200);
  assert.equal(current.body.campaign.id, 'CF-2026');
  assert.equal((await request(path + '/MISSING', { token: executive })).status, 404);
  expectValidation(await request(path + '/bad%20id', { token: executive }), { campaignId: 'Enter a valid resource ID.' });
  expectValidation(await request(path + '?limit=1', { token: executive }), { limit: 'Unexpected query parameter.' });
  expectValidation(await request(item, { method: 'PATCH', token: executive, body: {} }), { body: 'Supply at least one campaign field.' });
  expectValidation(await request(item, { method: 'PATCH', token: executive, body: {
    name: 'x'.repeat(121), timeZone: 'UTC', opensAt: '2026-02-30T02:00:00Z',
    departments: [{ name: 'Team', positions: [{ name: 'Writer', quota: '1', description: 'Write', requirements: 'Apply' }] }],
  } }), { name: 'Enter a valid name.', timeZone: 'Choose a valid value.', opensAt: 'Enter a date and time with an explicit offset.',
    'departments.0.positions.0.quota': 'Enter a whole number from 1 to 100.' });
});

test('concurrent creates persist only one draft', async t => {
  const { request, executive } = await fixture(t);
  const responses = await Promise.all(['First', 'Second'].map(name =>
    request(path, { method: 'POST', token: executive, body: { name } })));
  assert.deepEqual(responses.map(response => response.status).sort(), [201, 409]);
  const winner = responses.find(response => response.status === 201).body.campaign;
  assert.deepEqual((await request(path, { token: executive })).body, { items: [winner] });
});

test('default seed exposes published validation but has no path back to a draft', async t => {
  const { request, executive, scoped } = await fixture(t, true);
  const before = await request(item, { token: executive });
  assert.equal(before.status, 200);
  assert.equal(before.body.campaign.status, 'published');
  const duplicate = await request(path, { method: 'POST', token: executive, body: {} });
  assert.equal(duplicate.status, 409);
  assert.equal(duplicate.body.code, 'campaign_exists');
  const conflict = await request(item, { method: 'PATCH', token: executive, body: { departments: draft.departments } });
  assert.equal(conflict.status, 409);
  assert.deepEqual(conflict.body.details.resourceIds, ['D01', 'P-COMMS', 'P-CONTENT']);
  const { id, status, locked, applicationState, publishedAt, closedAt, ...form } = before.body.campaign;
  expectValidation(await request(item + '/publish', { method: 'POST', token: executive, body: { ...form, closesAt: form.opensAt } }), {
    closesAt: 'Closing must be after opening.',
  });
  assert.deepEqual((await request(item, { token: executive })).body, before.body);
  await scoped.query("UPDATE campaigns SET details = jsonb_set(details, '{locked}', 'true') WHERE id = $1", [id]);
  assert.equal((await request(item, { token: executive })).body.campaign.locked, true);
  for (const [method, route, body] of [['PATCH', item, { name: 'New' }], ['POST', item + '/publish', form], ['POST', item + '/close']]) {
    const lockedWrite = await request(route, { method, token: executive, body });
    assert.equal(lockedWrite.status, 409);
    assert.equal(lockedWrite.body.code, 'campaign_locked');
  }
});
