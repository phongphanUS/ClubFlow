import express from 'express';
import { ApiError, Fields } from '../../shared/validation.mjs';
import { applicationState, validDate } from '../../shared/campaigns.mjs';
import { allowRoles, authenticate } from './auth.js';
import { campaignClock, jsonBody, mutate, noBody, validateRequest } from './campaigns.js';

const noSlot = { code: 'no_eligible_slot', message: 'No eligible slot fits the schedule window.' };
const timePattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
const initialDraft = { settings: null, assignments: {}, revision: 0, savedRevision: null };
const compareId = (a, b) => a < b ? -1 : a === b ? 0 : 1;

function localInstant(date, time) {
  return Date.parse(date + 'T' + time + ':00+07:00');
}

function readSettings(body, durationMinutes) {
  const fields = new Fields();
  const input = fields.object(body, ['date', 'startTime', 'endTime', 'durationMinutes']);
  const hasDate = validDate(input.date);
  if (!hasDate) fields.add('date', 'Enter a valid local date.');
  const constraints = { min: 5, test: value => timePattern.test(value) };
  const startTime = fields.text(input.startTime, 'startTime', 5, constraints);
  const endTime = fields.text(input.endTime, 'endTime', 5, constraints);
  if (![15, 20, 30].includes(durationMinutes) || input.durationMinutes !== durationMinutes) {
    fields.add('durationMinutes', 'Use the campaign slot duration.');
  }
  if (hasDate && timePattern.test(startTime) && timePattern.test(endTime) &&
      localInstant(input.date, endTime) - localInstant(input.date, startTime) < durationMinutes * 60000) {
    fields.add('endTime', 'End after at least one full slot.');
  }
  fields.check();
  return { date: input.date, startTime, endTime, durationMinutes };
}

function shortlist(applications) {
  return applications.filter(application => application.status === 'shortlisted')
    .sort((a, b) => compareId(a.id, b.id));
}

function eligibleSlots(setup, settings) {
  const start = localInstant(settings.date, settings.startTime);
  const end = localInstant(settings.date, settings.endTime);
  return setup.slots.map(slot => ({ ...slot, start: Date.parse(slot.startsAt), end: Date.parse(slot.endsAt) }))
    .filter(slot => slot.start >= start && slot.end <= end && slot.end - slot.start === settings.durationMinutes * 60000)
    .sort((a, b) => a.start - b.start || compareId(a.id, b.id));
}

function firstAssignment(application, slots, interviewers, roomIds, allocated) {
  const available = new Set(application.details.availabilitySlotIds);
  const qualified = interviewers.filter(interviewer => interviewer.positionIds.includes(application.position_id));
  for (const slot of slots) {
    if (!available.has(slot.id)) continue;
    const overlapping = allocated.filter(entry => entry.start < slot.end && slot.start < entry.end);
    if (overlapping.some(entry => entry.ownerId === application.owner_id)) continue;
    const interviewer = qualified.find(person => person.availableSlotIds.includes(slot.id) &&
      !overlapping.some(entry => entry.interviewerId === person.interviewerId));
    const roomId = roomIds.find(id => !overlapping.some(entry => entry.roomId === id));
    if (interviewer && roomId) return { slot, interviewerId: interviewer.interviewerId, roomId };
  }
  return null;
}

function generateAssignments(applications, setup, settings, accounts, rooms) {
  const slots = eligibleSlots(setup, settings);
  const interviewers = setup.interviewers.filter(entry => accounts.has(entry.interviewerId))
    .sort((a, b) => compareId(a.interviewerId, b.interviewerId));
  const roomIds = setup.roomIds.filter(id => rooms.has(id)).sort(compareId);
  const assignments = Object.create(null);
  const allocated = [];
  for (const application of applications) {
    const placement = firstAssignment(application, slots, interviewers, roomIds, allocated);
    if (!placement) continue;
    const { slot, interviewerId, roomId } = placement;
    assignments[application.id] = {
      slotId: slot.id, startsAt: slot.startsAt, endsAt: slot.endsAt, interviewerId,
      interviewerName: accounts.get(interviewerId), roomId, roomName: rooms.get(roomId), interviewId: null,
    };
    allocated.push({ start: slot.start, end: slot.end, ownerId: application.owner_id, interviewerId, roomId });
  }
  return assignments;
}

function scheduleView(campaign, applications) {
  const { settings, assignments, revision, savedRevision } = campaign.scheduleDraft ?? initialDraft;
  const positions = new Map(campaign.departments.flatMap(({ positions }) => positions.map(({ id, name }) => [id, name])));
  const rows = settings ? shortlist(applications).map(app => {
    const assignment = assignments[app.id] ?? null;
    return {
      applicationId: app.id, applicantName: app.details.student.name, positionId: app.position_id,
      positionName: positions.get(app.position_id), status: assignment ? 'proposed' : 'unassigned',
      assignment, reason: assignment ? null : noSlot, conflicts: [],
    };
  }) : [];
  const unassigned = rows.filter(row => row.status === 'unassigned').map(row => row.applicationId);
  const pending = applications.filter(app => app.status === 'submitted').map(app => app.id).sort(compareId);
  const blockers = [];
  if (applicationState(campaignClock(), campaign) !== 'closed') blockers.push({ code: 'applications_open', applicationIds: [] });
  if (pending.length) blockers.push({ code: 'screening_incomplete', applicationIds: pending });
  if (!settings) blockers.push({ code: 'schedule_not_generated', applicationIds: [] });
  if (unassigned.length) blockers.push({ code: 'unassigned', applicationIds: unassigned });
  return {
    campaignId: campaign.id, state: settings ? 'draft' : 'not_generated', revision, savedRevision, settings, rows,
    counts: { proposed: rows.length - unassigned.length, unassigned: unassigned.length, conflict: 0, confirmed: 0 },
    blockers, confirmedAt: null,
  };
}

function notFound() {
  throw new ApiError(404, 'not_found', 'The requested resource was not found.');
}

export async function persistDraft(db, campaignId, draft) {
  await db.query("UPDATE campaigns SET details = jsonb_set(details, '{scheduleDraft}', $2::jsonb) WHERE id = $1", [
    campaignId, JSON.stringify(draft),
  ]);
}

export function schedulingRouter(pool, secret) {
  const router = express.Router({ caseSensitive: true });
  const executive = [authenticate(pool, secret), allowRoles('executive'), validateRequest];

  router.get('/:campaignId/schedule', executive, noBody, async (req, res) => {
    const { rows: [row] } = await pool.query(
      "SELECT c.details, COALESCE((SELECT jsonb_agg(a) FROM applications a WHERE a.campaign_id = c.id), '[]') AS applications FROM campaigns c WHERE c.id = $1",
      [req.params.campaignId]);
    if (!row) notFound();
    res.json(scheduleView(row.details, row.applications));
  });

  router.post('/:campaignId/schedule/generate', executive, jsonBody, async (req, res) => {
    const result = await mutate(pool, async (db, row) => {
      if (!row || row.details.id !== req.params.campaignId) notFound();
      const campaign = row.details;
      if (campaign.locked) throw new ApiError(409, 'campaign_locked', 'The confirmed campaign is read-only.');
      const settings = readSettings(req.body, row.setup.durationMinutes);
      const { rows: applications } = await db.query('SELECT * FROM applications WHERE campaign_id = $1', [campaign.id]);
      const shortlisted = shortlist(applications);
      if (!shortlisted.length) {
        throw new ApiError(409, 'no_shortlisted_applications', 'Shortlist an application before generating a schedule.');
      }
      const { rows: interviewers } = await db.query("SELECT id, name FROM accounts WHERE role = 'interviewer'");
      const { rows: rooms } = await db.query('SELECT id, name FROM rooms');
      const names = rows => new Map(rows.map(({ id, name }) => [id, name]));
      const previous = campaign.scheduleDraft ?? initialDraft;
      const assignments = generateAssignments(shortlisted, row.setup, settings, names(interviewers), names(rooms));
      const draft = { settings, assignments, revision: previous.revision + 1, savedRevision: previous.savedRevision };
      await persistDraft(db, campaign.id, draft);
      return scheduleView({ ...campaign, scheduleDraft: draft }, applications);
    });
    res.json(result);
  });

  router.use((error, req, res, next) => {
    if (!(error instanceof URIError) || error.status !== 400) return next(error);
    const [auth, role] = executive;
    return auth(req, res, () => role(req, res, () => next(new ApiError(
      400, 'validation_failed', 'Check the highlighted fields.', { campaignId: 'Enter a valid resource ID.' },
    ))));
  });
  return router;
}
