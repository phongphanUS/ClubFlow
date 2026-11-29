import { Fields, conflict, csv, isId, json, notFound } from './http.mjs';
import { applicationState, checkUnlocked, compareId, positionsFor, resourceCampaign, validDate } from './state.mjs';

const noSlot = { code: 'no_eligible_slot', message: 'No eligible slot fits the schedule window.' };
const cleared = { code: 'manually_unassigned', message: 'This application was manually unassigned.' };
const types = ['applicant', 'interviewer', 'room'];
const timePattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

const overlaps = (a, b) => Date.parse(a.startsAt) < Date.parse(b.endsAt) &&
  Date.parse(b.startsAt) < Date.parse(a.endsAt);

function collisionTypes(a, b) {
  if (!a.assignment || !b.assignment || !overlaps(a.assignment, b.assignment)) return [];
  return types.filter((type) => {
    if (type === 'applicant') return a.application.applicantId === b.application.applicantId;
    return a.assignment[type + 'Id'] === b.assignment[type + 'Id'];
  });
}

function shortlist(state) {
  return state.applications.filter(({ screeningStatus }) => screeningStatus === 'shortlisted')
    .sort((a, b) => compareId(a.id, b.id));
}

function positionName(campaign, id) {
  return positionsFor(campaign).find((position) => position.id === id).name;
}

function assignmentFor(state, slot, interviewerId, roomId, interviewId = null) {
  return {
    slotId: slot.id,
    startsAt: slot.startsAt,
    endsAt: slot.endsAt,
    interviewerId,
    interviewerName: state.accounts.find(({ id }) => id === interviewerId).name,
    roomId,
    roomName: state.rooms.find(({ id }) => id === roomId).name,
    interviewId,
  };
}

function slotInside(slot, settings) {
  const start = Date.parse(settings.date + 'T' + settings.startTime + ':00+07:00');
  const end = Date.parse(settings.date + 'T' + settings.endTime + ':00+07:00');
  return Date.parse(slot.startsAt) >= start && Date.parse(slot.endsAt) <= end;
}

function formRow(row, all, campaign, confirmed) {
  const { application, assignment, reason } = row;
  const conflicts = types.flatMap((type) => all
    .filter((other) => other !== row && collisionTypes(row, other).includes(type))
    .map(({ application }) => ({ type, applicationId: application.id })));
  const status = confirmed ? 'confirmed' : !assignment ? 'unassigned' : conflicts.length ? 'conflict' : 'proposed';
  return {
    applicationId: application.id,
    applicantName: application.student.name,
    positionId: application.positionId,
    positionName: positionName(campaign, application.positionId),
    status,
    assignment,
    reason,
    conflicts,
  };
}

function scheduleBlockers(state, campaign, rows) {
  const blockers = [];
  if (applicationState(state, campaign) !== 'closed') blockers.push({ code: 'applications_open', applicationIds: [] });
  const pending = state.applications.filter(({ screeningStatus }) => screeningStatus === 'submitted').map(({ id }) => id).sort(compareId);
  if (pending.length) blockers.push({ code: 'screening_incomplete', applicationIds: pending });
  if (!state.schedule.settings) blockers.push({ code: 'schedule_not_generated', applicationIds: [] });
  for (const code of ['unassigned', 'conflict']) {
    const applicationIds = rows.filter(({ status }) => status === code).map(({ applicationId }) => applicationId);
    if (applicationIds.length) blockers.push({ code, applicationIds });
  }
  return blockers;
}

function scheduleView(state, campaign) {
  const { settings, revision, savedRevision, confirmedAt, assignments } = state.schedule;
  const entries = settings ? shortlist(state).map((application) => ({
    application,
    ...(assignments.get(application.id) ?? { assignment: null, reason: noSlot }),
  })) : [];
  const rows = entries.map((entry) => formRow(entry, entries, campaign, Boolean(confirmedAt)));
  const counts = { proposed: 0, unassigned: 0, conflict: 0, confirmed: 0 };
  for (const row of rows) counts[row.status]++;
  return {
    campaignId: campaign.id,
    state: confirmedAt ? 'confirmed' : settings ? 'draft' : 'not_generated',
    revision,
    savedRevision,
    settings,
    rows,
    counts,
    blockers: confirmedAt ? [] : scheduleBlockers(state, campaign, rows),
    confirmedAt,
  };
}

export function confirmedAssignment(state, applicationId) {
  return state.schedule.confirmedAt ? state.schedule.assignments.get(applicationId)?.assignment ?? null : null;
}

export function interviewView({ interviewId: id, startsAt, endsAt, roomId, roomName }) {
  return { id, startsAt, endsAt, roomId, roomName };
}

export function screenChanged(state, application, oldStatus) {
  if (!state.schedule.settings || application.screeningStatus === oldStatus) return;
  state.schedule.revision++;
  if (application.screeningStatus !== 'shortlisted') state.schedule.assignments.delete(application.id);
}

export function getSchedule({ state, params }) {
  return json(scheduleView(state, resourceCampaign(state, params.campaignId)));
}

function readSettings(body, duration) {
  const fields = new Fields();
  const input = fields.object(body, ['date', 'startTime', 'endTime', 'durationMinutes']);
  if (!validDate(input.date)) fields.add('date', 'Enter a valid local date.');
  const start = fields.text(input.startTime, 'startTime', 5, { min: 5, test: (v) => timePattern.test(v) });
  const end = fields.text(input.endTime, 'endTime', 5, { min: 5, test: (v) => timePattern.test(v) });
  if (input.durationMinutes !== duration) fields.add('durationMinutes', 'Use the campaign slot duration.');
  if (validDate(input.date) && timePattern.test(start) && timePattern.test(end)) {
    const minutes = (time) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
    if (minutes(end) - minutes(start) < duration) fields.add('endTime', 'End after at least one full slot.');
  }
  fields.check();
  return { date: input.date, startTime: start, endTime: end, durationMinutes: duration };
}

function generateAssignments(state, shortlistEntries, settings) {
  const entries = [];
  const slots = state.setup.slots.filter((slot) => slotInside(slot, settings));
  const roomIds = [...state.setup.roomIds].sort(compareId);
  for (const application of shortlistEntries) {
    let assignment = null;
    const eligible = state.setup.interviewers.filter((staff) => staff.positionIds.includes(application.positionId))
      .sort((a, b) => compareId(a.interviewerId, b.interviewerId));
    slotSearch: for (const slot of slots) {
      if (!application.availabilitySlotIds.includes(slot.id)) continue;
      for (const interviewer of eligible) {
        if (!interviewer.availableSlotIds.includes(slot.id)) continue;
        for (const roomId of roomIds) {
          const candidate = assignmentFor(state, slot, interviewer.interviewerId, roomId);
          if (entries.some((entry) => collisionTypes({ application, assignment: candidate }, entry).length)) continue;
          assignment = candidate;
          break slotSearch;
        }
      }
    }
    entries.push({ application, assignment, reason: assignment ? null : noSlot });
  }
  return new Map(entries.map(({ application, ...entry }) => [application.id, entry]));
}

export function generateSchedule({ state, params, body }) {
  const campaign = resourceCampaign(state, params.campaignId);
  checkUnlocked(state);
  const settings = readSettings(body, state.setup.durationMinutes);
  const entries = shortlist(state);
  if (!entries.length) conflict('no_shortlisted_applications', 'Shortlist an application before generating a schedule.');
  state.schedule.assignments = generateAssignments(state, entries, settings);
  state.schedule.settings = settings;
  state.schedule.revision++;
  return json(scheduleView(state, campaign));
}

function requireGenerated(schedule) {
  if (!schedule.settings) conflict('schedule_not_generated', 'Generate a schedule draft first.');
}

function requireRevision(schedule, revision) {
  if (schedule.revision !== revision) {
    conflict('stale_schedule', 'Reload the schedule before trying again.', { currentRevision: schedule.revision });
  }
}

function readRevision(body, extras = []) {
  const fields = new Fields();
  const input = fields.object(body, ['revision', ...extras]);
  const revision = fields.integer(input.revision, 'revision', 1, Number.MAX_SAFE_INTEGER);
  fields.check();
  return { input, revision };
}

function readAssignment(state, input, application) {
  if (input === null) return null;
  const fields = new Fields();
  const data = fields.object(input, ['slotId', 'interviewerId', 'roomId'], 'assignment');
  const slot = state.setup.slots.find(({ id }) => isId(data.slotId) && id === data.slotId);
  if (!slot || !slotInside(slot, state.schedule.settings) || !application.availabilitySlotIds.includes(data.slotId)) {
    fields.add('assignment.slotId', 'Use an available club slot within the draft window.');
  }
  const staff = state.setup.interviewers.find(({ interviewerId }) => interviewerId === data.interviewerId);
  if (!staff || !staff.positionIds.includes(application.positionId) || !staff.availableSlotIds.includes(data.slotId)) {
    fields.add('assignment.interviewerId', 'Use an interviewer qualified and available for this position and slot.');
  }
  if (!state.setup.roomIds.includes(data.roomId)) fields.add('assignment.roomId', 'Use a configured room.');
  fields.check();
  return assignmentFor(state, slot, staff.interviewerId, data.roomId);
}

export function editSchedule({ state, params, body }) {
  const campaign = resourceCampaign(state, params.campaignId);
  checkUnlocked(state);
  requireGenerated(state.schedule);
  const { input, revision } = readRevision(body, ['assignment']);
  requireRevision(state.schedule, revision);
  const app = state.applications.find(({ id }) => id === params.applicationId);
  if (!app) notFound();
  if (app.screeningStatus !== 'shortlisted') conflict('application_not_shortlisted', 'Only shortlisted applications can be scheduled.');
  const assignment = readAssignment(state, input.assignment, app);
  state.schedule.assignments.set(app.id, { assignment, reason: assignment ? null : cleared });
  state.schedule.revision++;
  return json(scheduleView(state, campaign));
}

export function saveSchedule({ state, params, body }) {
  const campaign = resourceCampaign(state, params.campaignId);
  checkUnlocked(state);
  requireGenerated(state.schedule);
  const { revision } = readRevision(body);
  requireRevision(state.schedule, revision);
  state.schedule.savedRevision = revision;
  return json(scheduleView(state, campaign));
}

export function confirmSchedule({ state, params, body }) {
  const campaign = resourceCampaign(state, params.campaignId);
  const schedule = state.schedule;
  requireGenerated(schedule);
  const { revision } = readRevision(body);
  if (schedule.confirmedAt) {
    if (revision !== schedule.revision - 1) requireRevision(schedule, revision);
    return json(scheduleView(state, campaign));
  }
  requireRevision(schedule, revision);
  const { blockers } = scheduleView(state, campaign);
  if (blockers.length) conflict('confirmation_blocked', 'Resolve the listed blockers before confirming.', { blockers });
  for (const [id, { assignment }] of schedule.assignments) assignment.interviewId = 'V-' + id;
  schedule.confirmedAt = state.now;
  schedule.revision++;
  return json(scheduleView(state, campaign));
}

export function exportSchedule({ state, params, mode }) {
  const campaign = resourceCampaign(state, params.campaignId);
  requireGenerated(state.schedule);
  const headings = ['applicationId', 'applicantName', 'positionName', 'status', 'startsAt', 'endsAt', 'interviewerName', 'roomName'];
  const rows = mode === 'empty' ? [] : scheduleView(state, campaign).rows.map((row) => [
    row.applicationId, row.applicantName, row.positionName, row.status,
    row.assignment?.startsAt, row.assignment?.endsAt, row.assignment?.interviewerName, row.assignment?.roomName,
  ]);
  return csv(headings, rows, campaign.id + '-schedule.csv');
}
