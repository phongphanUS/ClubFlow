import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { randomBytes, randomUUID, scryptSync } from 'node:crypto';
import { once } from 'node:events';
import { copyFile, mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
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

async function fixture(t, seeded = false, roomCatalog = []) {
  const url = new URL(process.env.DATABASE_URL);
  const db = new Pool({ connectionString: url.href });
  const schema = 'campaign_' + randomUUID().replaceAll('-', '');
  await db.query('CREATE SCHEMA ' + schema);
  url.searchParams.set('options', '-c search_path=' + schema);
  const scoped = new Pool({ connectionString: url.href });
  const uploads = await mkdtemp(join(tmpdir(), 'clubflow-http-'));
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
      await rm(uploads, { recursive: true, force: true });
    }
  });
  const client = await scoped.connect();
  try {
    if (seeded) {
      await seed(client);
      await copyFile(new URL('../../mock/data/sample-cv.pdf', import.meta.url), join(uploads, 'seed-preview.pdf'));
    }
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
      for (const [id, name] of roomCatalog) {
        await client.query('INSERT INTO rooms (id, name) VALUES ($1,$2)', [id, name]);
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
      env: { ...process.env, DATABASE_URL: url.href, JWT_SECRET: secret, PORT: String(port), APP_TODAY: today, UPLOAD_DIR: uploads },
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
    if (body !== undefined && !(body instanceof FormData)) headers['content-type'] = 'application/json';
    const res = await fetch(base + route, { method, headers, body: body instanceof FormData ? body : JSON.stringify(body) });
    return { status: res.status, location: res.headers.get('location'), body: await res.json() };
  }

  await start();
  async function login(id) {
    const result = await request('/api/auth/login', { method: 'POST', body: { email: id, password: id } });
    assert.equal(result.status, 200);
    return result.body.token;
  }
  return { scoped, start, request, uploads, fetchRoute: (route, options) => fetch(base + route, options),
    executive: await login('1'), applicant: await login('2'), interviewer: await login('3') };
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

const applications = item + '/applications';
const pdf = Buffer.from('%PDF-1.4\nfictional test');
const limit = 5 * 1024 * 1024;

function submitForm({ bytes = pdf, filename = 'example.pdf', position = 'P-CONTENT' } = {}) {
  const form = new FormData();
  for (const [key,value] of Object.entries({
    studentName: 'Student B', studentId: 'DEMO-B', email: 'studentb@clubflow.test',
    phone: '0900000002', positionId: position, motivation: 'I want to help.', availabilitySlotIds: 'S01',
  })) form.set(key, value);
  form.set('cv', new Blob([bytes]), filename);
  return form;
}

async function studentB(request) {
  const login = await request('/api/auth/login', {method:'POST',body:{email:'studentb@clubflow.test',password:'studentb-demo'}});
  assert.equal(login.status, 200);
  return login.body.token;
}

test('R2 and S5 reject invalid submission fields and PDFs without storage changes', async t => {
  const { request, uploads, scoped, executive } = await fixture(t, true);
  const token = await studentB(request);
  const submit = (body, caller = token) => request(applications, {method:'POST',token:caller,body});
  assert.equal((await submit(submitForm(), executive)).status, 403);
  expectValidation(await request('/api/applications/%ZZ', { token }), { applicationId: 'Enter a valid resource ID.' });
  const invalid = submitForm();
  invalid.delete('studentName');
  invalid.set('positionId', 'missing');
  invalid.set('availabilitySlotIds', 'missing');
  invalid.set('motivation', 'word '.repeat(301));
  invalid.set('ownerId', 'U-A');
  expectValidation(await submit(invalid), {
    studentName:'Enter text.',positionId:'Choose a valid value.',availabilitySlotIds:'Select unique, available IDs.',
    motivation:'Enter a valid motivation.',ownerId:'Unexpected form field.',
  });
  for (const bytes of [Buffer.from('Not a PDF'), Buffer.concat([pdf, Buffer.alloc(limit + 1 - pdf.length)])]) {
    const response = await submit(submitForm({ bytes }));
    expectValidation(response, {cv:'Use a PDF of at most 5 MiB.'});
  }
  assert.deepEqual(await readdir(uploads), ['seed-preview.pdf']);
  assert.equal((await scoped.query('SELECT count(*)::int AS count FROM applications')).rows[0].count, 3);
});

test('R3 S4 S5 persist separate positions and isolate application detail and CVs', async t => {
  const { request, start, fetchRoute, uploads, applicant, executive, interviewer, scoped } = await fixture(t, true);
  const token = await studentB(request);
  const bytes = Buffer.concat([pdf, Buffer.alloc(limit - pdf.length)]);
  async function submit(body) { return request(applications, {method:'POST',token,body}); }
  assert.equal((await request(applications,{method:'POST',body:submitForm()})).status, 401);
  const created = await submit(submitForm({bytes,filename:'../../unsafe.exe'}));
  assert.equal(created.status,201);
  assert.equal(created.location,'/api/applications/A04');
  assert.deepEqual(created.body.application.cv,{fileName:'cv.pdf',sizeBytes:limit});
  const duplicate = await submit(submitForm());
  assert.equal(duplicate.status,409);
  assert.deepEqual(duplicate.body,{code:'duplicate_application',message:'You already applied for this position.',fieldErrors:{},details:{applicationId:'A04'}});
  assert.equal((await submit(submitForm({position:'P-COMMS'}))).body.details.applicationId,'A03');
  assert.equal((await readdir(uploads)).length,2);
  await start();
  const mine = await request(created.location,{token});
  assert.equal(mine.status,200);
  assert.deepEqual(mine.body,created.body);
  assert.equal((await request(created.location,{token:applicant})).status,404);
  assert.equal((await request('/api/applications/A01',{token})).status,404);
  assert.equal(Object.hasOwn((await request('/api/applications/A01',{token:applicant})).body.application,'internalNote'),false);
  assert.equal(typeof (await request('/api/applications/A01',{token:executive})).body.application.internalNote,'string');
  const list = await request(applications,{token});
  assert.equal(list.status,200);
  assert.deepEqual(list.body.items.map(row=>row.id),['A04','A03']);
  for (const [caller,status] of [[undefined,401],[token,403],[interviewer,404],[executive,200]]) {
    const cv = await fetchRoute(created.location+'/cv',{headers:caller?{authorization:'Bearer '+caller}:{}});
    assert.equal(cv.status,status);
    if(status===200){
      assert.equal(cv.headers.get('content-type'),'application/pdf');
      assert.equal(cv.headers.get('cache-control'),'no-store');
      assert.deepEqual(Buffer.from(await cv.arrayBuffer()),bytes);
    }
  }
  await scoped.query("UPDATE campaigns SET details = details || $2::jsonb WHERE id = $1",
    ['CF-2026', {locked:true, confirmedInterviews:{A04:{interviewerId:'I01',id:'V-A04',startsAt:'2026-11-10T09:00:00+07:00',endsAt:'2026-11-10T09:20:00+07:00',roomId:'R01',roomName:'Room 101'}}}]);
  const assigned = await fetchRoute(created.location+'/cv',{headers:{authorization:'Bearer '+interviewer}});
  assert.equal(assigned.status,200);
  assert.deepEqual(Buffer.from(await assigned.arrayBuffer()),bytes);
  assert.equal((await request(created.location,{token:interviewer})).status,403);
  await start('2026-11-05T23:59:00+07:00');
  const closed = await submit(submitForm());
  assert.equal(closed.status,409);
  assert.equal(closed.body.code,'applications_closed');
  assert.equal((await readdir(uploads)).length,2);
});

test('R4 screens one application at a time and persists private notes and decisions', async t => {
  const { request, executive, applicant, interviewer, start, fetchRoute } = await fixture(t, true);
  const otherApplicant = await studentB(request);
  const first = '/api/applications/A01';
  const second = '/api/applications/A02';
  const before = await request(first, { token: executive });
  const sibling = await request(second, { token: executive });
  const other = await request('/api/applications/A03', { token: executive });
  assert.equal(before.status, 200);
  assert.equal(sibling.body.application.summary.screeningStatus, 'shortlisted');
  const patch = (body, token = executive, route = first) =>
    request(route + '/screening', { method: 'PATCH', token, body });

  const shortlisted = await patch({ screeningStatus: 'shortlisted' });
  const expected = structuredClone(before.body);
  expected.application.summary.screeningStatus = 'shortlisted';
  assert.equal(shortlisted.status, 200);
  assert.deepEqual(shortlisted.body, expected);

  const [note, decision] = await Promise.all([
    patch({ internalNote: '  Private review for Content  ' }),
    patch({ screeningStatus: 'rejected' }),
  ]);
  assert.equal(note.status, 200);
  assert.equal(decision.status, 200);
  expected.application.internalNote = 'Private review for Content';
  expected.application.summary.screeningStatus = 'rejected';

  await start();
  assert.deepEqual((await request(first, { token: executive })).body, expected);
  assert.deepEqual((await request(second, { token: executive })).body, sibling.body);
  assert.deepEqual((await request('/api/applications/A03', { token: executive })).body, other.body);
  const ownerView = await request(first, { token: applicant });
  assert.equal(ownerView.status, 200);
  assert.deepEqual(ownerView.body, { application: Object.fromEntries(
    Object.entries(expected.application).filter(([key]) => !['internalNote', 'assessment', 'resultDraft'].includes(key)),
  ) });
  assert.equal((await request(first, { token: otherApplicant })).status, 404);
  assert.equal((await request(first, { token: interviewer })).status, 403);
  const list = await request(applications, { token: applicant });
  assert.equal(list.status, 200);
  assert.equal(JSON.stringify(list.body).includes('Private review'), false);
  const cv = await fetchRoute(first + '/cv', { headers: { authorization: 'Bearer ' + executive } });
  assert.equal(cv.status, 200);
  assert.deepEqual(Buffer.from(await cv.arrayBuffer()), await readFile(new URL('../../mock/data/sample-cv.pdf', import.meta.url)));

  const cleared = await patch({ internalNote: '' });
  expected.application.internalNote = '';
  assert.equal(cleared.status, 200);
  assert.deepEqual(cleared.body, expected);
});

test('R4 screening enforces authentication, validation and campaign lock', async t => {
  const { request, executive, applicant, interviewer, scoped } = await fixture(t, true);
  const first = '/api/applications/A01';
  const patch = (body, token, route = first) =>
    request(route + '/screening', { method: 'PATCH', token, body });
  const before = await request(first, { token: executive });
  const unauthorized = await patch({ screeningStatus: 'submitted' });
  assert.equal(unauthorized.status, 401);
  assert.deepEqual(unauthorized.body, { code: 'authentication_required', message: 'Sign in to continue.', fieldErrors: {}, details: {} });
  for (const token of [applicant, await studentB(request), interviewer]) {
    const forbidden = await patch({ screeningStatus: 'submitted' }, token);
    assert.equal(forbidden.status, 403);
    assert.deepEqual(forbidden.body, { code: 'forbidden', message: 'This role cannot perform this action.', fieldErrors: {}, details: {} });
  }
  expectValidation(await patch({}, executive), { body: 'Supply a decision or an internal note.' });
  expectValidation(await patch({ screeningStatus: 'submitted', internalNote: 'x'.repeat(2001), ownerId: 'U-B' }, executive), {
    screeningStatus: 'Choose a valid value.', internalNote: 'Enter a valid internalNote.', ownerId: 'Unexpected field.',
  });
  assert.equal((await patch({ internalNote: 'note' }, executive, '/api/applications/A999')).status, 404);
  await scoped.query("UPDATE campaigns SET details = jsonb_set(details, '{locked}', 'true') WHERE id = $1", ['CF-2026']);
  const locked = await patch({ internalNote: 'note' }, executive);
  assert.equal(locked.status, 409);
  assert.deepEqual(locked.body, { code: 'campaign_locked', message: 'The confirmed campaign is read-only.', fieldErrors: {}, details: {} });
  assert.deepEqual((await request(first, { token: executive })).body, before.body);
});

test('R3 concurrent submissions create one row and PostgreSQL rejects a duplicate directly', async t => {
  const { request, scoped, uploads } = await fixture(t, true);
  const token = await studentB(request);
  const results = await Promise.all(Array.from({ length: 3 }, () =>
    request(applications, { method: 'POST', token, body: submitForm() })));
  assert.deepEqual(results.map(result => result.status).sort(), [201, 409, 409]);
  const winner = results.find(result => result.status === 201).body.application.summary.id;
  for (const result of results.filter(entry => entry.status === 409)) {
    assert.deepEqual(result.body, {
      code: 'duplicate_application', message: 'You already applied for this position.',
      fieldErrors: {}, details: { applicationId: winner },
    });
  }
  await assert.rejects(scoped.query(
    'INSERT INTO applications (id, campaign_id, owner_id, position_id, status, details, cv_key) ' +
    'SELECT $1, campaign_id, owner_id, position_id, status, details, cv_key FROM applications WHERE id = $2',
    ['RACE-PROBE', winner],
  ), { code: '23505', constraint: 'applications_campaign_id_owner_id_position_id_key' });
  const { rows } = await scoped.query(
    'SELECT id FROM applications WHERE campaign_id = $1 AND owner_id = $2 AND position_id = $3',
    ['CF-2026', 'U-B', 'P-CONTENT'],
  );
  assert.deepEqual(rows, [{ id: winner }]);
  assert.equal((await readdir(uploads)).length, 2);
});

const schedule = item + '/schedule';
const settings = { date: '2026-11-10', startTime: '09:00', endTime: '09:40', durationMinutes: 20 };
const noSlot = { code: 'no_eligible_slot', message: 'No eligible slot fits the schedule window.' };

test('R5 generates deterministic shortlist rows and persists their revision', async t => {
  const { request, executive, applicant, interviewer, start } = await fixture(t, true);
  const generate = body => request(schedule + '/generate', { method: 'POST', token: executive, body });
  const initial = await request(schedule, { token: executive });
  assert.equal(initial.status, 200);
  assert.deepEqual(initial.body, {
    campaignId: 'CF-2026', state: 'not_generated', revision: 0, savedRevision: null, settings: null,
    rows: [], counts: { proposed: 0, unassigned: 0, conflict: 0, confirmed: 0 },
    blockers: [{ code: 'applications_open', applicationIds: [] }, { code: 'screening_incomplete', applicationIds: ['A01'] },
      { code: 'schedule_not_generated', applicationIds: [] }], confirmedAt: null,
  });
  assert.equal((await request(schedule)).status, 401);
  for (const token of [applicant, interviewer]) {
    assert.equal((await request(schedule + '/generate', { method: 'POST', token, body: settings })).status, 403);
  }
  expectValidation(await generate({ ...settings, durationMinutes: 25 }), { durationMinutes: 'Use the campaign slot duration.' });
  expectValidation(await generate({ ...settings, endTime: '09:19' }), { endTime: 'End after at least one full slot.' });
  expectValidation(await generate({ ...settings, date: '2026-11-31' }), { date: 'Enter a valid local date.' });
  assert.equal((await request('/api/applications/A01/screening', {
    method: 'PATCH', token: executive, body: { screeningStatus: 'shortlisted' },
  })).status, 200);
  const narrow = await generate({ ...settings, endTime: '09:20' });
  assert.equal(narrow.status, 200);
  assert.equal(narrow.body.state, 'draft');
  assert.equal(narrow.body.revision, 1);
  assert.equal(narrow.body.savedRevision, null);
  assert.equal(narrow.body.confirmedAt, null);
  assert.deepEqual(narrow.body.rows.map(row => [row.applicationId, row.status, row.reason]), [
    ['A01', 'proposed', null], ['A02', 'unassigned', noSlot],
  ]);
  assert.deepEqual(narrow.body.blockers, [
    { code: 'applications_open', applicationIds: [] }, { code: 'unassigned', applicationIds: ['A02'] },
  ]);
  const wide = await generate(settings);
  assert.equal(wide.status, 200);
  assert.equal(wide.body.revision, 2);
  assert.deepEqual(wide.body.counts, { proposed: 2, unassigned: 0, conflict: 0, confirmed: 0 });
  assert.deepEqual(wide.body.rows.map(row => [row.applicationId,row.assignment.slotId,row.assignment.interviewerId,row.assignment.roomId]), [
    ['A01','S01','I01','R01'], ['A02','S02','I02','R01'],
  ]);
  assert.deepEqual(wide.body.rows.map(row => row.conflicts), [[], []]);
  await start();
  assert.deepEqual((await request(schedule, { token: executive })).body, wide.body);
  assert.equal((await request('/api/applications/A02/screening', {
    method: 'PATCH', token: executive, body: { screeningStatus: 'rejected' },
  })).status, 200);
  const pending = await request(schedule, { token: executive });
  assert.equal(pending.body.revision, 3);
  assert.deepEqual(pending.body.rows.map(row => row.applicationId), ['A01']);
  assert.equal((await request('/api/applications/A02/screening', {
    method: 'PATCH', token: executive, body: { screeningStatus: 'shortlisted' },
  })).status, 200);
  const restored = await request(schedule, { token: executive });
  assert.equal(restored.body.revision, 4);
  assert.equal(restored.body.rows[1].assignment, null);
  assert.deepEqual(restored.body.rows[1].reason, noSlot);
});

test('R5 respects configured durations, qualifications, both availabilities and occupied rooms', async t => {
  const { request, executive, scoped } = await fixture(t, true);
  const generate = body => request(schedule + '/generate', { method: 'POST', token: executive, body });
  await scoped.query("UPDATE applications SET status = 'shortlisted'");
  await scoped.query("UPDATE applications SET details = jsonb_set(details, '{availabilitySlotIds}', $2::jsonb) WHERE id = $1",
    ['A02', JSON.stringify(['S01'])]);
  for (const durationMinutes of [15, 20, 30]) {
    const endTime = '09:' + durationMinutes;
    const setup = {
      durationMinutes, roomIds: ['R01'],
      slots: [{ id: 'S01', startsAt: '2026-11-10T09:00:00+07:00', endsAt: '2026-11-10T' + endTime + ':00+07:00' }],
      interviewers: [
        { interviewerId: 'I01', positionIds: ['P-CONTENT'], availableSlotIds: ['S01'] },
        { interviewerId: 'I02', positionIds: ['P-COMMS'], availableSlotIds: ['S01'] },
      ],
    };
    await scoped.query('UPDATE campaigns SET setup = $1', [setup]);
    const result = await generate({ ...settings, endTime, durationMinutes });
    assert.equal(result.status, 200);
    assert.equal(result.body.rows[0].assignment.endsAt, setup.slots[0].endsAt);
    assert.deepEqual(result.body.rows.slice(1).map(row => row.reason), [noSlot, noSlot]);
    setup.roomIds.push('R02');
    await scoped.query('UPDATE campaigns SET setup = $1', [setup]);
    const secondRoom = await generate({ ...settings, endTime, durationMinutes });
    assert.equal(secondRoom.status, 200);
    assert.equal(secondRoom.body.rows[1].assignment, null);
    assert.equal(secondRoom.body.rows[2].assignment?.roomId, 'R02');
    setup.interviewers[0].positionIds.push('P-COMMS');
    setup.interviewers[1].availableSlotIds = [];
    await scoped.query('UPDATE campaigns SET setup = $1', [setup]);
    const occupiedInterviewer = await generate({ ...settings, endTime, durationMinutes });
    assert.equal(occupiedInterviewer.status, 200);
    assert.equal(occupiedInterviewer.body.rows[2].assignment, null);
    setup.interviewers[0].availableSlotIds = [];
    await scoped.query('UPDATE campaigns SET setup = $1', [setup]);
    const unavailable = await generate({ ...settings, endTime, durationMinutes });
    assert.equal(unavailable.status, 200);
    assert.deepEqual(unavailable.body.rows.map(row => row.reason), [noSlot, noSlot, noSlot]);
    setup.interviewers[0].availableSlotIds = ['S01'];
    setup.interviewers[0].positionIds = ['P-COMMS'];
    setup.interviewers[1].availableSlotIds = ['S01'];
    await scoped.query('UPDATE campaigns SET setup = $1', [setup]);
    await scoped.query("UPDATE applications SET details = jsonb_set(details, '{availabilitySlotIds}', '[]') WHERE id = 'A03'");
    const qualifications = await generate({ ...settings, endTime, durationMinutes });
    assert.equal(qualifications.status, 200);
    assert.equal(qualifications.body.rows[0].assignment, null);
    assert.equal(qualifications.body.rows[1].assignment?.interviewerId, 'I01');
    assert.equal(qualifications.body.rows[2].assignment, null);
    await scoped.query("UPDATE applications SET details = jsonb_set(details, '{availabilitySlotIds}', '[\"S01\"]') WHERE id = 'A03'");
  }
  await scoped.query("UPDATE applications SET status = 'rejected'");
  const empty = await generate({ ...settings, durationMinutes: 30 });
  assert.equal(empty.status, 409);
  assert.equal(empty.body.code, 'no_shortlisted_applications');
});

const setupPath = item + '/interview-setup';
const slotsPath = item + '/application-slots';

function setupInput(view) {
  const { durationMinutes, slots, interviewers, roomIds } = view;
  return { durationMinutes, slots, interviewers, roomIds };
}

test('interview setup drives application and schedule generation entirely through HTTP', async t => {
  const { request, executive, applicant, interviewer, start } = await fixture(t, false, [
    ['R01', 'Room 101'], ['R02', 'Room 102'],
  ]);
  const put = body => request(setupPath, { method: 'PUT', token: executive, body });
  const created = await request(path, { method: 'POST', token: executive, body: draft });
  assert.equal(created.status, 201);
  const { id, status, locked, applicationState, publishedAt, closedAt, ...form } = created.body.campaign;
  const positionId = form.departments[0].positions[0].id;
  const initial = await request(setupPath, { token: executive });
  assert.equal(initial.status, 200);
  assert.deepEqual(initial.body, {
    campaignId: id, durationMinutes: 20, slots: [], interviewers: [], roomIds: [],
    positionOptions: [{ id: positionId, name: 'Writer' }],
    interviewerOptions: [{ id: '3', name: 'interviewer' }],
    roomOptions: [{ id: 'R01', name: 'Room 101' }, { id: 'R02', name: 'Room 102' }], locked: false,
  });
  assert.equal((await request(slotsPath, { token: applicant })).status, 404);
  assert.equal((await request(setupPath)).status, 401);
  assert.equal((await request(setupPath, { token: interviewer })).status, 403);
  assert.equal((await request(setupPath, { method: 'PUT', token: applicant, body: {} })).status, 403);
  assert.equal((await request(slotsPath, { token: executive })).status, 403);

  const replacement = {
    durationMinutes: 30, roomIds: ['R02'], interviewers: [],
    slots: [
      { startsAt: '2026-11-10T09:30:00+07:00', endsAt: '2026-11-10T10:00:00+07:00' },
      { startsAt: '2026-11-10T02:00:00Z', endsAt: '2026-11-10T02:30:00Z' },
    ],
  };
  expectValidation(await put({ ...replacement, roomIds: ['UNKNOWN'] }), {
    roomIds: 'Select unique, available IDs.',
  });
  expectValidation(await put({ ...replacement, interviewers: [
    { interviewerId: '3', positionIds: [positionId], availableSlotIds: ['S01'] },
  ] }), { 'interviewers.0.availableSlotIds': 'Select unique, available IDs.' });
  const slotsSaved = await put(replacement);
  assert.equal(slotsSaved.status, 200);
  const slots = slotsSaved.body.slots;
  assert.deepEqual(slots.map(slot => slot.startsAt), [
    '2026-11-10T09:00:00+07:00', '2026-11-10T09:30:00+07:00',
  ]);
  assert.equal(new Set(slots.map(slot => slot.id)).size, 2);
  const setup = { ...setupInput(slotsSaved.body), interviewers: [
    { interviewerId: '3', positionIds: [positionId], availableSlotIds: [slots[1].id] },
  ] };
  const configured = await put(setup);
  assert.equal(configured.status, 200);
  assert.deepEqual(setupInput(configured.body), setup);
  assert.equal((await request(item + '/publish', { method: 'POST', token: executive, body: form })).status, 200);
  const selectable = await request(slotsPath, { token: applicant });
  assert.equal(selectable.status, 200);
  assert.deepEqual(selectable.body, { campaignId: id, durationMinutes: 30, items: slots });
  const submission = submitForm({ position: positionId });
  submission.set('availabilitySlotIds', slots[0].id);
  submission.append('availabilitySlotIds', slots[1].id);
  const applied = await request(applications, { method: 'POST', token: applicant, body: submission });
  assert.equal(applied.status, 201);
  const decision = await request(applied.location + '/screening', {
    method: 'PATCH', token: executive, body: { screeningStatus: 'shortlisted' },
  });
  assert.equal(decision.status, 200);
  const firstDraft = await request(schedule + '/generate', {
    method: 'POST', token: executive, body: { date: '2026-11-10', startTime: '09:00', endTime: '10:00', durationMinutes: 30 },
  });
  assert.equal(firstDraft.status, 200);
  assert.equal(firstDraft.body.rows.length, 1);
  assert.deepEqual(firstDraft.body.rows[0].assignment, {
    slotId: slots[1].id, startsAt: slots[1].startsAt, endsAt: slots[1].endsAt,
    interviewerId: '3', interviewerName: 'interviewer', roomId: 'R02', roomName: 'Room 102', interviewId: null,
  });
  await start();
  assert.deepEqual((await request(setupPath, { token: executive })).body, configured.body);
  assert.deepEqual((await request(schedule, { token: executive })).body, firstDraft.body);
  assert.equal((await put(setup)).status, 200);
  assert.deepEqual((await request(schedule, { token: executive })).body, firstDraft.body);
  const removed = await put({ ...setup, slots: [slots[1]] });
  assert.equal(removed.status, 409);
  assert.deepEqual(removed.body, { code: 'slots_in_use', message: 'An application uses one or more changed slots.',
    fieldErrors: {}, details: { slotIds: [slots[0].id] } });
  assert.deepEqual((await request(schedule, { token: executive })).body, firstDraft.body);
  assert.equal((await put({ ...setup, roomIds: ['R01'] })).status, 200);
  const reset = await request(schedule, { token: executive });
  assert.equal(reset.body.state, 'not_generated');
  assert.equal(reset.body.revision, firstDraft.body.revision + 1);
  assert.equal(reset.body.savedRevision, null);
  assert.deepEqual(reset.body.rows, []);
  await request(item + '/close', { method: 'POST', token: executive });
  assert.deepEqual((await request(slotsPath, { token: applicant })).body, selectable.body);
});

test('interview setup refuses overlapping slots and writes to a locked campaign', async t => {
  const { request, executive, scoped } = await fixture(t, true);
  const before = await request(setupPath, { token: executive });
  assert.equal(before.status, 200);
  const setup = setupInput(before.body);
  const overlapping = { ...setup, slots: [...setup.slots, {
    startsAt: '2026-11-10T09:10:00+07:00', endsAt: '2026-11-10T09:30:00+07:00',
  }] };
  expectValidation(await request(setupPath, { method: 'PUT', token: executive, body: overlapping }), {
    'slots.2.startsAt': 'Club slots cannot overlap.', 'slots.1.startsAt': 'Club slots cannot overlap.',
  });
  assert.deepEqual((await request(setupPath, { token: executive })).body, before.body);
  await scoped.query("UPDATE campaigns SET details = jsonb_set(details, '{locked}', 'true') WHERE id = $1", ['CF-2026']);
  const locked = await request(setupPath, { method: 'PUT', token: executive, body: setup });
  assert.equal(locked.status, 409);
  assert.equal(locked.body.code, 'campaign_locked');
  assert.deepEqual((await request(setupPath, { token: executive })).body, { ...before.body, locked: true });
});

test('R6 recalculates applicant, interviewer and room conflicts across the revisioned draft', async t => {
  const { request, executive, applicant, fetchRoute, start } = await fixture(t, true);
  const patch = (id, revision, assignment, token = executive) => request(schedule + '/assignments/' + id, {
    method: 'PATCH', token, body: { revision, assignment },
  });
  const generate = () => request(schedule + '/generate', { method: 'POST', token: executive, body: settings });
  assert.equal((await patch('A02', 1, null)).body.code, 'schedule_not_generated');
  const view = await request(setupPath, { token: executive });
  const setup = setupInput(view.body);
  setup.interviewers[0].positionIds.push('P-COMMS');
  assert.equal((await request(setupPath, { method: 'PUT', token: executive, body: setup })).status, 200);
  for (const id of ['A01','A03']) {
    assert.equal((await request('/api/applications/' + id + '/screening', {
      method: 'PATCH', token: executive, body: { screeningStatus: 'shortlisted' },
    })).status, 200);
  }
  const draft = await generate();
  assert.equal(draft.status, 200);
  let revision = draft.body.revision;
  assert.equal((await patch('A02', revision, null, applicant)).status, 403);
  assert.equal((await patch('MISSING', revision, null)).status, 404);
  expectValidation(await patch('A02', revision, { slotId: 'missing', interviewerId: 'missing', roomId: 'missing' }), {
    'assignment.slotId': 'Use an available club slot within the draft window.',
    'assignment.interviewerId': 'Use an interviewer qualified and available for this position and slot.',
    'assignment.roomId': 'Use a configured room.',
  });
  const stale = await patch('A02', revision - 1, null);
  assert.equal(stale.status, 409);
  assert.equal(stale.body.code, 'stale_schedule');
  assert.deepEqual(stale.body.details, { currentRevision: revision });
  assert.deepEqual((await request(schedule, { token: executive })).body, draft.body);

  for (const [interviewerId, roomId, types] of [
    ['I02', 'R02', ['applicant']],
    ['I01', 'R02', ['applicant', 'interviewer']],
    ['I02', 'R01', ['applicant', 'room']],
  ]) {
    const edited = await patch('A02', revision, { slotId: 'S01', interviewerId, roomId });
    assert.equal(edited.status, 200);
    assert.equal(edited.body.revision, ++revision);
    assert.deepEqual(edited.body.rows[0].conflicts.filter(conflict => conflict.applicationId === 'A02')
      .map(conflict => conflict.type), types);
  }
  const collision = await patch('A02', revision, { slotId: 'S01', interviewerId: 'I01', roomId: 'R01' });
  assert.equal(collision.status, 200);
  assert.equal(collision.body.revision, ++revision);
  const [content, comms] = collision.body.rows;
  for (const [row, other] of [[content, 'A02'], [comms, 'A01']]) {
    assert.equal(row.status, 'conflict');
    assert.deepEqual(row.conflicts.filter(conflict => conflict.applicationId === other), [
      { type: 'applicant', applicationId: other },
      { type: 'interviewer', applicationId: other },
      { type: 'room', applicationId: other },
    ]);
  }
  const cleared = await patch('A02', revision, null);
  assert.equal(cleared.status, 200);
  assert.equal(cleared.body.revision, ++revision);
  assert.deepEqual(cleared.body.rows[0].conflicts, []);
  assert.equal(cleared.body.rows[1].status, 'unassigned');
  assert.deepEqual(cleared.body.rows[1].reason, { code: 'manually_unassigned', message: 'This application was manually unassigned.' });
  const saved = await request(schedule + '/draft', { method: 'PUT', token: executive, body: { revision } });
  assert.equal(saved.status, 200);
  assert.equal(saved.body.revision, revision);
  assert.equal(saved.body.savedRevision, revision);
  const csv = await fetchRoute(schedule + '.csv', { headers: { authorization: 'Bearer ' + executive } });
  assert.equal(csv.status, 200);
  assert.match(csv.headers.get('content-type'), /^text\/csv; charset=utf-8$/i);
  assert.match(await csv.text(), /A02,Student A,Communications,unassigned,,,,/);
  await start();
  assert.deepEqual((await request(schedule, { token: executive })).body, saved.body);
});

test('R7 blocks incomplete drafts then confirms atomically and locks invalidating writes', async t => {
  const { request, executive, applicant, interviewer, fetchRoute, start } = await fixture(t, true);
  const confirm = revision => request(schedule + '/confirm', { method: 'POST', token: executive, body: { revision } });
  const generate = body => request(schedule + '/generate', { method: 'POST', token: executive, body });
  const patch = (revision, assignment) => request(schedule + '/assignments/A02', {
    method: 'PATCH', token: executive, body: { revision, assignment },
  });
  assert.equal((await confirm(1)).body.code, 'schedule_not_generated');
  const open = await generate(settings);
  assert.equal(open.status, 200);
  const blockedOpen = await confirm(open.body.revision);
  assert.equal(blockedOpen.status, 409);
  assert.deepEqual(blockedOpen.body, {
    code: 'confirmation_blocked', message: 'Resolve the listed blockers before confirming.', fieldErrors: {},
    details: { blockers: [{ code: 'applications_open', applicationIds: [] },
      { code: 'screening_incomplete', applicationIds: ['A01'] }] },
  });
  assert.deepEqual((await request(schedule, { token: executive })).body, open.body);
  assert.equal((await request(item + '/close', { method: 'POST', token: executive })).status, 200);
  assert.equal((await request('/api/applications/A01/screening', {
    method: 'PATCH', token: executive, body: { screeningStatus: 'shortlisted' },
  })).status, 200);
  const narrow = await generate({ ...settings, endTime: '09:20' });
  assert.deepEqual((await confirm(narrow.body.revision)).body.details.blockers, [
    { code: 'unassigned', applicationIds: ['A02'] },
  ]);
  const wide = await generate(settings);
  const conflicted = await patch(wide.body.revision, { slotId: 'S01', interviewerId: 'I02', roomId: 'R02' });
  assert.equal(conflicted.status, 200);
  assert.deepEqual((await confirm(conflicted.body.revision)).body.details.blockers, [
    { code: 'conflict', applicationIds: ['A01','A02'] },
  ]);
  const resolved = await patch(conflicted.body.revision, { slotId: 'S02', interviewerId: 'I02', roomId: 'R01' });
  assert.equal(resolved.status, 200);
  const revision = resolved.body.revision;
  const confirmations = await Promise.all([confirm(revision), confirm(revision)]);
  assert.deepEqual(confirmations[1], confirmations[0]);
  const confirmed = confirmations[0];
  assert.equal(confirmed.status, 200);
  assert.equal(confirmed.body.state, 'confirmed');
  assert.equal(confirmed.body.revision, revision + 1);
  assert.equal(confirmed.body.confirmedAt, clock);
  assert.deepEqual(confirmed.body.blockers, []);
  assert.deepEqual(confirmed.body.rows.map(row => [row.status, row.assignment.interviewId]), [
    ['confirmed', 'V-A01'], ['confirmed', 'V-A02'],
  ]);
  await start();
  assert.deepEqual((await confirm(revision + 1)).body, confirmed.body);
  assert.equal((await confirm(revision - 1)).body.code, 'stale_schedule');
  assert.deepEqual((await request(schedule, { token: executive })).body, confirmed.body);
  const campaign = await request(item, { token: executive });
  assert.equal(campaign.body.campaign.locked, true);
  const setup = await request(setupPath, { token: executive });
  assert.equal(setup.body.locked, true);
  for (const [route, method, body] of [
    [item, 'PATCH', { name: 'Changed' }], [item + '/publish', 'POST', {}], [item + '/close', 'POST', undefined],
    [setupPath, 'PUT', setupInput(setup.body)], [schedule + '/generate', 'POST', settings],
    [schedule + '/draft', 'PUT', { revision: revision + 1 }],
    ['/api/applications/A01/screening', 'PATCH', { screeningStatus: 'rejected' }],
  ]) {
    const denied = await request(route, { method, token: executive, body });
    assert.equal(denied.status, 409);
    assert.equal(denied.body.code, 'campaign_locked');
  }
  assert.equal((await patch(revision + 1, null)).body.code, 'campaign_locked');
  assert.equal((await request(applications, { method: 'POST', token: applicant, body: submitForm() })).body.code, 'applications_closed');
  const detail = await request('/api/applications/A01', { token: applicant });
  assert.equal(detail.body.application.summary.interview.id, 'V-A01');
  const cv = route => fetchRoute(route, { headers: { authorization: 'Bearer ' + interviewer } });
  assert.equal((await cv('/api/applications/A01/cv')).status, 200);
  assert.equal((await cv('/api/applications/A02/cv')).status, 404);
  assert.deepEqual((await request(schedule, { token: executive })).body, confirmed.body);
  await start('2026-11-01T09:00:00+07:00');
  const student = await studentB(request);
  const refused = await request(applications, { method: 'POST', token: student, body: submitForm() });
  assert.equal(refused.status, 409);
  assert.equal(refused.body.code, 'applications_closed');
});

test('R8 assessments, independent results and owner notifications require confirmed assignments', async t => {
  const { request, executive, applicant, interviewer, start } = await fixture(t, true);
  const otherApplicant = await studentB(request);
  const comms = await request('/api/auth/login', { method:'POST', body:{email:'4',password:'4'} });
  assert.equal(comms.status,200);
  const secondInterviewer = comms.body.token;
  const interviews = '/api/me/interviews';
  const notifications = '/api/me/notifications';
  const assess = (id, token, body = {rating:4,feedback:'  Clear answers  '}) =>
    request('/api/interviews/' + id + '/assessment', {method:'POST',token,body});
  const outcome = (id, token, decision) =>
    request('/api/applications/' + id + '/result', {method:'PUT',token,body:{decision}});
  const publish = (id, token) => request('/api/applications/' + id + '/result/publish', {method:'POST',token});
  const empty = await request(interviews,{token:interviewer});
  assert.equal(empty.status,200);
  assert.deepEqual(empty.body,{items:[]});
  assert.equal((await request(interviews)).status,401);
  assert.equal((await request(interviews,{token:executive})).status,403);
  assert.equal((await assess('V-A01',interviewer)).status,404);
  assert.equal((await outcome('A01',executive,'pass')).body.code,'assessment_required');
  assert.equal((await publish('A01',executive)).body.code,'result_not_recorded');
  assert.equal((await request(notifications,{token:interviewer})).status,403);
  assert.equal((await request(notifications)).status,401);
  assert.equal((await request(item+'/close',{method:'POST',token:executive})).status,200);
  assert.equal((await request('/api/applications/A01/screening',{
    method:'PATCH',token:executive,body:{screeningStatus:'shortlisted'},
  })).status,200);
  const draft = await request(schedule+'/generate',{method:'POST',token:executive,body:settings});
  assert.equal(draft.status,200);
  assert.equal((await assess('V-A01',interviewer)).status,404);
  assert.equal((await request(schedule+'/confirm',{
    method:'POST',token:executive,body:{revision:draft.body.revision},
  })).status,200);
  const assigned = await request(interviews,{token:interviewer});
  assert.equal(assigned.status,200);
  assert.deepEqual(assigned.body.items, [{
    id:'V-A01',applicationId:'A01',applicantName:'Student A',positionName:'Content',
    startsAt:'2026-11-10T09:00:00+07:00',endsAt:'2026-11-10T09:20:00+07:00',
    roomId:'R01',roomName:'Room 101',cvPath:'/api/applications/A01/cv',assessment:null,
  }]);
  assert.deepEqual((await request(interviews,{token:secondInterviewer})).body.items.map(row=>row.id),['V-A02']);
  assert.equal((await assess('V-A01',secondInterviewer)).status,404);
  assert.equal((await assess('V-A01',applicant)).status,403);
  expectValidation(await assess('V-A01',interviewer,{rating:6,feedback:' '}),{
    rating:'Enter a whole number from 1 to 5.',feedback:'Enter a valid feedback.',
  });
  const assessed = await Promise.all([assess('V-A01',interviewer),assess('V-A01',interviewer)]);
  assert.deepEqual(assessed.map(response=>response.status).sort(),[201,409]);
  const assessment = assessed.find(response=>response.status===201).body.assessment;
  assert.deepEqual(assessment,{interviewId:'V-A01',interviewerId:'I01',rating:4,feedback:'Clear answers',submittedAt:clock});
  assert.equal(assessed.find(response=>response.status===409).body.code,'assessment_exists');
  assert.equal((await assess('V-A02',secondInterviewer)).status,201);
  assert.equal((await outcome('A01',applicant,'pass')).status,403);
  expectValidation(await outcome('A01',executive,'maybe'),{decision:'Choose a valid value.'});
  const firstDraft = await outcome('A01',executive,'pass');
  assert.equal(firstDraft.status,200);
  assert.deepEqual(firstDraft.body,{result:{applicationId:'A01',decision:'pass',publishedAt:null}});
  assert.equal((await outcome('A02',executive,'fail')).status,200);
  assert.equal((await outcome('A02',executive,'pass')).status,200);
  assert.equal((await outcome('A02',executive,'fail')).status,200);
  const view = (id, token) => request('/api/applications/'+id,{token});
  assert.equal((await view('A01',applicant)).body.application.summary.result,null);
  assert.equal((await view('A01',executive)).body.application.assessment.feedback,'Clear answers');
  assert.deepEqual((await view('A01',executive)).body.application.resultDraft,firstDraft.body.result);
  assert.deepEqual((await request(notifications,{token:applicant})).body,{items:[]});
  assert.equal((await publish('A01',secondInterviewer)).status,403);
  const published = await Promise.all([publish('A01',executive),publish('A01',executive)]);
  assert.deepEqual(published[0],published[1]);
  assert.equal(published[0].status,200);
  assert.equal(published[0].body.result.publishedAt,clock);
  assert.equal((await view('A02',applicant)).body.application.summary.result,null);
  assert.equal((await outcome('A01',executive,'fail')).body.code,'result_already_published');
  assert.equal((await publish('A02',executive)).status,200);
  await start();
  assert.deepEqual((await request(interviews,{token:interviewer})).body.items[0].assessment,assessment);
  assert.deepEqual((await view('A01',applicant)).body.application.summary.result,{decision:'pass',publishedAt:clock});
  assert.equal((await view('A02',applicant)).body.application.summary.result.decision,'fail');
  const list = await request(applications,{token:applicant});
  assert.deepEqual(list.body.items.map(row=>[row.id,row.result.decision]),[['A02','fail'],['A01','pass']]);
  for (const key of ['assessment','internalNote','resultDraft']) {
    assert.equal(Object.hasOwn((await view('A01',applicant)).body.application,key),false);
  }
  const notices = await request(notifications,{token:applicant});
  assert.equal(notices.status,200);
  assert.deepEqual(notices.body.items, [
    {id:'N-A01',applicationId:'A01',type:'result_published',message:'Your result for Content is available.',createdAt:clock},
    {id:'N-A02',applicationId:'A02',type:'result_published',message:'Your result for Communications is available.',createdAt:clock},
  ]);
  assert.deepEqual((await request(notifications,{token:otherApplicant})).body,{items:[]});
});

test('S1 treats quoted SQL inputs as data and allowlists list and CSV sorting', async t => {
  const { request, fetchRoute, executive } = await fixture(t, true);
  const list = query => request(applications + query, { token: executive });
  const before = await list('');
  assert.equal(before.status, 200);
  assert.equal(before.body.pagination.totalItems, 3);
  const login = await request('/api/auth/login', {
    method: 'POST', body: { email: "o'brien@clubflow.test", password: '1' },
  });
  assert.equal(login.status, 401);
  assert.deepEqual(login.body, {
    code: 'invalid_credentials', message: 'Email or password is incorrect.', fieldErrors: {}, details: {},
  });
  const password = await request('/api/auth/login', {
    method: 'POST', body: { email: '1', password: "O'Brien" },
  });
  assert.deepEqual(password, login);
  const literal = await list('?' + new URLSearchParams({ q: "O'Brien" }));
  assert.equal(literal.status, 200);
  assert.equal(literal.body.pagination.totalItems, 0);
  assert.deepEqual(literal.body.items, []);
  for (const [order, expected] of [['asc', ['A02', 'A03', 'A01']], ['desc', ['A01', 'A02', 'A03']]]) {
    const sorted = await list('?sort=positionName&order=' + order);
    assert.equal(sorted.status, 200);
    assert.deepEqual(sorted.body.items.map(row => row.id), expected);
  }
  for (const suffix of ['', '.csv']) {
    for (const [key, value] of [
      ['positionId', "O'Brien"], ['status', "O'Brien"], ['sort', 'lower(positionName)'],
      ['sort', 'internalNote'], ['order', 'desc nulls last'],
    ]) {
      const refused = await list(suffix + '?' + new URLSearchParams({ [key]: value }));
      expectValidation(refused, { [key]: 'Choose a valid value.' });
    }
  }
  const csv = await fetchRoute(applications + '.csv?sort=positionName&order=asc', {
    headers: { authorization: 'Bearer ' + executive },
  });
  assert.equal(csv.status, 200);
  assert.deepEqual((await csv.text()).trimEnd().split('\r\n').slice(1).map(line => line.split(',')[0]), ['A02', 'A03', 'A01']);
  assert.deepEqual(await list(''), before);
});

test('S3 serves same-origin API data and grants no cross-origin reads or Bearer preflight', async t => {
  const { fetchRoute, executive } = await fixture(t, true);
  const route = '/api/auth/me';
  const authorization = 'Bearer ' + executive;
  const sameOrigin = await fetchRoute(route, { headers: { authorization } });
  assert.equal(sameOrigin.status, 200);
  const identity = await sameOrigin.json();
  assert.equal(identity.user.role, 'executive');
  const origin = 'https://untrusted.example';
  const crossOrigin = await fetchRoute(route, { headers: { authorization, origin } });
  assert.equal(crossOrigin.status, 200);
  assert.deepEqual(await crossOrigin.json(), identity);
  const preflight = await fetchRoute(route, { method: 'OPTIONS', headers: {
    origin, 'access-control-request-method': 'GET', 'access-control-request-headers': 'authorization',
  } });
  const publicRead = await fetchRoute(path + '/current', { headers: { origin } });
  assert.equal(publicRead.status, 200);
  assert.equal((await publicRead.json()).campaign.id, 'CF-2026');
  for (const response of [publicRead, crossOrigin, preflight]) {
    assert.equal(response.headers.get('access-control-allow-origin'), null);
    assert.equal(response.headers.get('access-control-allow-credentials'), null);
  }
  assert.equal(preflight.headers.get('access-control-allow-headers'), null);
  await preflight.arrayBuffer();
});

test('S4 keeps screening notes private across draft, confirmation and assessment', async t => {
  const { request, executive, interviewer, applicant, fetchRoute } = await fixture(t, true);
  const login = await request('/api/auth/login', { method: 'POST', body: { email: '4', password: '4' } });
  assert.equal(login.status, 200);
  const second = login.body.token;
  const detail = '/api/applications/A01';
  const note = 'Seed screening note for A01.';
  const other = await studentB(request);
  const write = (route, body, method = 'POST') => request(route, { method, token: executive, body });
  const pdf = await readFile(new URL('../../mock/data/sample-cv.pdf', import.meta.url));
  assert.equal((await write(item + '/close')).status, 200);
  assert.equal((await write(detail + '/screening', { screeningStatus: 'shortlisted' }, 'PATCH')).status, 200);
  const draft = await write(schedule + '/generate', settings);
  assert.equal(draft.status, 200);
  const denied = await request(schedule + '/confirm', {
    method: 'POST', token: applicant, body: { revision: draft.body.revision },
  });
  assert.equal(denied.status, 403);
  assert.equal(denied.body.code, 'forbidden');
  assert.deepEqual((await request(schedule, { token: executive })).body, draft.body);
  for (const phase of ['draft', 'confirmed', 'assessed']) {
    if (phase === 'confirmed') assert.equal((await write(schedule + '/confirm', { revision: draft.body.revision })).status, 200);
    if (phase === 'assessed') {
      const assessment = await request('/api/interviews/V-A01/assessment', {
        method: 'POST', token: interviewer, body: { rating: 4, feedback: 'Review complete' },
      });
      assert.equal(assessment.status, 201);
    }
    const privileged = await request(detail, { token: executive });
    assert.equal(privileged.status, 200);
    assert.equal(privileged.body.application.internalNote, note);
    for (const [token, route, status] of [
      ...[applicant, interviewer, second].flatMap(token => [[token, path + '/current', 200], [token, '/api/auth/me', 200]]),
      [applicant, slotsPath, 200], [applicant, '/api/applications/A02', 200], [other, '/api/applications/A03', 200],
      [applicant, detail, 200], [other, detail, 404], [applicant, applications, 200], [other, applications, 200],
      [applicant, '/api/me/notifications', 200], [other, '/api/me/notifications', 200],
      [interviewer, detail, 403], [second, detail, 403], [interviewer, applications, 403], [second, applications, 403],
      [applicant, applications + '.csv', 403], [interviewer, applications + '.csv', 403],
      [interviewer, '/api/me/interviews', 200], [second, '/api/me/interviews', 200],
    ]) {
      const response = await request(route, { token });
      assert.equal(response.status, status, phase + ' ' + route);
      const json = JSON.stringify(response.body);
      assert.equal(json.includes('"internalNote"'), false);
      assert.equal(json.includes(note), false);
      if (route === applications && status === 200) {
        assert.deepEqual(response.body.items.map(row => row.id).sort(), token === applicant ? ['A01', 'A02'] : ['A03']);
      }
      if (route === '/api/me/interviews') {
        const expected = token === interviewer ? 'A01' : 'A02';
        assert.deepEqual(response.body.items.map(row => row.applicationId), phase === 'draft' ? [] : [expected]);
      }
    }
    for (const [token, id, status] of [
      [interviewer, 'A01', phase === 'draft' ? 404 : 200], [second, 'A02', phase === 'draft' ? 404 : 200],
      [second, 'A01', 404], [interviewer, 'A02', 404], [applicant, 'A01', 403],
    ]) {
      const response = await fetchRoute('/api/applications/' + id + '/cv', { headers: { authorization: 'Bearer ' + token } });
      assert.equal(response.status, status, phase + ' CV');
      const bytes = Buffer.from(await response.arrayBuffer());
      assert.equal(bytes.includes(note), false);
      if (status === 200) {
        assert.equal(response.headers.get('content-type'), 'application/pdf');
        assert.deepEqual(bytes, pdf);
      }
    }
  }
});
