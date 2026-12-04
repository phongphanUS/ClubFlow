import express from 'express';
import { randomUUID } from 'node:crypto';
import { mkdir, open, realpath, unlink } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { ApiError, Fields, invalid, isId } from '../../shared/validation.mjs';
import { applicationState } from '../../shared/campaigns.mjs';
import { allowRoles, authenticate } from './auth.js';
import { campaignClock, jsonBody, mutate, noBody } from './campaigns.js';
import { required } from './database.js';
import { persistDraft } from './scheduling.js';
import { applicationInput, positionsFor, readApplicationForm } from './application-upload.js';

const statuses = ['submitted', 'shortlisted', 'rejected'];
const sorts = ['submittedAt', 'applicantName', 'positionName'];
const filters = ['q', 'positionId', 'status', 'sort', 'order'];

function missing() {
  throw new ApiError(404, 'not_found', 'The requested resource was not found.');
}

function conflict(code, message, details = {}) {
  throw new ApiError(409, code, message, {}, details);
}

function idParam(req, key) {
  const value = req.params[key];
  if (!isId(value)) invalid({ [key]: 'Enter a valid resource ID.' });
  return value;
}

function query(req, allowed) {
  const result = Object.create(null);
  const errors = Object.create(null);
  for (const [key, value] of new URL(req.originalUrl, 'http://localhost').searchParams) {
    if (!allowed.includes(key)) errors[key] = 'Unexpected query parameter.';
    else if (Object.hasOwn(result, key)) errors[key] = 'Supply this query parameter once.';
    else result[key] = value;
  }
  if (Object.keys(errors).length) invalid(errors);
  return result;
}

async function campaign(pool, id, published) {
  const { rows: [row] } = await pool.query('SELECT details, setup FROM campaigns WHERE id = $1', [id]);
  if (!row || (published && row.details.status !== 'published')) missing();
  return row;
}

function assignment(details, id) {
  return details.locked === true ? details.confirmedInterviews?.[id] : undefined;
}

function summary(row, campaign) {
  const { id, campaign_id, position_id, status, details } = row;
  const interview = assignment(campaign, id);
  const outcome = details.result;
  return {
    id, campaignId: campaign_id, positionId: position_id,
    positionName: positionsFor(campaign).find(position => position.id === position_id).name,
    applicantName: details.student.name, submittedAt: details.submittedAt, screeningStatus: status,
    interview: interview ? {
      id: interview.id, startsAt: interview.startsAt, endsAt: interview.endsAt,
      roomId: interview.roomId, roomName: interview.roomName,
    } : null,
    result: outcome?.publishedAt ? { decision: outcome.decision, publishedAt: outcome.publishedAt } : null,
  };
}

function detail(row, campaign, executive = false) {
  const { student, motivation, availabilitySlotIds, cv, internalNote } = row.details;
  const common = { summary: summary(row, campaign), student, motivation, availabilitySlotIds, cv };
  return executive ? { ...common, internalNote, assessment: row.details.assessment ?? null,
    resultDraft: row.details.result ?? null } : common;
}

function positive(fields, value, key, fallback, max = Number.MAX_SAFE_INTEGER) {
  if (value === undefined) return fallback;
  return fields.integer(/^\d+$/.test(value) ? Number(value) : NaN, key, 1, max);
}

function selected(rows, campaign, input) {
  const fields = new Fields();
  const term = input.q === undefined ? '' : fields.text(input.q, 'q', 100).toLowerCase();
  const position = input.positionId && fields.choice(input.positionId, 'positionId', positionsFor(campaign).map(({ id }) => id));
  if (input.positionId === '') fields.add('positionId', 'Select a campaign position.');
  const status = input.status === undefined ? undefined : fields.choice(input.status, 'status', statuses);
  const sort = fields.choice(input.sort ?? 'submittedAt', 'sort', sorts);
  const order = fields.choice(input.order ?? 'desc', 'order', ['asc', 'desc']);
  const page = positive(fields, input.page, 'page', 1);
  const pageSize = positive(fields, input.pageSize, 'pageSize', 20, 100);
  fields.check();
  const items = rows.map(row => summary(row, campaign))
    .filter(row => (!position || row.positionId === position) && (!status || row.screeningStatus === status))
    .filter(row => !term || [row.applicantName, row.id, row.positionName].some(value => value.toLowerCase().includes(term)))
    .sort((a,b) => {
      const difference = sort === 'submittedAt' ? Date.parse(a[sort]) - Date.parse(b[sort])
        : a[sort].localeCompare(b[sort], 'vi', { sensitivity: 'base' });
      return (order === 'desc' ? -difference : difference) || (a.id < b.id ? -1 : Number(a.id > b.id));
    });
  return { items, page, pageSize };
}

function checkOpen(clock, details) {
  if (details.locked) conflict('applications_closed', 'Applications are closed.');
  const phase = applicationState(clock, details);
  if (phase === 'closed') conflict('applications_closed', 'Applications are closed.');
  if (phase === 'not_open') conflict('applications_not_open', 'Applications are not open.');
}

async function submit(pool, campaignId, req, res) {
  const clock = campaignClock();
  checkOpen(clock, (await campaign(pool, campaignId, true)).details);
  const form = await readApplicationForm(req);
  let storedPath;
  let result;
  try {
    result = await mutate(pool, async (db, row) => {
      if (!row || row.details.id !== campaignId || row.details.status !== 'published') missing();
      checkOpen(clock, row.details);
      const { positionId, details, file } = await applicationInput(form, row.details, row.setup);
      const { rows: [duplicate] } = await db.query(
        'SELECT id FROM applications WHERE campaign_id = $1 AND owner_id = $2 AND position_id = $3',
        [campaignId, req.user.id, positionId]);
      if (duplicate) conflict('duplicate_application', 'You already applied for this position.', { applicationId: duplicate.id });
      const directory = resolve(required('UPLOAD_DIR'));
      await mkdir(directory, { recursive: true });
      const key = randomUUID() + '.pdf';
      const candidate = join(directory, key);
      const handle = await open(candidate, 'wx', 0o600);
      storedPath = candidate;
      try { await handle.writeFile(Buffer.from(await file.arrayBuffer())); }
      finally { await handle.close(); }
      const { rows: [record] } = await db.query(
        'INSERT INTO applications (campaign_id, owner_id, position_id, status, details, cv_key) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *',
        [campaignId, req.user.id, positionId, 'submitted', { ...details, submittedAt: clock.now }, key]);
      return detail(record, row.details);
    });
  } catch (error) {
    if (storedPath) await unlink(storedPath);
    throw error;
  }
  res.location('/api/applications/' + result.summary.id).status(201).json({ application: result });
}

function csv(items) {
  const keys = ['id','applicantName','positionName','submittedAt','screeningStatus'];
  const escape = value => /[,"\r\n]/.test(value) ? '"' + value.replaceAll('"', '""') + '"' : value;
  return [keys.join(','), ...items.map(item => keys.map(key => escape(item[key])).join(','))].join('\r\n') + '\r\n';
}

async function screen(pool, id, body) {
  return mutate(pool, async (db, campaign) => {
    const { rows: [record] } = await db.query('SELECT * FROM applications WHERE id = $1', [id]);
    if (!record || !campaign || record.campaign_id !== campaign.details.id) missing();
    if (campaign.details.locked) conflict('campaign_locked', 'The confirmed campaign is read-only.');

    const fields = new Fields();
    const input = fields.object(body, ['screeningStatus', 'internalNote']);
    if (!Object.keys(input).length) fields.add('body', 'Supply a decision or an internal note.');
    const status = Object.hasOwn(input, 'screeningStatus')
      ? fields.choice(input.screeningStatus, 'screeningStatus', ['shortlisted', 'rejected']) : null;
    const note = Object.hasOwn(input, 'internalNote') ? fields.text(input.internalNote, 'internalNote', 2000) : null;
    fields.check();

    const { rows: [updated] } = await db.query(`
      UPDATE applications
      SET status = COALESCE($2, status),
          details = CASE WHEN $3::text IS NULL THEN details ELSE jsonb_set(details, '{internalNote}', to_jsonb($3::text)) END
      WHERE id = $1
      RETURNING *`, [id, status, note]);
    const draft = campaign.details.scheduleDraft;
    if (draft?.settings && updated.status !== record.status) {
      if (updated.status !== 'shortlisted') delete draft.assignments[id];
      await persistDraft(db, campaign.details.id, { ...draft, revision: draft.revision + 1 });
    }
    return detail(updated, campaign.details, true);
  });
}

function storagePath(directory, key) {
  if (key !== 'seed-preview.pdf' && !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}\.pdf$/.test(key)) missing();
  return join(directory, key);
}

export function applicationRouter(pool, secret) {
  const router = express.Router({ caseSensitive: true });
  const auth = authenticate(pool, secret);
  router.post('/campaigns/:campaignId/applications', auth, allowRoles('applicant'), (req,res) => {
    const id = idParam(req, 'campaignId');
    query(req, []);
    return submit(pool, id, req, res);
  });

  function list(exportCsv) {
    return async (req,res) => {
      const id = idParam(req, 'campaignId');
      const executive = req.user.role === 'executive';
      const allowed = exportCsv ? filters : ['page', 'pageSize', ...(executive ? filters : [])];
      const input = query(req, allowed);
      const { details } = await campaign(pool, id, !executive);
      const { rows } = await pool.query(
        'SELECT * FROM applications WHERE campaign_id = $1 AND ($2::boolean OR owner_id = $3)',
        [id, executive, req.user.id]);
      const { items, page, pageSize } = selected(rows, details, input);
      if (exportCsv) {
        res.set('Content-Disposition', 'attachment; filename="' + id + '-applications.csv"').type('text/csv').send(csv(items));
        return;
      }
      const start = (page - 1) * pageSize;
      const body = { items: items.slice(start, start + pageSize), pagination: { page, pageSize, totalItems: items.length } };
      if (executive) {
        body.statistics = { total: rows.length, submitted: 0, shortlisted: 0, rejected: 0 };
        for (const row of rows) body.statistics[row.status]++;
      }
      res.json(body);
    };
  }
  router.get('/campaigns/:campaignId/applications', auth, allowRoles('executive', 'applicant'), noBody, list(false));
  router.get('/campaigns/:campaignId/applications.csv', auth, allowRoles('executive'), noBody, list(true));

  router.patch('/applications/:applicationId/screening', auth, allowRoles('executive'), jsonBody, async (req,res) => {
    const id = idParam(req, 'applicationId');
    query(req, []);
    res.json({ application: await screen(pool, id, req.body) });
  });

  router.get('/applications/:applicationId', auth, allowRoles('executive', 'applicant'), noBody, async (req,res) => {
    const id = idParam(req, 'applicationId');
    query(req, []);
    const executive = req.user.role === 'executive';
    const { rows: [row] } = await pool.query(
      'SELECT a.*, c.details AS campaign FROM applications a JOIN campaigns c ON c.id = a.campaign_id WHERE a.id = $1 AND ($2::boolean OR a.owner_id = $3)',
      [id, executive, req.user.id]);
    if (!row) missing();
    res.json({ application: detail(row, row.campaign, executive) });
  });
  router.get('/applications/:applicationId/cv', auth, allowRoles('executive', 'interviewer'), noBody, async (req,res) => {
    const id = idParam(req, 'applicationId');
    query(req, []);
    const { rows: [row] } = await pool.query(
      'SELECT a.cv_key, a.details, c.details AS campaign FROM applications a JOIN campaigns c ON c.id = a.campaign_id WHERE a.id = $1', [id]);
    if (!row || (req.user.role === 'interviewer' && assignment(row.campaign, id)?.interviewerId !== req.user.id)) missing();
    const directory = await realpath(required('UPLOAD_DIR'));
    const file = storagePath(directory, row.cv_key);
    let actual;
    try { actual = await realpath(file); }
    catch (error) { if (error.code === 'ENOENT') missing(); throw error; }
    if (actual !== file) missing();
    const name = row.details.cv.fileName;
    const fallback = name.replace(/[^\x20-\x7e]/g, '_');
    const attachment = 'inline; filename="' + fallback + '"' +
      (name === fallback ? '' : "; filename*=UTF-8''" + encodeURIComponent(name).replace(/['()*]/g, char => '%' + char.charCodeAt(0).toString(16)));
    res.type('application/pdf').set('Content-Disposition', attachment).set('Cache-Control','no-store').sendFile(file, { cacheControl: false });
  });
  router.use((error, req, res, next) => {
    if (!(error instanceof URIError) || error.status !== 400) return next(error);
    const campaignPath = req.path.startsWith('/campaigns/');
    const roles = req.method === 'POST' ? ['applicant']
      : req.path.endsWith('/cv') ? ['executive', 'interviewer']
      : req.method === 'PATCH' || req.path.endsWith('/applications.csv') ? ['executive'] : ['executive', 'applicant'];
    return auth(req, res, () => allowRoles(...roles)(req, res, () => next(new ApiError(
      400, 'validation_failed', 'Check the highlighted fields.',
      { [campaignPath ? 'campaignId' : 'applicationId']: 'Enter a valid resource ID.' },
    ))));
  });
  return router;
}
