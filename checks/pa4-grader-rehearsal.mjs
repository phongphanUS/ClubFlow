import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { randomUUID, scryptSync } from 'node:crypto';
import { once } from 'node:events';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const { chromium } = createRequire(import.meta.url)('playwright');
const { Pool } = createRequire(new URL('../server/package.json', import.meta.url))('pg');
const dbUrl = new URL(process.env.DATABASE_URL);
const pool = new Pool({ connectionString: dbUrl.href });
const tag = 'rehearsal_' + randomUUID().replaceAll('-', '');
const uploads = await mkdtemp(join(tmpdir(), 'clubflow-rehearsal-'));
const sourcePdf = new URL('../mock/data/sample-cv.pdf', import.meta.url);
const pdf = await readFile(sourcePdf);
const fixtures = JSON.parse(await readFile(new URL('../mock/data/seed.json', import.meta.url), 'utf8'));
const schemaSql = await readFile(new URL('../server/src/schema.sql', import.meta.url), 'utf8');
const clock = '2026-11-02T09:00:00+07:00';
const campaign = '/executive/campaigns/CF-2026';
const api = '/api/campaigns/CF-2026';
const schedule = campaign + '/schedule';
const scheduleApi = api + '/schedule';
const secret = () => 'rehearsal-test-only-' + randomUUID();
const schemas = [];

async function port() {
  const socket = createServer().listen(0, '127.0.0.1');
  await once(socket, 'listening');
  const number = socket.address().port;
  await new Promise((resolve) => socket.close(resolve));
  return number;
}

const backendPort = await port();
const previewPort = await port();
const backend = 'http://127.0.0.1:' + backendPort;
const base = 'http://127.0.0.1:' + previewPort;
let express, preview, browser;
const unexpectedErrors = [];
const external = [];

function launch(directory, args, env) {
  return spawn(process.execPath, args, {
    cwd: new URL(directory, import.meta.url), env: { ...process.env, ...env },
    stdio: ['ignore', 'inherit', 'inherit'],
  });
}

async function stop(child) {
  if (child?.exitCode === null && child.signalCode === null) {
    const stopped = once(child, 'exit');
    child.kill();
    await stopped;
  }
}

async function ready(child, url) {
  for (let attempt = 0; attempt < 100 && child.exitCode === null; attempt++) {
    try { if ((await fetch(url)).ok) return; } catch {}
    await delay(100);
  }
  throw new Error('Server failed to serve ' + url);
}

async function startExpress(url, jwtSecret) {
  await stop(express);
  express = launch('../server/', ['src/start.js'], {
    NODE_ENV: 'production', DATABASE_URL: url, PORT: String(backendPort),
    APP_TODAY: clock, JWT_SECRET: jwtSecret, UPLOAD_DIR: uploads,
  });
  await ready(express, backend + '/api/campaigns/current');
}

async function database(suffix, mode) {
  const schema = tag + suffix;
  await pool.query('CREATE SCHEMA ' + schema);
  schemas.push(schema);
  const url = new URL(dbUrl);
  url.searchParams.set('options', '-c search_path=' + schema);
  if (mode === 'seed') {
    const seed = launch('../server/', ['src/seed.js'], { DATABASE_URL: url.href, UPLOAD_DIR: uploads });
    assert.equal((await once(seed, 'exit'))[0], 0, 'Default seed must succeed');
  } else {
    const db = new Pool({ connectionString: url.href });
    try {
      await db.query(schemaSql);
      for (const account of fixtures.accounts) {
        await db.query('INSERT INTO accounts VALUES ($1,$2,$3,$4)', [account.id, account.name, account.email, account.role]);
        const credentials = [[account.email, account.password]];
        if (account.demoLogin) credentials.push([account.demoLogin.id, account.demoLogin.password]);
        for (const [id, password] of credentials) {
          const salt = randomUUID();
          await db.query('INSERT INTO credentials VALUES ($1,$2,$3)',
            [id, account.id, salt + ':' + scryptSync(password, salt, 64).toString('hex')]);
        }
      }
      for (const { id, name } of fixtures.rooms) await db.query('INSERT INTO rooms VALUES ($1,$2)', [id, name]);
    } finally { await db.end(); }
  }
  return url.href;
}

async function step(label, check) {
  try {
    const value = await check();
    console.log('PASS ' + label);
    return value;
  } catch (error) {
    console.error('FAIL ' + label);
    throw error;
  }
}

const button = (page, name) => page.getByRole('button', { name, exact: true });
const link = (page, name) => page.getByRole('link', { name, exact: true });
const heading = (page, name) => page.getByRole('heading', { name, exact: true }).waitFor();
const visible = (page, text) => page.getByText(text, { exact: true }).first().waitFor();
const label = (page, name) => page.getByLabel(name, { exact: true });
const visit = (page, route) => page.goto(base + route);
const appPath = (id) => '/applicant/applications/' + id;
const details = (id) => campaign + '/applications/' + id;

async function pageFor(width = 1280) {
  const context = await browser.newContext({ viewport: { width, height: 900 } });
  await context.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (url.origin === base || ['blob:', 'data:'].includes(url.protocol)) return route.continue();
    external.push(url.origin);
    return route.abort();
  });
  const page = await context.newPage();
  page.setDefaultTimeout(7000);
  page.on('pageerror', (error) => unexpectedErrors.push(error.message));
  return page;
}

async function action(page, method, path, code, click) {
  const [response] = await Promise.all([
    page.waitForResponse((res) => new URL(res.url()).pathname === path && res.request().method() === method),
    click(),
  ]);
  if (response.status() !== code) assert.equal(response.status(), code, method + ' ' + path + ' ' + await response.text());
  return response;
}

async function signIn(page, id, password = id, status = 200) {
  if (new URL(page.url()).pathname !== '/sign-in') await visit(page, '/sign-in');
  await label(page, 'Email address or demo ID').fill(id);
  await label(page, 'Password').fill(password);
  await action(page, 'POST', '/api/auth/login', status, () => button(page, 'Sign in').click());
  if (status === 200) await page.waitForURL((url) => url.pathname !== '/sign-in');
}

async function checkCv(page, id) {
  const response = await action(page, 'GET', '/api/applications/' + id + '/cv', 200, () => button(page, 'View CV').click());
  assert.match(response.headers()['content-type'], /^application\/pdf/);
  assert.deepEqual(await response.body(), pdf);
  assert.match(await link(page, 'Download PDF').getAttribute('href'), /^blob:/);
}

async function fillApplication(page, student = 'A') {
  await label(page, 'Student ID').fill('DEMO-' + student);
  await label(page, 'Phone number').fill('0900000001');
  await label(page, 'Motivation').fill('I would like to join the club recruitment team.');
  await label(page, 'CV PDF').setInputFiles({ name: 'rehearsal.pdf', mimeType: 'application/pdf', buffer: pdf });
  const choices = page.getByRole('group', { name: 'Slots you can attend' }).getByRole('checkbox');
  await choices.nth(0).check();
  await choices.nth(1).check();
}

async function submitApplication(page, status = 201) {
  const response = await action(page, 'POST', api + '/applications', status, () => button(page, 'Submit application').click());
  const data = await response.json();
  const id = status === 201 ? data.application.summary.id : data.details.applicationId;
  if (id) await page.waitForURL('**' + appPath(id));
  return { id, data };
}

async function confirmBlocked(page, expected, display) {
  await link(page, 'Review confirmation').first().click();
  for (const text of display) await visible(page, text);
  const response = await action(page, 'POST', scheduleApi + '/confirm', 409, () => button(page, 'Confirm Schedule').click());
  assert.deepEqual((await response.json()).details.blockers, expected);
  await visible(page, 'Resolve the listed blockers before confirming.');
  await link(page, 'Interview scheduling').last().click();
}

try {
  await startExpress(await database('_seed', 'seed'), secret());
  preview = launch('../client/', ['node_modules/vite/bin/vite.js', 'preview', '--port', String(previewPort)],
    { CLUBFLOW_API_TARGET: backend });
  await ready(preview, base);
  await ready(preview, base + '/api/campaigns/current');
  assert.notEqual(backend, base);
  browser = await chromium.launch({ channel: process.env.CLUBFLOW_BROWSER_CHANNEL || 'msedge',
    headless: true, args: ['--disable-gpu', '--disable-background-networking'] });

  await step('C1 default seed, public detail and protected Apply', async () => {
    const visitor = await pageFor(360);
    await visit(visitor, '/');
    await heading(visitor, 'ClubFlow Recruitment 2026');
    await heading(visitor, 'Content');
    await heading(visitor, 'Communications');
    await heading(visitor, 'How to apply');
    await link(visitor, 'Apply for Content').click();
    await visitor.waitForURL('**/sign-in?next=*');
    await heading(visitor, 'Sign in');
    await visitor.context().close();
  });

  await step('C2 real rejected credentials, role redirect, sign-out and protected return', async () => {
    const signedOut = await pageFor(768);
    await visit(signedOut, appPath('A01'));
    await signedOut.waitForURL('**/sign-in?next=*');
    await signIn(signedOut, '2', 'incorrect', 401);
    await visible(signedOut, 'Email or password is incorrect.');
    await signIn(signedOut, '2');
    await signedOut.waitForURL('**' + appPath('A01'));
    await heading(signedOut, 'Content application');
    await visit(signedOut, '/executive');
    await signedOut.waitForURL('**/applicant');
    await button(signedOut, 'Sign out').click();
    await signedOut.waitForURL(base + '/');
    assert.equal(await signedOut.evaluate(() => sessionStorage.getItem('clubflow.session')), null);
    await signedOut.context().close();
  });

  const live = await database('_live', 'catalog');
  await startExpress(live, secret());
  const executive = await pageFor();
  const applicant = await pageFor();
  const other = await pageFor();
  const contentInterviewer = await pageFor();
  const communicationsInterviewer = await pageFor();
  const name = 'ClubFlow Grader Rehearsal';
  let first, second, third;

  await step('C3 create, preview, reject invalid publication and publish', async () => {
    await visit(applicant, '/');
    await heading(applicant, 'No published campaign');
    await signIn(executive, '1');
    await executive.getByRole('link', { name: 'New campaign' }).click();
    await label(executive, 'Campaign name').fill(name);
    await action(executive, 'POST', '/api/campaigns', 201, () => button(executive, 'Save draft').click());
    await executive.waitForURL('**' + campaign);
    await button(executive, 'Publish campaign').click();
    await visible(executive, 'Add a department.');
    const token = await executive.evaluate(() => JSON.parse(sessionStorage.getItem('clubflow.session')).token);
    const headers = { Authorization: 'Bearer ' + token };
    const refused = await executive.request.post(base + api + '/publish', { headers, data: {} });
    assert.equal(refused.status(), 400);
    assert.ok((await refused.json()).fieldErrors.departments);
    const stored = await executive.request.get(base + api, { headers });
    assert.equal((await stored.json()).campaign.status, 'draft');
    await visit(applicant, '/');
    await heading(applicant, 'No published campaign');

    for (const [field, value] of [
      ['Club name', 'ClubFlow'], ['Description', 'Recruitment rehearsal for two positions.'],
      ['How to apply', 'Send a PDF and choose available interview slots.'],
      ['Opens at (Vietnam time)', '2026-10-20T08:00'], ['Closes at (Vietnam time)', '2026-10-19T08:00'],
    ]) await label(executive, field).fill(value);
    await button(executive, 'Add department').click();
    await label(executive, 'Department name').fill('Operations');
    for (let index = 0; index < 3; index++) await button(executive, 'Add position').click();
    await button(executive, 'Remove position 3').click();
    for (const [index, position] of ['Content', 'Communications'].entries()) {
      const row = executive.getByRole('group', { name: 'Position ' + (index + 1), exact: true });
      await label(row, 'Position name').fill(position);
      await label(row, 'Position description').fill('Help with recruitment.');
      await label(row, 'Requirements').fill('Write a short sample.');
    }
    await button(executive, 'Publish campaign').click();
    await visible(executive, 'Closing must be after opening.');
    await visible(executive, 'Enter a whole number from 1 to 100.');
    await label(executive, 'Closes at (Vietnam time)').fill('2026-11-05T23:59');
    for (const quota of await label(executive, 'Quota').all()) await quota.fill('3');
    await button(executive, 'Preview campaign').click();
    await heading(executive, name);
    await heading(executive, 'Communications');
    await button(executive, 'Back to editor').click();
    const published = await action(executive, 'POST', api + '/publish', 200, () => button(executive, 'Publish campaign').click());
    assert.equal((await published.json()).campaign.status, 'published');
    await visible(executive, 'Campaign published.');
  });

  await step('C4 save slots, duration, rooms and interviewer eligibility through HTTP', async () => {
    await link(executive, 'Interview setup').last().click();
    await label(executive, 'Slot duration').selectOption('20');
    await button(executive, 'Add slot').click();
    await button(executive, 'Add slot').click();
    await label(executive, 'Slot 1 starts').fill('2026-11-10T09:00');
    await label(executive, 'Slot 2 starts').fill('2026-11-10T09:10');
    await button(executive, 'Save interview setup').click();
    await visible(executive, 'Slots cannot overlap.');
    await label(executive, 'Slot 2 starts').fill('2026-11-10T09:20');
    await action(executive, 'PUT', api + '/interview-setup', 200, () => button(executive, 'Save interview setup').click());
    for (const [role, positions] of [['Content', ['Content', 'Communications']], ['Communications', ['Communications']]]) {
      const interviewer = executive.getByRole('region', { name: 'Interviewer ' + role, exact: true });
      for (const position of positions) await label(interviewer, position).check();
      await label(interviewer, '2026-11-10 09:00').check();
      await label(interviewer, '2026-11-10 09:20').check();
    }
    await label(executive, 'Room 101').check();
    await label(executive, 'Room 102').check();
    const saved = await action(executive, 'PUT', api + '/interview-setup', 200, () => button(executive, 'Save interview setup').click());
    const data = await saved.json();
    assert.equal(data.durationMinutes, 20);
    assert.equal(data.slots.length, 2);
    assert.equal(data.interviewers.length, 2);
    assert.equal(data.roomIds.length, 2);
  });

  await step('C5 apply twice, inline validation, real PDF uploads and duplicate recovery', async () => {
    await signIn(applicant, '2');
    await visit(applicant, '/');
    await heading(applicant, name);
    await link(applicant, 'Apply for Content').click();
    await button(applicant, 'Submit application').click();
    await visible(applicant, 'Select a PDF CV.');
    await visible(applicant, 'Select at least one slot.');
    await fillApplication(applicant);
    first = (await submitApplication(applicant)).id;
    await visit(applicant, '/');
    await link(applicant, 'Apply for Communications').click();
    await fillApplication(applicant);
    second = (await submitApplication(applicant)).id;
    assert.notEqual(first, second);
    await visit(applicant, '/');
    await link(applicant, 'Apply for Content').click();
    await fillApplication(applicant);
    const duplicate = await submitApplication(applicant, 409);
    assert.equal(duplicate.id, first);
    assert.equal(duplicate.data.code, 'duplicate_application');
    await visible(applicant, 'You already applied for this position.');

    await signIn(other, 'studentb@clubflow.test', 'studentb-demo');
    await visit(other, '/');
    await link(other, 'Apply for Content').click();
    await fillApplication(other, 'B');
    third = (await submitApplication(other)).id;
    await visit(other, '/');
    await link(other, 'Apply for Communications').click();
    await fillApplication(other, 'B');
  });

  await step('C6 application ownership and distinct positions', async () => {
    await link(applicant, 'My applications').last().click();
    await link(applicant, 'Content · ' + first).waitFor();
    await link(applicant, 'Communications · ' + second).waitFor();
    assert.equal(await link(applicant, 'Content · ' + third).count(), 0);
    await link(applicant, 'Communications · ' + second).click();
    await heading(applicant, 'Communications application');
    const otherView = await pageFor();
    await signIn(otherView, 'studentb@clubflow.test', 'studentb-demo');
    await visit(otherView, appPath(first));
    await heading(otherView, 'Application unavailable');
    await otherView.context().close();
  });

  const note = 'Executive-only grader rehearsal note.';
  const screen = async (id, decision) => {
    await visit(executive, details(id));
    await action(executive, 'PATCH', '/api/applications/' + id + '/screening', 200, () => button(executive, decision).click());
    await visible(executive, 'Screening decision saved.');
  };

  await step('C7 search, filters, pagination, CSV, PDF bytes and independent screening', async () => {
    await visit(executive, campaign + '/applications?pageSize=1');
    await button(executive, 'Next page').click();
    await executive.waitForURL((url) => url.searchParams.get('page') === '2');
    await visible(executive, 'Page 2');
    await button(executive, 'Previous page').click();
    await visible(executive, 'Page 1');

    await visit(executive, campaign + '/applications');
    await label(executive, 'Search applications').fill('Student A');
    await button(executive, 'Search').click();
    await link(executive, 'Student A · ' + first).waitFor();
    await executive.waitForURL((url) => url.searchParams.get('q') === 'Student A');
    await label(executive, 'Position').selectOption({ label: 'Content' });
    await label(executive, 'Sort applications').selectOption({ index: 1 });
    await link(executive, 'Student A · ' + first).click();
    await checkCv(executive, first);
    await label(executive, 'Internal note').fill(note);
    await action(executive, 'PATCH', '/api/applications/' + first + '/screening', 200,
      () => button(executive, 'Shortlist Candidate').click());
    await link(executive, 'Close details').click();
    assert.equal(await label(executive, 'Position').locator('option:checked').textContent(), 'Content');
    assert.equal(await label(executive, 'Search applications').inputValue(), 'Student A');
    const exported = await action(executive, 'GET', api + '/applications.csv', 200,
      () => button(executive, 'Export applications CSV').click());
    const csv = await exported.text();
    assert.match(csv, new RegExp(first + ',Student A,Content,.*shortlisted'));
    assert.ok(!csv.includes(second) && !csv.includes(note));
    await visit(executive, details(second));
    assert.equal(await label(executive, 'Internal note').inputValue(), '');
    await visible(executive, 'Submitted');
    await screen(second, 'Shortlist Candidate');
  });

  const scheduleRow = (id) => executive.getByRole('row', { name: new RegExp(id + ' ·') });
  const generate = async (ends, name) => {
    await label(executive, 'Interview date').fill('2026-11-10');
    await label(executive, 'Window starts').fill('09:00');
    await label(executive, 'Window ends').fill(ends);
    return (await action(executive, 'POST', scheduleApi + '/generate', 200, () => button(executive, name).click())).json();
  };

  await step('C8 narrow draft and C9 open, incomplete and unassigned blockers', async () => {
    await visit(executive, schedule);
    const draft = await generate('09:20', 'Generate draft');
    assert.equal(draft.counts.proposed, 1);
    assert.equal(draft.counts.unassigned, 1);
    await visible(scheduleRow(second), 'Unassigned');
    await visible(scheduleRow(second), 'No eligible slot fits the schedule window.');
    await confirmBlocked(executive, [
      { code: 'applications_open', applicationIds: [] },
      { code: 'screening_incomplete', applicationIds: [third] },
      { code: 'unassigned', applicationIds: [second] },
    ], ['Close applications before confirming.', 'Finish screening every submitted application. Affected applications: ' + third + '.',
      'Assign a valid interview slot to every shortlisted application. Affected applications: ' + second + '.']);
  });

  await step('C5 server closure refusal retains a filled form', async () => {
    await screen(third, 'Reject');
    await visit(executive, campaign);
    await button(executive, 'Close applications').click();
    await action(executive, 'POST', api + '/close', 200, () => button(executive, 'Confirm close').click());
    await visible(executive, 'Applications closed.');
    const refused = await action(other, 'POST', api + '/applications', 409, () => button(other, 'Submit application').click());
    assert.equal((await refused.json()).code, 'applications_closed');
    await other.getByRole('alert').filter({ hasText: 'Applications are closed.' }).waitFor();
    assert.equal(await label(other, 'Student ID').inputValue(), 'DEMO-B');
    assert.equal(await label(other, 'CV PDF').evaluate((input) => input.files[0]?.name), 'rehearsal.pdf');
  });


  await step('C8 all three visible overlaps, resolve, save and export', async () => {
    await visit(executive, schedule);
    const wide = await generate('09:40', 'Regenerate draft');
    assert.equal(wide.counts.proposed, 2);
    const { assignment } = wide.rows.find(({ applicationId }) => applicationId === first);
    await button(executive, 'Edit ' + second).click();
    await label(executive, 'Interview slot').selectOption(assignment.slotId);
    await label(executive, 'Interviewer').selectOption(assignment.interviewerId);
    await label(executive, 'Interview room').selectOption(assignment.roomId);
    const edit = () => action(executive, 'PATCH', scheduleApi + '/assignments/' + second, 200,
      () => button(executive, 'Apply assignment').click());
    await edit();
    for (const [id, opposite] of [[first, second], [second, first]]) {
      await visible(scheduleRow(id), 'Conflict');
      await scheduleRow(id).getByRole('cell', { name: /09:00–09:20/ }).waitFor();
      for (const kind of ['applicant', 'interviewer', 'room']) await visible(scheduleRow(id), kind + ' overlap with ' + opposite);
    }
    await confirmBlocked(executive, [{ code: 'conflict', applicationIds: [first, second] }],
      ['Resolve all overlapping assignments. Affected applications: ' + first + ', ' + second + '.']);
    await button(executive, 'Resolve ' + second).click();
    await label(executive, 'Interview slot').selectOption({ index: 2 });
    await label(executive, 'Interviewer').selectOption({ label: 'Interviewer Communications' });
    await edit();
    await visible(scheduleRow(second), 'Proposed');
    const saved = await action(executive, 'PUT', scheduleApi + '/draft', 200, () => button(executive, 'Save Changes').click());
    const data = await saved.json();
    assert.equal(data.revision, data.savedRevision);
    await visible(executive, 'Current revision saved.');
    const csv = await action(executive, 'GET', scheduleApi + '.csv', 200, () => button(executive, 'Export schedule CSV').click());
    assert.match(await csv.text(), new RegExp(second + ',Student A,Communications,proposed'));
  });

  await step('C9 confirm valid schedule and verify read-only campaign and setup', async () => {
    await link(executive, 'Review confirmation').first().click();
    await visible(executive, 'All requirements are met. Confirmation locks campaign, screening and schedule editing.');
    const result = await action(executive, 'POST', scheduleApi + '/confirm', 200, () => button(executive, 'Confirm Schedule').click());
    const completed = await result.json();
    assert.equal(completed.state, 'confirmed');
    assert.equal(completed.counts.confirmed, 2);
    await heading(executive, 'Confirmed schedule');
    await visit(executive, campaign);
    await visible(executive, 'Locked after schedule confirmation.');
    assert.equal(await label(executive, 'Campaign name').isDisabled(), true);
    await visit(executive, campaign + '/interview-setup');
    await visible(executive, 'Read only after schedule confirmation.');
    assert.equal(await label(executive, 'Slot duration').isDisabled(), true);
  });

  const feedback = 'Clear answers and strong writing skills.';
  async function openInterview(page, role, title) {
    await link(page, 'My interviews').last().click();
    await heading(page, 'My interviews');
    const assigned = page.getByRole('link', { name: new RegExp(title + '.*Student A') });
    await assigned.waitFor();
    assert.equal(await page.getByRole('link', { name: new RegExp(role + '.*Student A') }).count(), 0);
    await assigned.click();
    await heading(page, title + ' interview');
  }

  await step('C10 assigned CV and assessment, accepted once and blocked on a stale tab', async () => {
    await signIn(contentInterviewer, '3');
    await openInterview(contentInterviewer, 'Communications', 'Content');
    await checkCv(contentInterviewer, first);
    await signIn(communicationsInterviewer, '4');
    await openInterview(communicationsInterviewer, 'Content', 'Communications');
    await checkCv(communicationsInterviewer, second);
    const stale = await pageFor();
    await signIn(stale, '3');
    await visit(stale, '/interviewer/interviews/V-' + first);
    await heading(stale, 'Content interview');
    for (const page of [contentInterviewer, stale]) {
      await label(page, 'Rating').selectOption('4');
      await label(page, 'Feedback').fill(feedback);
    }
    await action(contentInterviewer, 'POST', '/api/interviews/V-' + first + '/assessment', 201,
      () => button(contentInterviewer, 'Submit assessment').click());
    await heading(contentInterviewer, 'Assessment submitted');
    const duplicate = await action(stale, 'POST', '/api/interviews/V-' + first + '/assessment', 409,
      () => button(stale, 'Submit assessment').click());
    assert.equal((await duplicate.json()).code, 'assessment_exists');
    await visible(stale, 'An assessment already exists for this interview.');
    await stale.context().close();

    await label(communicationsInterviewer, 'Rating').selectOption('2');
    await label(communicationsInterviewer, 'Feedback').fill('Needs more practice communicating recruitment updates.');
    await action(communicationsInterviewer, 'POST', '/api/interviews/V-' + second + '/assessment', 201,
      () => button(communicationsInterviewer, 'Submit assessment').click());
    await heading(communicationsInterviewer, 'Assessment submitted');
  });

  await step('C11 private drafts, independent Pass and Fail publication, and owner notifications', async () => {
    await visit(executive, schedule);
    await link(executive, 'Continue to recruitment results').click();
    await link(executive, 'Content · ' + first).click();
    await label(executive, 'Decision').selectOption('pass');
    await action(executive, 'PUT', '/api/applications/' + first + '/result', 200,
      () => button(executive, 'Save result draft').click());
    await visit(applicant, appPath(first));
    await visible(applicant, 'No published result');
    await button(executive, 'Publish result').click();
    await action(executive, 'POST', '/api/applications/' + first + '/result/publish', 200,
      () => button(executive, 'Confirm publication').click());
    await heading(executive, 'Published result');
    await visit(applicant, '/applicant/notifications');
    await heading(applicant, 'Application ' + first + ' result');
    assert.equal(await link(applicant, 'View application ' + first).count(), 1);
    await link(applicant, 'View application ' + first).click();
    await visible(applicant, 'Pass');
    assert.equal(await applicant.getByText(note, { exact: true }).count(), 0);
    await visit(applicant, appPath(second));
    await visible(applicant, 'No published result');
    await visit(executive, campaign + '/results/' + second);
    await label(executive, 'Decision').selectOption('fail');
    await action(executive, 'PUT', '/api/applications/' + second + '/result', 200,
      () => button(executive, 'Save result draft').click());
    await button(executive, 'Publish result').click();
    await action(executive, 'POST', '/api/applications/' + second + '/result/publish', 200,
      () => button(executive, 'Confirm publication').click());
    await heading(executive, 'Published result');
    await visit(applicant, '/applicant/notifications');
    await visible(applicant, '2 notifications');
    await link(applicant, 'View application ' + second).click();
    await visible(applicant, 'Fail');

    await visit(other, '/applicant/notifications');
    await heading(other, 'Notifications');
    await visible(other, 'You have no result notifications.');
    assert.equal(await link(other, 'View application ' + first).count(), 0);
  });

  await step('Restart Express without reseeding, rotate JWT secret and verify persisted workflow', async () => {
    const oldPid = express.pid;
    await startExpress(live, secret());
    assert.notEqual(express.pid, oldPid);
    const refused = applicant.waitForResponse((res) => res.url() === base + '/api/auth/me' && res.status() === 401);
    await visit(applicant, appPath(first));
    await refused;
    await visible(applicant, 'Your session has expired. Sign in again to continue.');
    assert.equal(await applicant.evaluate(() => sessionStorage.getItem('clubflow.session')), null);
    await signIn(applicant, '2');
    await applicant.waitForURL('**' + appPath(first));
    await visible(applicant, 'Pass');
    await visible(applicant, 'rehearsal.pdf');
    await visit(applicant, '/applicant/notifications');
    await visible(applicant, '2 notifications');
    await link(applicant, 'View application ' + first).waitFor();
    await link(applicant, 'View application ' + second).click();
    await visible(applicant, 'Fail');

    await visit(executive, schedule);
    await heading(executive, 'Sign in');
    await signIn(executive, '1');
    await visible(executive, 'Confirmed schedule · read only');
    await visible(scheduleRow(first), 'Confirmed');
    await visible(scheduleRow(second), 'Confirmed');
    assert.equal(await button(executive, 'Regenerate draft').count(), 0);
    await visit(executive, details(first));
    assert.equal(await label(executive, 'Internal note').inputValue(), note);
    assert.equal(await label(executive, 'Internal note').isDisabled(), true);
    await checkCv(executive, first);

    await visit(contentInterviewer, '/interviewer/interviews/V-' + first);
    await heading(contentInterviewer, 'Sign in');
    await signIn(contentInterviewer, '3');
    await heading(contentInterviewer, 'Assessment submitted');
    await visible(contentInterviewer, feedback);
    assert.deepEqual(external, []);
    assert.deepEqual(unexpectedErrors, []);
  });
  console.log('PA4 grader-style rehearsal passed through Vite preview and Express. Live applications: ' + [first, second, third].join(', '));
} finally {
  if (browser) await browser.close();
  await stop(preview);
  await stop(express);
  for (const schema of schemas) await pool.query('DROP SCHEMA ' + schema + ' CASCADE');
  await pool.end();
  await rm(uploads, { recursive: true, force: true });
}
