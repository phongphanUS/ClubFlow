import { readFile } from 'node:fs/promises';
import { randomBytes, scryptSync } from 'node:crypto';

export async function seed(db) {
  const data = JSON.parse(await readFile(new URL('../../mock/data/seed.json', import.meta.url)));
  const schema = await readFile(new URL('./schema.sql', import.meta.url), 'utf8');
  await db.query('BEGIN');
  try {
    await db.query(schema);
    await db.query('TRUNCATE applications, credentials, accounts, campaigns, rooms');
    await db.query('ALTER SEQUENCE application_number RESTART WITH 4');
    for (const {id, name, email, role, password, demoLogin} of data.accounts) {
      await db.query('INSERT INTO accounts VALUES ($1,$2,$3,$4)', [id,name,email,role]);
      const logins = [[email,password]];
      if (demoLogin) logins.push([demoLogin.id,demoLogin.password]);
      for (const [identifier, secret] of logins) {
        const salt = randomBytes(16).toString('hex');
        const hash = scryptSync(secret,salt,64).toString('hex');
        await db.query('INSERT INTO credentials VALUES ($1,$2,$3)', [identifier,id,salt + ':' + hash]);
      }
    }
    for (const room of data.rooms) await db.query('INSERT INTO rooms VALUES ($1,$2)', [room.id,room.name]);
    await db.query('INSERT INTO campaigns VALUES ($1,$2,$3)', [data.campaign.id,data.campaign,data.setup]);
    const studentB = {
      ...data.applications[1], id:'A03', applicantId:'U-B', submittedAt:'2026-10-26T09:00:00+07:00',
      screeningStatus:'rejected', student:{name:'Student B',studentId:'DEMO-B',email:'studentb@clubflow.test',phone:'0900000002'},
      cv:{fileName:'student-b-comms.pdf',sizeBytes:2048},
    };
    for (const app of [...data.applications, studentB]) {
      const {id,campaignId,applicantId,positionId,screeningStatus,...details} = app;
      await db.query('INSERT INTO applications VALUES ($1,$2,$3,$4,$5,$6,$7)',
        [id,campaignId,applicantId,positionId,screeningStatus,details,'seed-preview.pdf']);
    }
    await db.query('COMMIT');
  } catch (error) {
    await db.query('ROLLBACK');
    throw error;
  }
}
