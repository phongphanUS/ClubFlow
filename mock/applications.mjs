import { Fields, MAX_CV_BYTES, conflict, csv, file, invalid, isEmail, json, notFound } from './http.mjs';
import { confirmedAssignment, interviewView, screenChanged } from './scheduling.mjs';
import { applicationState, checkUnlocked, compareId, cvPreview, positionsFor, publishedCampaign, resourceCampaign } from './state.mjs';

const statuses = ['submitted', 'shortlisted', 'rejected'];
const sortFields = ['submittedAt', 'applicantName', 'positionName'];
const formFields = ['studentName', 'studentId', 'email', 'phone', 'positionId', 'motivation', 'availabilitySlotIds', 'cv'];

export function applicationRecord(state, id) {
  const record = state.applications.find((item) => item.id === id);
  if (!record) notFound();
  return record;
}

function summary(state, record) {
  const { id, campaignId, positionId, student, submittedAt, screeningStatus } = record;
  const assignment = confirmedAssignment(state, id);
  const outcome = state.results.get(id);
  return {
    id,
    campaignId,
    positionId,
    positionName: positionsFor(state.campaign).find((item) => item.id === positionId).name,
    applicantName: student.name,
    submittedAt,
    screeningStatus,
    interview: assignment ? interviewView(assignment) : null,
    result: outcome?.publishedAt ? { decision: outcome.decision, publishedAt: outcome.publishedAt } : null,
  };
}

function detail(state, record, executive = false) {
  const { student, motivation, availabilitySlotIds, cv, internalNote } = record;
  const common = { summary: summary(state, record), student, motivation, availabilitySlotIds, cv };
  if (!executive) return common;
  const interview = common.summary.interview;
  return {
    ...common,
    internalNote,
    assessment: interview ? state.assessments.get(interview.id) ?? null : null,
    resultDraft: state.results.get(record.id) ?? null,
  };
}

function checkAccepting(state, campaign) {
  const phase = applicationState(state, campaign);
  if (phase === 'closed') conflict('applications_closed', 'Applications are closed.');
  if (phase === 'not_open') conflict('applications_not_open', 'Applications are not open.');
}

async function fieldsFrom(form, campaign, setup) {
  const fields = new Fields();
  for (const key of new Set(form.keys())) {
    if (!formFields.includes(key)) fields.add(key, 'Unexpected form field.');
    if (key !== 'availabilitySlotIds' && form.getAll(key).length !== 1) fields.add(key, 'Supply this field once.');
  }
  const student = {
    name: fields.text(form.get('studentName'), 'studentName', 120, { min: 1 }),
    studentId: fields.text(form.get('studentId'), 'studentId', 32, { min: 1, test: (text) => /^[\w-]+$/.test(text) }),
    email: fields.text(form.get('email'), 'email', 254, { min: 1, test: isEmail }),
    phone: fields.text(form.get('phone'), 'phone', 25, { min: 7, test: (text) => /^[+()\d -]+$/.test(text) && text.replace(/\D/g, '').length >= 7 }),
  };
  const positionId = fields.choice(form.get('positionId'), 'positionId', positionsFor(campaign).map(({ id }) => id));
  const motivation = fields.text(form.get('motivation'), 'motivation', Infinity, {
    min: 1, test: (text) => text.split(/\s+/u).length <= 300,
  });
  const availabilitySlotIds = fields.ids(form.getAll('availabilitySlotIds'), 'availabilitySlotIds', 1, 240, new Set(setup.slots.map(({ id }) => id)));
  const cv = form.get('cv');
  if (!cv || typeof cv === 'string' || cv.type !== 'application/pdf' || cv.size < 1 || cv.size > MAX_CV_BYTES ||
      typeof cv.name !== 'string' || Array.from(cv.name).length > 120 || !/^[^/\\\u0000-\u001f\u007f"]+\.pdf$/i.test(cv.name) ||
      Buffer.from(await cv.slice(0, 5).arrayBuffer()).toString('ascii') !== '%PDF-') {
    fields.add('cv', 'Attach a PDF of at most 5 MiB with a safe filename.');
  }
  fields.check();
  return { student, positionId, motivation, availabilitySlotIds, cv: { fileName: cv.name, sizeBytes: cv.size } };
}

export async function submitApplication({ state, params, body, user }) {
  const campaign = publishedCampaign(state, params.campaignId);
  checkAccepting(state, campaign);
  const setup = state.setup;
  const fields = await fieldsFrom(body, campaign, setup);
  const latest = publishedCampaign(state, params.campaignId);
  checkAccepting(state, latest);
  // Revalidate against the current choices if an Executive edited them while the upload was read.
  if (!positionsFor(latest).some(({ id }) => id === fields.positionId)) {
    invalid({ positionId: 'Update your selection from the current options.' });
  }
  if (!fields.availabilitySlotIds.every((id) => state.setup.slots.some((slot) => slot.id === id))) {
    invalid({ availabilitySlotIds: 'Update your selection from the current options.' });
  }
  const duplicate = state.applications.find((item) => item.applicantId === user.id && item.positionId === fields.positionId);
  if (duplicate) conflict('duplicate_application', 'You already applied for this position.', { applicationId: duplicate.id });
  const id = 'A' + String(state.ids.application++).padStart(2, '0');
  const record = {
    id, campaignId: latest.id, applicantId: user.id, submittedAt: state.now,
    screeningStatus: 'submitted', internalNote: '', ...fields,
  };
  state.applications.push(record);
  return json({ application: detail(state, record) }, 201, { Location: '/api/applications/' + id });
}

function positiveQuery(fields, value, key, fallback, max = Number.MAX_SAFE_INTEGER) {
  if (value === undefined) return fallback;
  const number = /^\d+$/.test(value) ? Number(value) : NaN;
  return fields.integer(number, key, 1, max);
}

function selectedRows(state, campaign, records, query) {
  const fields = new Fields();
  const term = query.q === undefined ? '' : fields.text(query.q, 'q', 100).toLowerCase();
  const position = query.positionId && fields.choice(query.positionId, 'positionId', positionsFor(campaign).map(({ id }) => id));
  if (Object.hasOwn(query, 'positionId') && !query.positionId) fields.add('positionId', 'Select a campaign position.');
  const status = query.status === undefined ? undefined : fields.choice(query.status, 'status', statuses);
  const sort = fields.choice(query.sort ?? 'submittedAt', 'sort', sortFields);
  const order = fields.choice(query.order ?? 'desc', 'order', ['asc', 'desc']);
  const page = positiveQuery(fields, query.page, 'page', 1);
  const pageSize = positiveQuery(fields, query.pageSize, 'pageSize', 20, 100);
  fields.check();
  const items = records.map((record) => summary(state, record))
    .filter((row) => (!position || row.positionId === position) && (!status || row.screeningStatus === status))
    .filter((row) => !term || [row.applicantName, row.id, row.positionName].some((value) => value.toLowerCase().includes(term)))
    .sort((a, b) => {
      const difference = sort === 'submittedAt' ? Date.parse(a[sort]) - Date.parse(b[sort])
        : a[sort].localeCompare(b[sort], 'vi', { sensitivity: 'base' });
      return (order === 'desc' ? -difference : difference) || compareId(a.id, b.id);
    });
  return { items, page, pageSize };
}

export function listApplications({ state, params, query, user }) {
  const executive = user.role === 'executive';
  const campaign = executive ? resourceCampaign(state, params.campaignId) : publishedCampaign(state, params.campaignId);
  const records = executive ? state.applications : state.applications.filter(({ applicantId }) => applicantId === user.id);
  const { items, page, pageSize } = selectedRows(state, campaign, records, query);
  const start = (page - 1) * pageSize;
  const pagination = { page, pageSize, totalItems: items.length };
  const result = { items: items.slice(start, start + pageSize), pagination };
  if (executive) {
    const statistics = { total: records.length, submitted: 0, shortlisted: 0, rejected: 0 };
    for (const record of records) statistics[record.screeningStatus]++;
    result.statistics = statistics;
  }
  return json(result);
}

export function getApplication({ state, params, user }) {
  const record = applicationRecord(state, params.applicationId);
  if (user.role === 'applicant' && user.id !== record.applicantId) notFound();
  return json({ application: detail(state, record, user.role === 'executive') });
}

export function getCv({ state, params, user }) {
  const record = applicationRecord(state, params.applicationId);
  const assigned = confirmedAssignment(state, record.id);
  if (user.role === 'interviewer' && assigned?.interviewerId !== user.id) notFound();
  const name = record.cv.fileName;
  const fallback = name.replace(/[^\x20-\x7e]/g, '_');
  const attachment = 'inline; filename="' + fallback + '"' +
    (name === fallback ? '' : "; filename*=UTF-8''" + encodeURIComponent(name).replace(/['()*]/g, (char) => '%' + char.charCodeAt(0).toString(16)));
  return file(cvPreview, { 'Content-Type': 'application/pdf', 'Content-Disposition': attachment, 'Cache-Control': 'no-store' });
}

export function screenApplication({ state, params, body }) {
  const record = applicationRecord(state, params.applicationId);
  checkUnlocked(state);
  const fields = new Fields();
  const input = fields.object(body, ['screeningStatus', 'internalNote']);
  if (!Object.keys(input).length) fields.add('body', 'Supply a decision or an internal note.');
  const status = Object.hasOwn(input, 'screeningStatus')
    ? fields.choice(input.screeningStatus, 'screeningStatus', ['shortlisted', 'rejected']) : record.screeningStatus;
  const note = Object.hasOwn(input, 'internalNote') ? fields.text(input.internalNote, 'internalNote', 2000) : record.internalNote;
  fields.check();
  const oldStatus = record.screeningStatus;
  record.screeningStatus = status;
  record.internalNote = note;
  screenChanged(state, record, oldStatus);
  return json({ application: detail(state, record, true) });
}

export function exportApplications({ state, params, query, mode }) {
  const campaign = resourceCampaign(state, params.campaignId);
  const { items } = selectedRows(state, campaign, state.applications, query);
  const headings = ['id', 'applicantName', 'positionName', 'submittedAt', 'screeningStatus'];
  const rows = mode === 'empty' ? [] : items.map((item) => headings.map((key) => item[key]));
  return csv(headings, rows, campaign.id + '-applications.csv');
}
