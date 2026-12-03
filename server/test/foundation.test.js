import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { Pool } from 'pg';

test('seed restores the three applications and the next application ID', async () => {
  const { seed } = await import('../src/fixtures.js');
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const db = await pool.connect();
  const schema = 'test_' + randomUUID().replaceAll('-', '');
  try {
    await db.query('CREATE SCHEMA ' + schema);
    await db.query('SET search_path TO ' + schema);
    await seed(db);
    await db.query("UPDATE applications SET status='submitted' WHERE id='A03'");
    await seed(db);
    const { rows } = await db.query('SELECT id, owner_id, status FROM applications ORDER BY id');
    assert.deepEqual(rows.map(Object.values), [['A01','U-A','submitted'], ['A02','U-A','shortlisted'], ['A03','U-B','rejected']]);
    assert.equal((await db.query("SELECT nextval('application_number')::int AS next")).rows[0].next, 4);
  } finally {
    await db.query('DROP SCHEMA ' + schema + ' CASCADE');
    db.release();
    await pool.end();
  }
});
