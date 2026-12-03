import test from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { randomUUID, scryptSync } from 'node:crypto';
import { mkdtemp, readFile, rm, unlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { Pool } from 'pg';

const run = promisify(execFile);
const fixture = JSON.parse(await readFile(new URL('../../mock/data/seed.json', import.meta.url)));
const preview = await readFile(new URL('../../mock/data/sample-cv.pdf', import.meta.url));

test('seed command restores campaign, credentials, applications and CVs in isolation', async (t) => {
  assert.ok(process.env.DATABASE_URL, 'Set DATABASE_URL to run PostgreSQL integration tests');
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const schema = 'test_' + randomUUID().replaceAll('-', '');
  let created = false;
  t.after(async () => {
    try {
      if (created) await pool.query('DROP SCHEMA ' + schema + ' CASCADE');
    } finally {
      await pool.end();
    }
  });
  await pool.query('CREATE SCHEMA ' + schema);
  created = true;

  const url = new URL(process.env.DATABASE_URL);
  url.searchParams.set('options', '-c search_path=' + schema);
  const scoped = new Pool({ connectionString: url.href });
  t.after(() => scoped.end());
  assert.equal((await scoped.query('SELECT current_schema() AS name')).rows[0].name, schema);

  const uploads = await mkdtemp(join(tmpdir(), 'clubflow-seed-'));
  t.after(() => rm(uploads, { recursive: true, force: true }));
  const seed = () => run(process.execPath, ['src/seed.js'], {
    cwd: new URL('../', import.meta.url),
    env: { ...process.env, DATABASE_URL: url.href, UPLOAD_DIR: uploads },
    timeout: 15_000,
  });

  await seed();
  const initial = await snapshot(scoped, uploads);
  assert.equal(initial.campaign.id, 'CF-2026');
  assert.equal(initial.campaign.details.status, 'published');
  assert.equal(initial.campaign.details.closedAt, null);
  assert.equal(initial.campaign.details.opensAt, '2026-10-20T08:00:00+07:00');
  assert.equal(initial.campaign.details.closesAt, '2026-11-05T23:59:00+07:00');
  assert.deepEqual(initial.campaign.setup, fixture.setup);
  assert.deepEqual(initial.applications.map(row => [row.id, row.owner_id, row.position_id, row.status]), [
    ['A01', 'U-A', 'P-CONTENT', 'submitted'],
    ['A02', 'U-A', 'P-COMMS', 'shortlisted'],
    ['A03', 'U-B', 'P-COMMS', 'rejected'],
  ]);
  assert.equal(initial.applications[0].details.internalNote, 'Seed screening note for A01.');
  assert.deepEqual(initial.applications.map(row => row.details.cv.fileName), [
    'student-a.pdf', 'student-a-comms.pdf', 'student-b-comms.pdf',
  ]);
  assert.equal(initial.next, 4);

  await scoped.query("UPDATE applications SET status = 'submitted' WHERE id = 'A03'");
  await scoped.query("UPDATE campaigns SET details = jsonb_set(details, '{status}', '\"draft\"')");
  await scoped.query("DELETE FROM credentials WHERE identifier = '1'");
  await unlink(join(uploads, initial.applications[0].cv_key));
  await seed();
  assert.deepEqual(await snapshot(scoped, uploads), initial);

  const unrelated = join(uploads, 'unrelated.txt');
  await writeFile(unrelated, 'keep');
  await scoped.query('CREATE TABLE future_reviews (application_id text REFERENCES applications)');
  await scoped.query("INSERT INTO future_reviews VALUES ('A03')");
  await assert.rejects(seed, error => {
    assert.match(error.stderr, /cannot truncate a table referenced in a foreign key constraint/);
    return true;
  });
  assert.equal((await scoped.query('SELECT application_id FROM future_reviews')).rows[0].application_id, 'A03');
  assert.equal((await scoped.query("SELECT status FROM applications WHERE id = 'A03'")).rows[0].status, 'rejected');
  assert.equal(await readFile(unrelated, 'utf8'), 'keep');
});

async function snapshot(db, uploads) {
  const { rows: accounts } = await db.query('SELECT * FROM accounts ORDER BY id');
  const { rows: credentials } = await db.query('SELECT * FROM credentials');
  const expectedCredentials = new Map();
  for (const account of fixture.accounts) {
    expectedCredentials.set(account.email, [account.id, account.password]);
    if (account.demoLogin) {
      expectedCredentials.set(account.demoLogin.id, [account.id, account.demoLogin.password]);
    }
  }
  assert.equal(accounts.length, fixture.accounts.length);
  for (const { id, name, email, role } of accounts) {
    const expected = fixture.accounts.find(account => account.id === id);
    assert.deepEqual({ id, name, email, role }, {
      id: expected.id, name: expected.name, email: expected.email, role: expected.role,
    });
  }
  assert.equal(credentials.length, expectedCredentials.size);
  for (const { identifier, account_id, password_hash } of credentials) {
    const [owner, password] = expectedCredentials.get(identifier);
    assert.equal(account_id, owner);
    assert.match(password_hash, /^[a-f0-9]{32}:[a-f0-9]{128}$/);
    const [salt, hash] = password_hash.split(':');
    assert.equal(hash, scryptSync(password, salt, 64).toString('hex'));
  }
  const { rows: [campaign] } = await db.query('SELECT * FROM campaigns');
  const { rows: applications } = await db.query('SELECT * FROM applications ORDER BY id');
  for (const { cv_key, details } of applications) {
    assert.equal(cv_key, 'seed-preview.pdf');
    const stored = await readFile(join(uploads, cv_key));
    assert.deepEqual(stored, preview);
    assert.equal(stored.subarray(0, 5).toString(), '%PDF-');
    assert.equal(details.cv.sizeBytes, stored.length);
  }
  const { rows: [{ next }] } = await db.query("SELECT nextval('application_number')::int AS next");
  return { accounts, campaign, applications, next };
}
