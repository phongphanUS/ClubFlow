import express from 'express';
import { isDeepStrictEqual } from 'node:util';
import { ApiError, invalid, isId } from '../../shared/validation.mjs';
import { CAMPAIGN_ID, applicationState, blank, campaignInput, normalizedInstant, verifyReferences } from '../../shared/campaigns.mjs';
import { authenticate, allowRoles } from './auth.js';

function conflict(code, message, details) {
  throw new ApiError(409, code, message, {}, details);
}

function readCampaign(db, lock = false) {
  const sql = lock
    ? 'SELECT details, setup FROM campaigns WHERE id = $1 FOR UPDATE'
    : 'SELECT details, setup FROM campaigns WHERE id = $1';
  return db.query(sql, [CAMPAIGN_ID]).then(({ rows }) => rows[0]);
}

export async function mutate(pool, operation) {
  const db = await pool.connect();
  try {
    await db.query('BEGIN');
    // Serialize writers even before the singleton campaign row exists.
    await db.query('SELECT pg_advisory_xact_lock(hashtext($1))', [CAMPAIGN_ID]);
    const existing = await readCampaign(db, true);
    const result = await operation(db, existing);
    await db.query('COMMIT');
    return result;
  } catch (error) {
    await db.query('ROLLBACK');
    throw error;
  } finally {
    db.release();
  }
}

export function campaignClock() {
  const value = process.env.APP_TODAY;
  const now = normalizedInstant(/^\d{4}-\d{2}-\d{2}$/.test(value ?? '') ? value + 'T00:00:00+07:00' : value);
  if (!now) throw new Error('APP_TODAY must be a calendar date or a timestamp with an explicit offset.');
  return { now };
}

function campaignView(clock, details, executive = false) {
  const { status, locked = false, rowIds, confirmedInterviews, scheduleDraft, ...campaign } = details;
  const visible = { ...campaign, applicationState: applicationState(clock, details) };
  return executive ? { ...visible, status, locked } : visible;
}

function checkUnlocked(details) {
  if (details?.locked) conflict('campaign_locked', 'The confirmed campaign is read-only.');
}

function resource(row, id) {
  if (!row || id !== CAMPAIGN_ID) {
    throw new ApiError(404, 'not_found', 'The requested resource was not found.');
  }
  return row.details;
}

function nextRowIds(details) {
  return details.rowIds ?? {
    department: nextNumber(details.departments.map(department => department.id), /^D(\d+)$/),
    position: nextNumber(details.departments.flatMap(department => department.positions.map(position => position.id)), /^P(\d+)$/),
  };
}

function nextNumber(ids, pattern) {
  return 1 + Math.max(0, ...ids.map(id => Number(pattern.exec(id)?.[1] ?? 0)));
}

export function validateRequest(req, res, next) {
  const fields = Object.fromEntries(Object.keys(req.query).map(key => [key, 'Unexpected query parameter.']));
  if (req.params.campaignId !== undefined && !isId(req.params.campaignId)) {
    invalid({ campaignId: 'Enter a valid resource ID.' });
  }
  if (Object.keys(fields).length) invalid(fields);
  next();
}

export async function noBody(req, res, next) {
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    if (chunk.length) invalid({ body: 'This endpoint does not accept a body.' });
  }
  next();
}

const parseJson = express.json({ strict: false, limit: '8mb' });
export function jsonBody(req, res, next) {
  if (!/^application\/json(?:\s*;|$)/i.test(req.get('Content-Type') ?? '')) {
    invalid({ body: 'Use application/json.' });
  }
  parseJson(req, res, error => {
    if (error?.type === 'entity.too.large') return next(new ApiError(400, 'validation_failed',
      'Check the highlighted fields.', { body: 'The request body is too large.' }));
    if (error?.type === 'entity.parse.failed' || req.body === undefined || req.get('Content-Length') === '0') {
      return next(new ApiError(400, 'validation_failed', 'Check the highlighted fields.', { body: 'Malformed JSON.' }));
    }
    next(error);
  });
}

export function campaignRouter(pool, secret) {
  const router = express.Router({ caseSensitive: true });
  const executive = [authenticate(pool, secret), allowRoles('executive'), validateRequest];

  router.get('/current', validateRequest, noBody, async (req, res) => {
    const row = await readCampaign(pool);
    const campaign = row?.details.status === 'published' ? campaignView(campaignClock(), row.details) : null;
    res.json({ campaign });
  });
  router.get('/', executive, noBody, async (req, res) => {
    const row = await readCampaign(pool);
    res.json({ items: row ? [campaignView(campaignClock(), row.details, true)] : [] });
  });
  router.get('/:campaignId', executive, noBody, async (req, res) => {
    const details = resource(await readCampaign(pool), req.params.campaignId);
    res.json({ campaign: campaignView(campaignClock(), details, true) });
  });
  router.post('/', executive, jsonBody, async (req, res) => {
    const clock = campaignClock();
    const details = await mutate(pool, async (db, row) => {
      checkUnlocked(row?.details);
      const { input, next } = campaignInput({ ids: { department: 1, position: 1 } }, req.body);
      if (row) conflict('campaign_exists', 'There is already a campaign.', { campaignId: CAMPAIGN_ID });
      const created = { id: CAMPAIGN_ID, ...input, status: 'draft', publishedAt: null, closedAt: null, rowIds: next };
      const setup = { durationMinutes: 20, slots: [], interviewers: [], roomIds: [] };
      await db.query('INSERT INTO campaigns (id, details, setup) VALUES ($1,$2,$3)', [CAMPAIGN_ID, created, setup]);
      return created;
    });
    res.location('/api/campaigns/' + CAMPAIGN_ID).status(201).json({ campaign: campaignView(clock, details, true) });
  });

  function update(action) {
    return async (req, res) => {
      const clock = campaignClock();
      const details = await mutate(pool, async (db, row) => {
        const previous = resource(row, req.params.campaignId);
        checkUnlocked(previous);
        const { input, next } = campaignInput({ ids: nextRowIds(previous) }, req.body, previous, action);
        const { rows: applications } = await db.query(
          'SELECT position_id AS "positionId" FROM applications WHERE campaign_id = $1', [CAMPAIGN_ID]);
        verifyReferences({ applications, setup: row.setup }, previous, input.departments);
        if (action === 'publish' && previous.status === 'published') {
          const current = Object.fromEntries(Object.keys(blank).map(key => [key, previous[key]]));
          if (!isDeepStrictEqual(current, input)) {
            conflict('campaign_already_published', 'Use Save Changes to update a published campaign.');
          }
          return previous;
        }
        const saved = { ...previous, ...input, rowIds: next };
        if (action === 'publish') {
          saved.status = 'published';
          saved.publishedAt = clock.now;
        }
        await db.query('UPDATE campaigns SET details = $2 WHERE id = $1', [CAMPAIGN_ID, saved]);
        return saved;
      });
      res.json({ campaign: campaignView(clock, details, true) });
    };
  }

  router.patch('/:campaignId', executive, jsonBody, update('patch'));
  router.post('/:campaignId/publish', executive, jsonBody, update('publish'));
  router.post('/:campaignId/close', executive, noBody, async (req, res) => {
    const clock = campaignClock();
    const details = await mutate(pool, async (db, row) => {
      const previous = resource(row, req.params.campaignId);
      checkUnlocked(previous);
      const phase = applicationState(clock, previous);
      if (phase === 'not_open') conflict('campaign_not_open', 'Applications are not open.');
      if (phase === 'closed') return previous;
      const closed = { ...previous, closedAt: clock.now };
      await db.query('UPDATE campaigns SET details = $2 WHERE id = $1', [CAMPAIGN_ID, closed]);
      return closed;
    });
    res.json({ campaign: campaignView(clock, details, true) });
  });
  router.use((error, req, res, next) => {
    if (error instanceof URIError && error.status === 400) {
      return next(new ApiError(400, 'validation_failed', 'Check the highlighted fields.',
        { campaignId: 'Enter a valid resource ID.' }));
    }
    next(error);
  });
  return router;
}
