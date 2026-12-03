import express from 'express';
import { isDeepStrictEqual } from 'node:util';
import { ApiError } from '../../shared/validation.mjs';
import { validateSetup } from '../../shared/interview-setup.mjs';
import { allowRoles, authenticate } from './auth.js';
import { jsonBody, mutate, noBody, validateRequest } from './campaigns.js';
import { positionsFor } from './application-upload.js';

function notFound() {
  throw new ApiError(404, 'not_found', 'The requested resource was not found.');
}

async function findCampaign(db, id) {
  const { rows: [row] } = await db.query('SELECT details, setup FROM campaigns WHERE id = $1', [id]);
  if (!row) notFound();
  return row;
}

async function options(db, campaign) {
  const positionOptions = positionsFor(campaign).map(({ id, name }) => ({ id, name }));
  const { rows: interviewerOptions } = await db.query(
    "SELECT id, name FROM accounts WHERE role = 'interviewer' ORDER BY id");
  const { rows: roomOptions } = await db.query('SELECT id, name FROM rooms ORDER BY id');
  return { positionOptions, interviewerOptions, roomOptions };
}

function setupView(campaign, { durationMinutes, slots, interviewers, roomIds }, catalog) {
  return { campaignId: campaign.id, durationMinutes, slots, interviewers, roomIds,
    ...catalog, locked: Boolean(campaign.locked) };
}

function nextSlotId(slots) {
  return 1 + Math.max(0, ...slots.map(slot => Number(/^S(\d+)$/.exec(slot.id)?.[1] ?? 0)));
}

export function interviewSetupRouter(pool, secret) {
  const router = express.Router({ caseSensitive: true });
  const auth = authenticate(pool, secret);
  const executive = allowRoles('executive');
  const applicant = allowRoles('applicant');

  router.get('/:campaignId/interview-setup', auth, executive, validateRequest, noBody, async (req, res) => {
    const row = await findCampaign(pool, req.params.campaignId);
    res.json(setupView(row.details, row.setup, await options(pool, row.details)));
  });

  router.put('/:campaignId/interview-setup', auth, executive, validateRequest, jsonBody, async (req, res) => {
    const result = await mutate(pool, async (db, row) => {
      if (!row || row.details.id !== req.params.campaignId) notFound();
      if (row.details.locked) throw new ApiError(409, 'campaign_locked', 'The confirmed campaign is read-only.');
      const catalog = await options(db, row.details);
      const { rows: applications } = await db.query(
        'SELECT details FROM applications WHERE campaign_id = $1', [row.details.id]);
      const { nextSlot: previousNext, ...previousSetup } = row.setup;
      const { setup, nextSlot } = validateSetup(req.body, {
        previousSlots: previousSetup.slots,
        nextSlotId: previousNext ?? nextSlotId(previousSetup.slots),
        positionIds: catalog.positionOptions.map(({ id }) => id),
        interviewerIds: catalog.interviewerOptions.map(({ id }) => id),
        availableRooms: catalog.roomOptions.map(({ id }) => id),
        usedSlotIds: applications.flatMap(({ details }) => details.availabilitySlotIds),
      });
      if (!isDeepStrictEqual(setup, previousSetup)) {
        const draft = {
          revision: (row.details.scheduleDraft?.revision ?? 0) + 1, savedRevision: null, settings: null, assignments: {},
        };
        await db.query(
          "UPDATE campaigns SET setup = $2, details = jsonb_set(details, '{scheduleDraft}', $3::jsonb) WHERE id = $1",
          [row.details.id, { ...setup, nextSlot }, draft]);
      }
      return setupView(row.details, setup, catalog);
    });
    res.json(result);
  });

  router.get('/:campaignId/application-slots', auth, applicant, validateRequest, noBody, async (req, res) => {
    const row = await findCampaign(pool, req.params.campaignId);
    if (row.details.status !== 'published') notFound();
    res.json({ campaignId: row.details.id, durationMinutes: row.setup.durationMinutes, items: row.setup.slots });
  });

  router.use((error, req, res, next) => {
    if (!(error instanceof URIError) || error.status !== 400) return next(error);
    const authorize = req.path.endsWith('/application-slots') ? applicant : executive;
    return auth(req, res, () => authorize(req, res, () => next(new ApiError(
      400, 'validation_failed', 'Check the highlighted fields.', { campaignId: 'Enter a valid resource ID.' },
    ))));
  });
  return router;
}
