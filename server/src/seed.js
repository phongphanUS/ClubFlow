import { mkdir, copyFile, rename, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { database, required } from './database.js';
import { seed } from './fixtures.js';

const directory = required('UPLOAD_DIR');
await mkdir(directory, {recursive:true});
const temporary = join(directory,randomUUID());
try {
  await copyFile(new URL('../../mock/data/sample-cv.pdf', import.meta.url),temporary);
  await rename(temporary,join(directory,'seed-preview.pdf'));
} finally {
  await rm(temporary,{force:true});
}
const pool = database();
try {
  const db = await pool.connect();
  try { await seed(db); } finally { db.release(); }
} finally {
  await pool.end();
}
