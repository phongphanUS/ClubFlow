import express from 'express';
import { ApiError, Fields, isId } from '../../shared/validation.mjs';
import { applicationState, validDate } from '../../shared/campaigns.mjs';
import { allowRoles, authenticate } from './auth.js';
import { campaignClock, jsonBody, mutate, noBody, validateRequest } from './campaigns.js';

const noSlot = { code: 'no_eligible_slot', message: 'No eligible slot fits the schedule window.' };
const cleared = { code: 'manually_unassigned', message: 'This application was manually unassigned.' };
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
  const { settings, assignments, revision, savedRevision, confirmedAt = null } = campaign.scheduleDraft ?? initialDraft;
  const positions = new Map(campaign.departments.flatMap(({ positions }) => positions.map(({ id, name }) => [id, name])));
  const eligible = settings ? shortlist(applications) : [];
  const rows = eligible.map(app => {
    const assignment = assignments[app.id] ?? null;
    const conflicts = assignment && !confirmedAt ? findConflicts(app, eligible, assignments) : [];
    return {
      applicationId: app.id, applicantName: app.details.student.name, positionId: app.position_id,
      positionName: positions.get(app.position_id),
      status: confirmedAt ? 'confirmed' : !assignment ? 'unassigned' : conflicts.length ? 'conflict' : 'proposed',
      assignment, reason: assignment ? null : Object.hasOwn(assignments, app.id) ? cleared : noSlot, conflicts,
    };
  });
  const counts = { proposed: 0, unassigned: 0, conflict: 0, confirmed: 0 };
  for (const row of rows) counts[row.status]++;
  return {
    campaignId: campaign.id, state: confirmedAt ? 'confirmed' : settings ? 'draft' : 'not_generated',
    revision, savedRevision, settings, rows, counts,
    blockers: confirmedAt ? [] : scheduleBlockers(campaign, applications, settings, rows), confirmedAt,
  };
}

function findConflicts(app, applications, assignments) {
  const own = assignments[app.id];
  const overlapping = applications.filter(other => {
    const assignment = assignments[other.id];
    return other.id !== app.id && assignment &&
      Date.parse(own.startsAt) < Date.parse(assignment.endsAt) && Date.parse(assignment.startsAt) < Date.parse(own.endsAt);
  });
  return ['applicant', 'interviewer', 'room'].flatMap(type => overlapping
    .filter(other => type === 'applicant' ? app.owner_id === other.owner_id : own[type + 'Id'] === assignments[other.id][type + 'Id'])
    .map(other => ({ type, applicationId: other.id })));
}

function scheduleBlockers(campaign, applications, settings, rows) {
  const pending = applications.filter(app => app.status === 'submitted').map(app => app.id).sort(compareId);
  const blockers = [];
  if (applicationState(campaignClock(), campaign) !== 'closed') blockers.push({ code: 'applications_open', applicationIds: [] });
  if (pending.length) blockers.push({ code: 'screening_incomplete', applicationIds: pending });
  if (!settings) blockers.push({ code: 'schedule_not_generated', applicationIds: [] });
  for (const code of ['unassigned', 'conflict']) {
    const ids = rows.filter(row => row.status === code).map(row => row.applicationId);
    if (ids.length) blockers.push({ code, applicationIds: ids });
  }
  return blockers;
}

function notFound() {
  throw new ApiError(404, 'not_found', 'The requested resource was not found.');
}

function conflict(code, message, details = {}) {
  throw new ApiError(409, code, message, {}, details);
}

function requireUnlocked(campaign) {
  if (campaign.locked) conflict('campaign_locked', 'The confirmed campaign is read-only.');
}

function requireGenerated(draft) {
  if (!draft?.settings) conflict('schedule_not_generated', 'Generate a schedule draft first.');
}

function readRevision(body, editing) {
  const fields = new Fields();
  const input = fields.object(body, editing ? ['revision', 'assignment'] : ['revision']);
  fields.integer(input.revision, 'revision', 1, Number.MAX_SAFE_INTEGER);
  fields.check();
  return input;
}

function requireRevision(draft, requested) {
  if (requested !== draft.revision) {
    conflict('stale_schedule', 'Reload the schedule before trying again.', { currentRevision: draft.revision });
  }
}

async function scheduleSnapshot(db, id) {
  const { rows: [row] } = await db.query(
    "SELECT c.details, COALESCE((SELECT jsonb_agg(a) FROM applications a WHERE a.campaign_id = c.id), '[]') AS applications FROM campaigns c WHERE c.id = $1",
    [id]);
  if (!row) notFound();
  return scheduleView(row.details, row.applications);
}

async function resources(db) {
  const { rows: interviewers } = await db.query("SELECT id, name FROM accounts WHERE role = 'interviewer'");
  const { rows: rooms } = await db.query('SELECT id, name FROM rooms');
  const names = rows => new Map(rows.map(({ id, name }) => [id, name]));
  return { accounts: names(interviewers), rooms: names(rooms) };
}

function validatePlacement(fields, data, application, setup, settings, catalog) {
  const slot = eligibleSlots(setup, settings).find(slot => slot.id === data.slotId);
  const staff = setup.interviewers.find(person => person.interviewerId === data.interviewerId);
  if (!slot || !application.details.availabilitySlotIds.includes(data.slotId)) {
    fields.add('assignment.slotId', 'Use an available club slot within the draft window.');
  }
  if (!staff || !catalog.accounts.has(data.interviewerId) || !staff.positionIds.includes(application.position_id) ||
    !staff.availableSlotIds.includes(data.slotId)) {
    fields.add('assignment.interviewerId', 'Use an interviewer qualified and available for this position and slot.');
  }
  if (!setup.roomIds.includes(data.roomId) || !catalog.rooms.has(data.roomId)) {
    fields.add('assignment.roomId', 'Use a configured room.');
  }
  return slot;
}

function editDraft(draft, input, applications, id, setup, catalog) {
  const application = applications.find(app => app.id === id);
  if (!application) notFound();
  if (application.status !== 'shortlisted') conflict('application_not_shortlisted', 'Only shortlisted applications can be scheduled.');
  let assignment = null;
  if (input !== null) {
    const fields = new Fields();
    const data = fields.object(input, ['slotId', 'interviewerId', 'roomId'], 'assignment');
    const slot = validatePlacement(fields, data, application, setup, draft.settings, catalog);
    fields.check();
    assignment = {
      slotId: slot.id, startsAt: slot.startsAt, endsAt: slot.endsAt, interviewerId: data.interviewerId,
      interviewerName: catalog.accounts.get(data.interviewerId), roomId: data.roomId,
      roomName: catalog.rooms.get(data.roomId), interviewId: null,
    };
  }
  return { ...draft, revision: draft.revision + 1, assignments: { ...draft.assignments, [id]: assignment } };
}

async function confirmDraft(db, campaign, draft, applications, setup) {
  const catalog = await resources(db);
  const assignments = Object.create(null);
  for (const application of shortlist(applications)) {
    if (!Object.hasOwn(draft.assignments, application.id)) continue;
    const assignment = draft.assignments[application.id];
    if (!assignment) {
      assignments[application.id] = null;
      continue;
    }
    const fields = new Fields();
    const slot = validatePlacement(fields, assignment, application, setup, draft.settings, catalog);
    if (!Object.keys(fields.errors).length && slot.startsAt === assignment.startsAt && slot.endsAt === assignment.endsAt) {
      assignments[application.id] = assignment;
    }
  }
  const verified = { ...draft, assignments };
  const { blockers } = scheduleView({ ...campaign, scheduleDraft: verified }, applications);
  if (blockers.length) conflict('confirmation_blocked', 'Resolve the listed blockers before confirming.', { blockers });
  const confirmedInterviews = Object.create(null);
  for (const [applicationId, assignment] of Object.entries(assignments)) {
    assignment.interviewId = 'V-' + applicationId;
    confirmedInterviews[applicationId] = { ...assignment, id: assignment.interviewId };
  }
  const scheduleDraft = { ...verified, confirmedAt: campaignClock().now, revision: draft.revision + 1 };
  const internal = { locked: true, scheduleDraft, confirmedInterviews };
  await db.query('UPDATE campaigns SET details = details || $2::jsonb WHERE id = $1', [campaign.id, JSON.stringify(internal)]);
  return scheduleView({ ...campaign, ...internal }, applications);
}

function scheduleCsv(rows) {
  const fields = ['applicationId', 'applicantName', 'positionName', 'status', 'startsAt', 'endsAt', 'interviewerName', 'roomName'];
  const escape = value => /[,"\r\n]/.test(value) ? '"' + value.replaceAll('"', '""') + '"' : value;
  const values = rows.map(row => fields.map(key => escape(row[key] ?? row.assignment?.[key] ?? '')).join(','));
  return [fields.join(','), ...values].join('\r\n') + '\r\n';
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
    res.json(await scheduleSnapshot(pool, req.params.campaignId));
  });
  router.get('/:campaignId/schedule.csv', executive, noBody, async (req, res) => {
    const result = await scheduleSnapshot(pool, req.params.campaignId);
    requireGenerated(result);
    res.set('Content-Disposition', 'attachment; filename="' + result.campaignId + '-schedule.csv"')
      .type('text/csv').send(scheduleCsv(result.rows));
  });

  router.post('/:campaignId/schedule/generate', executive, jsonBody, async (req, res) => {
    const result = await mutate(pool, async (db, row) => {
      if (!row || row.details.id !== req.params.campaignId) notFound();
      const campaign = row.details;
      requireUnlocked(campaign);
      const settings = readSettings(req.body, row.setup.durationMinutes);
      const { rows: applications } = await db.query('SELECT * FROM applications WHERE campaign_id = $1', [campaign.id]);
      const shortlisted = shortlist(applications);
      if (!shortlisted.length) {
        throw new ApiError(409, 'no_shortlisted_applications', 'Shortlist an application before generating a schedule.');
      }
      const catalog = await resources(db);
      const previous = campaign.scheduleDraft ?? initialDraft;
      const assignments = generateAssignments(shortlisted, row.setup, settings, catalog.accounts, catalog.rooms);
      const draft = { settings, assignments, revision: previous.revision + 1, savedRevision: previous.savedRevision };
      await persistDraft(db, campaign.id, draft);
      return scheduleView({ ...campaign, scheduleDraft: draft }, applications);
    });
    res.json(result);
  });

  function changeDraft(action) {
    return async (req, res) => {
      if (action === 'edit' && !isId(req.params.applicationId)) throw new ApiError(400, 'validation_failed', 'Check the highlighted fields.',
        { applicationId: 'Enter a valid resource ID.' });
      const result = await mutate(pool, async (db, row) => {
        if (!row || row.details.id !== req.params.campaignId) notFound();
        const campaign = row.details;
        const draft = campaign.scheduleDraft;
        if (action !== 'confirm' || !draft?.confirmedAt) requireUnlocked(campaign);
        requireGenerated(draft);
        const input = readRevision(req.body, action === 'edit');
        if (!draft.confirmedAt || input.revision !== draft.revision - 1) requireRevision(draft, input.revision);
        const { rows: applications } = await db.query('SELECT * FROM applications WHERE campaign_id = $1', [campaign.id]);
        if (draft.confirmedAt) return scheduleView(campaign, applications);
        if (action === 'confirm') return confirmDraft(db, campaign, draft, applications, row.setup);
        const next = action === 'save' ? { ...draft, savedRevision: draft.revision }
          : editDraft(draft, input.assignment, applications, req.params.applicationId, row.setup, await resources(db));
        await persistDraft(db, campaign.id, next);
        return scheduleView({ ...campaign, scheduleDraft: next }, applications);
      });
      res.json(result);
    };
  }
  router.patch('/:campaignId/schedule/assignments/:applicationId', executive, jsonBody, changeDraft('edit'));
  router.put('/:campaignId/schedule/draft', executive, jsonBody, changeDraft('save'));
  router.post('/:campaignId/schedule/confirm', executive, jsonBody, changeDraft('confirm'));

  router.use((error, req, res, next) => {
    if (!(error instanceof URIError) || error.status !== 400) return next(error);
    const [auth, role] = executive;
    const parts = req.path.split('/');
    let field = 'campaignId';
    try { decodeURIComponent(parts[1]); if (parts[3] === 'assignments') field = 'applicationId'; } catch { /* malformed campaign ID */ }
    return auth(req, res, () => role(req, res, () => next(new ApiError(
      400, 'validation_failed', 'Check the highlighted fields.', { [field]: 'Enter a valid resource ID.' },
    ))));
  });
  return router;
}
