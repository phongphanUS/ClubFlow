import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { readFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const seed = JSON.parse(readFileSync(new URL('./data/seed.json', import.meta.url), 'utf8'));
const cv = readFileSync(new URL('./data/sample-cv.pdf', import.meta.url));
const campaign = '/api/campaigns/CF-2026';
const schedule = campaign + '/schedule';

async function startMock(t, mode = 'normal', scenario = 'standard') {
  const child = spawn(process.execPath, [fileURLToPath(new URL('./server.mjs', import.meta.url))], {
    env: { ...process.env, PORT: '0', MOCK_MODE: mode, MOCK_SCENARIO: scenario },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  const exit = once(child, 'exit');
  const lines = createInterface({ input: child.stdout });
  const logs = [];
  let stderr = '';
  child.stderr.setEncoding('utf8').on('data', (text) => { stderr += text; });
  lines.on('line', (line) => logs.push(line));
  t.after(async () => {
    if (child.exitCode === null && child.signalCode === null) child.kill();
    await exit;
    lines.close();
  });
  const origin = await Promise.race([
    once(lines, 'line', { signal: AbortSignal.timeout(8000) }).then(([line]) => {
      const origin = line.match(/http:\/\/127\.0\.0\.1:\d+/)?.[0];
      assert(origin, line);
      return origin;
    }),
    exit.then(([code]) => { throw Error('Mock exited ' + code + ': ' + stderr); }),
  ]);
  async function request(path, { method = 'GET', token, body, status = 200 } = {}) {
    const headers = token ? { Authorization: 'Bearer ' + token } : {};
    if (body !== undefined && !(body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
      body = JSON.stringify(body);
    }
    const start = performance.now();
    const response = await fetch(origin + path, { method, headers, body });
    const elapsed = performance.now() - start;
    const type = response.headers.get('Content-Type');
    const data = type?.startsWith('application/json') ? await response.json() : Buffer.from(await response.arrayBuffer());
    assert.equal(response.status, status, method + ' ' + path + ': ' + JSON.stringify(Buffer.isBuffer(data) ? type : data));
    return { data, elapsed, headers: response.headers };
  }
  const login = async (email, password) => (await request('/api/auth/login', { method: 'POST', body: { email, password } })).data;
  return { request, login, logs };
}

test('normal fixture, stable roles, PDF/CSV downloads and one-line logs', async (t) => {
  const { request, login, logs } = await startMock(t);
  const published = await request('/api/campaigns/current');
  assert.equal(published.data.campaign.applicationState, 'open');
  assert.ok(published.elapsed >= 100, 'normal mode returned too early');
  t.diagnostic('Normal public response: ' + Math.round(published.elapsed) + ' ms');
  for (const expected of seed.accounts) {
    const account = await login(expected.email, expected.password);
    assert.equal(account.user.role, expected.role);
    assert.equal(account.user.id, expected.id);
    assert.equal(Object.hasOwn(account.user, 'password'), false);
  }
  const { token } = await login('exec@clubflow.test', 'exec-demo');
  const list = await request(campaign + '/applications?sort=submittedAt&order=asc', { token });
  assert.deepEqual(list.data.items.map(({ id }) => id), ['A01', 'A02']);
  assert.deepEqual(list.data.statistics, { total: 2, submitted: 1, shortlisted: 1, rejected: 0 });
  assert.equal((await request('/api/applications/A01', { token })).data.application.internalNote, 'Seed screening note for A01.');
  const pdf = await request('/api/applications/A01/cv', { token });
  assert.equal(pdf.headers.get('Content-Type'), 'application/pdf');
  assert.equal(pdf.headers.get('Content-Disposition'), 'inline; filename="student-a.pdf"');
  assert.equal(pdf.headers.get('Cache-Control'), 'no-store');
  assert.deepEqual(pdf.data, cv);
  const xref = Number(pdf.data.toString('ascii').match(/startxref\n(\d+)\n%%EOF/)?.[1]);
  assert.equal(pdf.data.subarray(xref, xref + 4).toString(), 'xref');
  const csv = await request(campaign + '/applications.csv?status=shortlisted', { token });
  assert.equal(csv.headers.get('Content-Type'), 'text/csv; charset=utf-8');
  assert.equal(csv.headers.get('Content-Disposition'), 'attachment; filename="CF-2026-applications.csv"');
  assert.deepEqual(csv.data.toString().trimEnd().split('\r\n'), [
    'id,applicantName,positionName,submittedAt,screeningStatus',
    'A02,Student A,Communications,2026-10-25T09:00:00+07:00,shortlisted',
  ]);
  assert.equal(logs.filter((line) => line === 'GET /api/campaigns/CF-2026/applications 200').length, 1);
  assert.equal(logs.some((line) => line.includes(token) || line.includes('?status')), false);
});

test('numbered demo logins preserve identity and reject a mismatched password', async (t) => {
  const { request, login } = await startMock(t);
  for (const [id, email, password] of [
    ['1', 'exec@clubflow.test', 'exec-demo'],
    ['2', 'studenta@clubflow.test', 'studenta-demo'],
    ['3', 'content@clubflow.test', 'content-demo'],
    ['4', 'comms@clubflow.test', 'comms-demo'],
  ]) {
    const numbered = await login(id, id);
    assert.deepEqual(numbered, await login(email, password));
    const { data } = await request('/api/auth/me', { token: numbered.token });
    assert.deepEqual(data.user, numbered.user);
  }
  const refused = await request('/api/auth/login', {
    method: 'POST', status: 401, body: { email: '1', password: '2' },
  });
  assert.equal(refused.data.code, 'invalid_credentials');
});

test('restart preserves tokens, slow delays, error retains login, empty clears lists/counts', async (t) => {
  let execToken;
  await t.test('obtain token in normal mode and modify the seed copy', async (t) => {
    const { request, login } = await startMock(t);
    execToken = (await login('exec@clubflow.test', 'exec-demo')).token;
    await request('/api/applications/A01/screening', { method: 'PATCH', token: execToken, body: { screeningStatus: 'shortlisted' } });
  });
  await t.test('slow restart resets records without invalidating the token', async (t) => {
    const { request } = await startMock(t, 'slow');
    const result = await request('/api/applications/A01', { token: execToken });
    assert.equal(result.data.application.summary.screeningStatus, 'submitted');
    assert.ok(result.elapsed >= 1850, 'slow mode returned too early');
    t.diagnostic('Slow detail response: ' + Math.round(result.elapsed) + ' ms');
  });
  await t.test('error responds with the shared 500 shape and sign-in still works', async (t) => {
    const { request, login } = await startMock(t, 'error');
    const failure = await request(campaign + '/applications', { token: execToken, status: 500 });
    assert.deepEqual(failure.data, { code: 'internal_error', message: 'Something went wrong. Try again.', fieldErrors: {}, details: {} });
    assert.equal((await login('exec@clubflow.test', 'exec-demo')).token, execToken);
  });
  await t.test('empty clears nested lists, aggregate counts and CSV rows', async (t) => {
    const { request } = await startMock(t, 'empty');
    const { data: publicData } = await request('/api/campaigns/current');
    assert.equal(publicData.campaign.id, 'CF-2026');
    assert.deepEqual(publicData.campaign.departments, []);
    const { data: setup } = await request(campaign + '/interview-setup', { token: execToken });
    for (const key of ['slots', 'interviewers', 'roomIds', 'positionOptions', 'interviewerOptions', 'roomOptions']) {
      assert.deepEqual(setup[key], []);
    }
    const { data: list } = await request(campaign + '/applications', { token: execToken });
    assert.deepEqual(list, { items: [], pagination: { page: 1, pageSize: 20, totalItems: 0 },
      statistics: { total: 0, submitted: 0, shortlisted: 0, rejected: 0 } });
    const { data: scheduleView } = await request(schedule, { token: execToken });
    assert.deepEqual(scheduleView.rows, []);
    assert.deepEqual(scheduleView.blockers, []);
    const { data: file } = await request(campaign + '/applications.csv', { token: execToken });
    assert.equal(file.toString().trimEnd(), 'id,applicantName,positionName,submittedAt,screeningStatus');
  });
});

function formFor(student, positionId, slots, { filename = 'sample.pdf', mime = 'application/pdf', motivation = 'I want to help the club.' } = {}) {
  const body = new FormData();
  for (const [key, value] of Object.entries({
    studentName: student.name, studentId: student.studentId, email: student.email, phone: student.phone, positionId, motivation,
  })) body.set(key, value);
  for (const slotId of slots) body.append('availabilitySlotIds', slotId);
  body.set('cv', new Blob([cv], { type: mime }), filename);
  return body;
}

test('live-demo campaign starts empty and runs through real scheduling safeguards', async (t) => {
  const { request, login } = await startMock(t, 'normal', 'live-demo');
  const tf = async (email, pass) => (await login(email, pass)).token;
  const [exec, studentA, studentB, interviewer] = await Promise.all([
    tf('exec@clubflow.test', 'exec-demo'),
    tf('studenta@clubflow.test', 'studenta-demo'),
    tf('studentb@clubflow.test', 'studentb-demo'),
    tf('content@clubflow.test', 'content-demo'),
  ]);
  const executive = (path, options = {}) => request(path, { token: exec, ...options });
  assert.deepEqual((await request('/api/campaigns/current')).data, { campaign: null });
  const draft = await executive('/api/campaigns', { method: 'POST', body: {}, status: 201 });
  assert.equal(draft.headers.get('Location'), campaign);
  assert.equal(draft.data.campaign.status, 'draft');
  const { id, publishedAt, closedAt, status, ...seedInput } = seed.campaign;
  const write = {
    ...seedInput,
    departments: seedInput.departments.map(({ id, positions, ...department }) => ({
      ...department, positions: positions.map(({ id, ...position }) => position),
    })),
  };
  const invalid = await executive(campaign + '/publish', {
    method: 'POST', body: { ...write, closesAt: write.opensAt }, status: 400,
  });
  assert.equal(invalid.data.fieldErrors.closesAt, 'Closing must be after opening.');
  assert.equal((await executive(campaign)).data.campaign.status, 'draft');
  const published = await executive(campaign + '/publish', { method: 'POST', body: write });
  const positions = published.data.campaign.departments[0].positions.map(({ id }) => id);
  const initialSetup = {
    durationMinutes: seed.setup.durationMinutes,
    slots: seed.setup.slots.map(({ id, ...slot }) => slot),
    interviewers: [],
    roomIds: seed.setup.roomIds,
  };
  const configured = await executive(campaign + '/interview-setup', { method: 'PUT', body: initialSetup });
  const slots = configured.data.slots.map(({ id }) => id);
  await executive(campaign + '/interview-setup', {
    method: 'PUT',
    body: { ...initialSetup, slots: configured.data.slots, interviewers: [
      { interviewerId: 'I01', positionIds: positions, availableSlotIds: slots },
      { interviewerId: 'I02', positionIds: positions, availableSlotIds: slots },
    ] },
  });
  const alice = seed.applications[0].student;
  const bob = { name: 'Student B', studentId: 'DEMO-B', email: 'studentb@clubflow.test', phone: '0900000002' };
  const apply = (token, student, position, options = {}, status = 201) => request(campaign + '/applications', {
    method: 'POST', token, body: formFor(student, position, slots, options), status,
  });
  const refused = await apply(studentA, alice, positions[0], {
    filename: 'sample.txt', mime: 'text/plain', motivation: 'word '.repeat(301),
  }, 400);
  assert.deepEqual(Object.keys(refused.data.fieldErrors).sort(), ['cv', 'motivation']);
  assert.equal((await apply(studentA, alice, positions[0])).data.application.summary.id, 'A01');
  assert.equal((await apply(studentA, alice, positions[0], {}, 409)).data.details.applicationId, 'A01');
  assert.equal((await apply(studentA, alice, positions[1])).data.application.summary.id, 'A02');
  assert.equal((await apply(studentB, bob, positions[0])).data.application.summary.id, 'A03');
  await request('/api/applications/A01', { token: studentB, status: 404 });
  const screen = (id) => executive('/api/applications/' + id + '/screening', { method: 'PATCH', body: { screeningStatus: 'shortlisted' } });
  await screen('A01');
  assert.equal((await request('/api/applications/A02', { token: studentA })).data.application.summary.screeningStatus, 'submitted');
  await screen('A02');
  await screen('A03');
  await executive(campaign + '/close', { method: 'POST' });

  const settings = { date: '2026-11-10', startTime: '09:00', endTime: '09:40', durationMinutes: 20 };
  let current = (await executive(schedule + '/generate', { method: 'POST', body: settings })).data;
  const edit = async (id, slotId, interviewerId, roomId) => {
    current = (await executive(schedule + '/assignments/' + id, {
      method: 'PATCH', body: { revision: current.revision, assignment: { slotId, interviewerId, roomId } },
    })).data;
    return current.rows.find((row) => row.applicationId === id);
  };
  const channelTypes = (row) => row.conflicts.map(({ type }) => type);
  assert.deepEqual(channelTypes(await edit('A02', slots[0], 'I02', 'R02')).filter(t => t === 'applicant'), ['applicant']);
  await edit('A02', slots[1], 'I01', 'R01');
  assert.deepEqual(channelTypes(await edit('A03', slots[0], 'I01', 'R02')), ['interviewer']);
  assert.deepEqual(channelTypes(await edit('A03', slots[0], 'I02', 'R01')), ['room']);
  const blocked = await executive(schedule + '/confirm', { method: 'POST', body: { revision: current.revision }, status: 409 });
  assert.deepEqual(blocked.data.details.blockers, [{ code: 'conflict', applicationIds: ['A01', 'A03'] }]);
  await edit('A03', slots[0], 'I02', 'R02');
  const approved = await executive(schedule + '/confirm', { method: 'POST', body: { revision: current.revision } });
  assert.equal(approved.data.counts.confirmed, 3);
  assert.equal((await executive(campaign + '/close', { method: 'POST', status: 409 })).data.code, 'campaign_locked');
  const exportFile = await executive(campaign + '/schedule.csv');
  assert.equal(exportFile.headers.get('Content-Disposition'), 'attachment; filename="CF-2026-schedule.csv"');
  assert.deepEqual(exportFile.data.toString().trimEnd().split('\r\n').slice(1).map((row) => row.split(',')[0]), ['A01', 'A02', 'A03']);
  const assigned = (await request('/api/me/interviews', { token: interviewer })).data.items;
  assert.deepEqual(assigned.map(({ applicationId }) => applicationId), ['A01', 'A02']);
  assert.equal((await request(assigned[0].cvPath, { token: interviewer })).headers.get('Content-Type'), 'application/pdf');
  await request('/api/applications/A03/cv', { token: interviewer, status: 404 });
});
