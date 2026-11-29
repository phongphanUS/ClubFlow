import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { ApiError, Fields, authenticationRequired, conflict, isEmail, json, notFound } from './http.mjs';

export const CAMPAIGN_ID = 'CF-2026';
export const TIME_ZONE = 'Asia/Ho_Chi_Minh';
export const DURATIONS = [15, 20, 30];
const seed = JSON.parse(readFileSync(new URL('./data/seed.json', import.meta.url), 'utf8'));
export const cvPreview = readFileSync(new URL('./data/sample-cv.pdf', import.meta.url));

export const compareId = (a, b) => a < b ? -1 : a > b ? 1 : 0;
export const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
export const positionsFor = (campaign) => campaign.departments.flatMap(({ positions }) => positions);
export const option = ({ id, name }) => ({ id, name });

export function createState(scenario) {
  const live = scenario === 'live-demo';
  return {
    now: seed.now,
    campaign: live ? null : structuredClone(seed.campaign),
    accounts: structuredClone(seed.accounts),
    rooms: structuredClone(seed.rooms),
    setup: live ? { durationMinutes: 20, slots: [], interviewers: [], roomIds: [] } : structuredClone(seed.setup),
    applications: live ? [] : structuredClone(seed.applications),
    assessments: new Map(),
    results: new Map(),
    notifications: new Map(),
    schedule: { revision: 0, savedRevision: null, settings: null, assignments: new Map(), confirmedAt: null },
    ids: { department: live ? 1 : 2, position: 1, slot: live ? 1 : 3, application: live ? 1 : 3 },
  };
}

export function resourceCampaign(state, id) {
  if (!state.campaign || state.campaign.id !== id) notFound();
  return state.campaign;
}

export function publishedCampaign(state, id) {
  const campaign = resourceCampaign(state, id);
  if (campaign.status !== 'published') notFound();
  return campaign;
}

export function applicationState(state, campaign) {
  if (campaign.status !== 'published' || Date.parse(state.now) < Date.parse(campaign.opensAt)) return 'not_open';
  const deadline = Math.min(Date.parse(campaign.closesAt), campaign.closedAt ? Date.parse(campaign.closedAt) : Infinity);
  return Date.parse(state.now) >= deadline ? 'closed' : 'open';
}

export function checkUnlocked(state) {
  if (state.schedule.confirmedAt) conflict('campaign_locked', 'The confirmed campaign is read-only.');
}

export function interviewerOptions(state) {
  return state.accounts.filter(({ role }) => role === 'interviewer').map(option);
}

function userView({ id, name, email, role }) {
  return { id, name, email, role };
}

// The credentials and token namespace are exclusively for the local, fictional PA3 fixture.
function tokenFor(user) {
  return createHash('sha256').update('clubflow-pa3-demo:' + user.id).digest('hex');
}

export function authUser(state, authorization) {
  const token = authorization?.match(/^Bearer ([a-f0-9]{64})$/i)?.[1];
  const account = token && state.accounts.find((item) => tokenFor(item) === token);
  if (!account) authenticationRequired();
  return userView(account);
}

export function login({ state, body }) {
  const fields = new Fields();
  const input = fields.object(body, ['email', 'password']);
  const identifier = fields.text(input.email, 'email', 254, { min: 1 }).toLowerCase();
  if (!isEmail(identifier) && !/^\d$/.test(identifier)) {
    fields.add('email', 'Enter an email address or a one-digit demo ID.');
  }
  const password = fields.text(input.password, 'password', 128, { min: 1, trim: false });
  fields.check();
  const account = state.accounts.find(({ email, password: emailPassword, demoLogin }) =>
    (email === identifier && emailPassword === password) ||
    (demoLogin?.id === identifier && demoLogin.password === password));
  if (!account) throw new ApiError(401, 'invalid_credentials', 'Email or password is incorrect.');
  return json({ token: tokenFor(account), user: userView(account) });
}

export function validDate(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
}

export function normalizedInstant(value) {
  if (typeof value !== 'string') return null;
  const input = value.trim();
  if (!/^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d{1,3})?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/.test(input) ||
    !validDate(input.slice(0, 10))) return null;
  const instant = Date.parse(input);
  if (!Number.isFinite(instant)) return null;
  return new Date(instant + 7 * 60 * 60 * 1000).toISOString().replace(/(?:\.000)?Z$/, '+07:00');
}
