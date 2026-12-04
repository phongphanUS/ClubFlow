import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { copyFile, mkdtemp, readFile, rm } from 'node:fs/promises';
import { createRequire } from 'node:module';
import net from 'node:net';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { seed } from '../server/src/fixtures.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const serverRequire = createRequire(new URL('../server/package.json', import.meta.url));
const { Pool } = serverRequire('pg');
const jwt = serverRequire('jsonwebtoken');
const source = new URL('../mock/data/sample-cv.pdf', import.meta.url);
const pdf = await readFile(source);
const url = new URL(process.env.DATABASE_URL);
const admin = new Pool({ connectionString: url.href });
const schema = 'ui_' + randomUUID().replaceAll('-', '');
const uploads = await mkdtemp(join(tmpdir(), 'clubflow-pa4-ui-'));
const secret = 'ui-test-only-' + randomUUID();
const campaign = '/executive/campaigns/CF-2026';
let child, browser;

try {
  await admin.query('CREATE SCHEMA ' + schema);
  url.searchParams.set('options', '-c search_path=' + schema);
  const pool = new Pool({ connectionString: url.href });
  try {
    const db = await pool.connect();
    try { await seed(db); } finally { db.release(); }
  } finally { await pool.end(); }
  await copyFile(source, join(uploads, 'seed-preview.pdf'));

  const reservation = net.createServer().listen(0, '127.0.0.1');
  await once(reservation, 'listening');
  const port = reservation.address().port;
  await new Promise(resolve => reservation.close(resolve));
  const base = 'http://127.0.0.1:' + port;
  child = spawn(process.execPath, ['src/start.js'], {
    cwd: new URL('../server/', import.meta.url),
    env: { ...process.env, NODE_ENV: 'production', DATABASE_URL: url.href, PORT: String(port),
      APP_TODAY: '2026-11-02T09:00:00+07:00', JWT_SECRET: secret, UPLOAD_DIR: uploads },
    stdio: ['ignore', 'inherit', 'inherit'],
  });
  let ready = false;
  for (let attempt = 0; attempt < 100; attempt++) {
    try { await fetch(base + '/api/campaigns/current'); ready = true; break; } catch { await delay(50); }
  }
  assert.ok(ready, 'Express did not start');
  assert.equal((await fetch(base + '/')).status, 200, 'Express must serve the production React bundle');
  const missingApi = await fetch(base + '/api/missing', { headers: { Accept: 'text/html' } });
  assert.equal(missingApi.status, 404);
  assert.equal((await missingApi.json()).code, 'not_found');
  browser = await chromium.launch({ channel: process.env.CLUBFLOW_BROWSER_CHANNEL || 'msedge', headless: true,
    args: ['--disable-gpu'] });
  const errors = [];
  async function pageFor() {
    const page = await browser.newPage();
    page.setDefaultTimeout(10000);
    page.on('pageerror', error => errors.push(error.message));
    return page;
  }
  async function visit(page, route) { await page.goto(base + route); }
  async function action(page, method, path, code, click) {
    const response = page.waitForResponse(res => res.url() === base + path && res.request().method() === method);
    await click();
    const result = await response;
    assert.equal(result.status(), code, method + ' ' + path);
    return result;
  }
  async function signIn(page, id, password = id) {
    await visit(page, '/sign-in');
    await page.getByLabel('Email address or demo ID').fill(id);
    await page.getByLabel('Password').fill(password);
    await action(page, 'POST', '/api/auth/login', 200, () => page.getByRole('button', { name: 'Sign in', exact: true }).click());
    await page.waitForURL(url => url.pathname !== '/sign-in');
  }
  async function cv(page, id) {
    const result = await action(page, 'GET', '/api/applications/' + id + '/cv', 200,
      () => page.getByRole('button', { name: 'View CV', exact: true }).click());
    assert.equal(result.headers()['content-type'], 'application/pdf');
    assert.deepEqual(await result.body(), pdf);
    const link = page.getByRole('link', { name: 'Download PDF' });
    await link.waitFor();
    assert.match(await link.getAttribute('href'), /^blob:/);
  }

  const studentB = await pageFor();
  await signIn(studentB, 'studentb@clubflow.test', 'studentb-demo');
  await visit(studentB, '/');
  await studentB.getByRole('link', { name: 'Apply for Content' }).click();
  for (const [label, value] of [
    ['Full name', 'Student B'], ['Student ID','DEMO-B'], ['Email address','studentb@clubflow.test'],
    ['Phone number','0900000002'], ['Motivation','I want to help with recruitment.'],
  ]) await studentB.getByLabel(label, { exact: true }).fill(value);
  await studentB.getByLabel('CV PDF').setInputFiles({ name: 'integration.pdf', mimeType: 'application/pdf', buffer: pdf });
  await studentB.getByRole('checkbox').first().check();
  const submission = await action(studentB, 'POST', '/api/campaigns/CF-2026/applications', 201,
    () => studentB.getByRole('button', { name: 'Submit application' }).click());
  assert.equal((await submission.json()).application.summary.id, 'A04');
  await studentB.waitForURL('**/applicant/applications/A04');

  const executive = await pageFor();
  await signIn(executive, '1');
  await visit(executive, campaign + '/applications/A04');
  await cv(executive, 'A04');
  await action(executive, 'PATCH', '/api/applications/A04/screening', 200,
    () => executive.getByRole('button', { name: 'Reject', exact: true }).click());
  await visit(executive, campaign + '/applications/A01');
  await executive.getByLabel('Internal note').fill('Confidential UI verification');
  await action(executive, 'PATCH', '/api/applications/A01/screening', 200,
    () => executive.getByRole('button', { name: 'Shortlist Candidate' }).click());
  await visit(executive, campaign);
  await executive.getByRole('button', { name: 'Close applications', exact: true }).click();
  await action(executive, 'POST', '/api/campaigns/CF-2026/close', 200,
    () => executive.getByRole('button', { name: 'Confirm close' }).click());
  await visit(executive, campaign + '/schedule');
  await executive.getByLabel('Interview date').fill('2026-11-10');
  await executive.getByLabel('Window starts').fill('09:00');
  await executive.getByLabel('Window ends').fill('09:40');
  const generated = await action(executive, 'POST', '/api/campaigns/CF-2026/schedule/generate', 200,
    () => executive.getByRole('button', { name: 'Generate draft', exact: true }).click());
  assert.equal((await generated.json()).counts.proposed, 2);
  await executive.getByRole('link', { name: 'Review confirmation' }).first().click();
  const confirmed = await action(executive, 'POST', '/api/campaigns/CF-2026/schedule/confirm', 200,
    () => executive.getByRole('button', { name: 'Confirm Schedule', exact: true }).click());
  assert.equal((await confirmed.json()).state, 'confirmed');
  await executive.getByRole('heading', { name: 'Confirmed schedule', exact: true }).waitFor();

  const interviewer = await pageFor();
  await signIn(interviewer, '3');
  await visit(interviewer, '/interviewer/interviews');
  await interviewer.getByRole('link', { name: /Content.*Student A/ }).click();
  await cv(interviewer, 'A01');
  await interviewer.getByLabel('Rating').selectOption('4');
  await interviewer.getByLabel('Feedback').fill('Clear answers and strong writing skills.');
  await action(interviewer, 'POST', '/api/interviews/V-A01/assessment', 201,
    () => interviewer.getByRole('button', { name: 'Submit assessment' }).click());
  await interviewer.getByRole('heading', { name: 'Assessment submitted' }).waitFor();

  await visit(executive, campaign + '/results/A01');
  await executive.getByLabel('Decision').selectOption('pass');
  await action(executive, 'PUT', '/api/applications/A01/result', 200,
    () => executive.getByRole('button', { name: 'Save result draft' }).click());
  await executive.getByRole('button', { name: 'Publish result', exact: true }).click();
  await action(executive, 'POST', '/api/applications/A01/result/publish', 200,
    () => executive.getByRole('button', { name: 'Confirm publication' }).click());
  await executive.getByRole('heading', { name: 'Published result' }).waitFor();

  const applicant = await pageFor();
  await signIn(applicant, '2');
  await visit(applicant, '/applicant/notifications');
  await applicant.getByRole('heading', { name: 'Application A01 result' }).waitFor();
  await applicant.getByRole('link', { name: 'View application A01' }).click();
  await applicant.getByText('Pass', { exact: true }).waitFor();
  assert.equal(await applicant.getByText('Confidential UI verification', { exact: true }).count(), 0);

  const expired = jwt.sign({ role: 'applicant' }, secret, { subject: 'U-A', expiresIn: -60 });
  await applicant.evaluate(token => {
    const key = 'clubflow.session';
    const stored = JSON.parse(sessionStorage.getItem(key));
    sessionStorage.setItem(key, JSON.stringify({ ...stored, token }));
  }, expired);
  const rejected = applicant.waitForResponse(res => res.url() === base + '/api/auth/me' && res.status() === 401);
  await applicant.reload();
  await rejected;
  await applicant.waitForURL(url => url.pathname === '/sign-in');
  await applicant.getByRole('status').filter({ hasText: 'Your session has expired. Sign in again to continue.' }).waitFor();
  assert.equal(await applicant.evaluate(() => sessionStorage.getItem('clubflow.session')), null);
  await applicant.getByLabel('Email address or demo ID').fill('2');
  await applicant.getByLabel('Password').fill('2');
  await applicant.getByRole('button', { name: 'Sign in', exact: true }).click();
  await applicant.waitForURL('**/applicant/applications/A01');
  await applicant.getByText('Pass', { exact: true }).waitFor();
  assert.deepEqual(errors, []);
  console.log('PA4 production UI passed: sign-in, upload/CV, screening, scheduling, assessment, publication, notification and expired-session recovery.');
} finally {
  if (browser) await browser.close();
  if (child?.exitCode === null && child.signalCode === null) {
    const exited = once(child, 'exit');
    child.kill();
    await exited;
  }
  await admin.query('DROP SCHEMA IF EXISTS ' + schema + ' CASCADE');
  await admin.end();
  if (dirname(resolve(uploads)) === resolve(tmpdir())) await rm(uploads, { recursive: true, force: true });
}
