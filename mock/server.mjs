import { createServer } from 'node:http';
import { setTimeout as wait } from 'node:timers/promises';
import { ApiError, bodyFor, forbid, internalError, invalid, isId, json, notFound, queryFields, send } from './http.mjs';
import { authUser, createState, login } from './state.mjs';
import { closeCampaign, createCampaign, getCampaign, listCampaigns, publicCampaign, updateCampaign } from './campaigns.mjs';
import { applicationSlots, readSetup, writeSetup } from './interview-setup.mjs';
import { exportApplications, getApplication, getCv, listApplications, screenApplication, submitApplication } from './applications.mjs';
import { confirmSchedule, editSchedule, exportSchedule, generateSchedule, getSchedule, saveSchedule } from './scheduling.mjs';
import { listInterviews, listNotifications, publishResult, recordResult, submitAssessment } from './interviews.mjs';

function route(method, template, roles, handle, body, query) {
  const names = [];
  const source = template.split('/').map((segment) => {
    if (segment.startsWith('{')) {
      names.push(segment.slice(1, -1));
      return '([^/]+)';
    }
    return segment.replace(/\./g, '\\.');
  }).join('/');
  return { method, match: new RegExp('^' + source + '$'), names, roles, handle, body, query };
}

const campaign = '/api/campaigns/{campaignId}';
const application = '/api/applications/{applicationId}';
const schedule = campaign + '/schedule';
const paging = ['page', 'pageSize'];
const listFilters = ['q', 'positionId', 'status', 'sort', 'order'];
const exec = ['executive'];
const applicant = ['applicant'];
const interviewer = ['interviewer'];
const auth = [...exec, ...applicant, ...interviewer];

const routes = [
  route('GET', '/api/campaigns/current', null, publicCampaign),
  route('POST', '/api/auth/login', null, login, 'json'),
  route('GET', '/api/auth/me', auth, ({ user }) => json({ user })),
  route('GET', '/api/campaigns', exec, listCampaigns),
  route('POST', '/api/campaigns', exec, createCampaign, 'json'),
  route('GET', campaign, exec, getCampaign),
  route('PATCH', campaign, exec, updateCampaign, 'json'),
  route('POST', campaign + '/publish', exec, (request) => updateCampaign(request, true), 'json'),
  route('POST', campaign + '/close', exec, closeCampaign),
  route('GET', campaign + '/interview-setup', exec, readSetup),
  route('PUT', campaign + '/interview-setup', exec, writeSetup, 'json'),
  route('GET', campaign + '/application-slots', applicant, applicationSlots),
  route('POST', campaign + '/applications', applicant, submitApplication, 'form'),
  route('GET', campaign + '/applications', [...exec, ...applicant], listApplications, null,
    (user) => user.role === 'executive' ? [...paging, ...listFilters] : paging),
  route('GET', application, [...exec, ...applicant], getApplication),
  route('GET', application + '/cv', [...exec, ...interviewer], getCv),
  route('PATCH', application + '/screening', exec, screenApplication, 'json'),
  route('GET', campaign + '/applications.csv', exec, exportApplications, null, () => listFilters),
  route('GET', schedule, exec, getSchedule),
  route('POST', schedule + '/generate', exec, generateSchedule, 'json'),
  route('PATCH', schedule + '/assignments/{applicationId}', exec, editSchedule, 'json'),
  route('PUT', schedule + '/draft', exec, saveSchedule, 'json'),
  route('GET', campaign + '/schedule.csv', exec, exportSchedule),
  route('POST', schedule + '/confirm', exec, confirmSchedule, 'json'),
  route('GET', '/api/me/interviews', interviewer, listInterviews),
  route('POST', '/api/interviews/{interviewId}/assessment', interviewer, submitAssessment, 'json'),
  route('PUT', application + '/result', exec, recordResult, 'json'),
  route('POST', application + '/result/publish', exec, publishResult),
  route('GET', '/api/me/notifications', applicant, listNotifications),
];

const mode = process.env.MOCK_MODE ?? 'normal';
const scenario = process.env.MOCK_SCENARIO ?? 'standard';
const port = Number(process.env.PORT ?? '3001');
if (!['normal', 'slow', 'error', 'empty'].includes(mode)) throw new Error('Unknown MOCK_MODE: ' + mode);
if (!['standard', 'live-demo'].includes(scenario)) throw new Error('Unknown MOCK_SCENARIO: ' + scenario);
if (!Number.isInteger(port) || port < 0 || port > 65535) throw new Error('PORT must be an integer from 0 to 65535.');
const state = createState(scenario);

function idFromPath(segment, name) {
  let id;
  try {
    id = decodeURIComponent(segment);
  } catch {
    invalid({ [name]: 'Enter a valid resource ID.' });
  }
  if (!isId(id)) invalid({ [name]: 'Enter a valid resource ID.' });
  return id;
}

async function dispatch(request, url) {
  const matched = routes.find(({ method, match }) => method === request.method && match.test(url.pathname));
  if (!matched) notFound();
  if (mode === 'error' && matched.handle !== login) throw internalError();
  const user = matched.roles ? authUser(state, request.headers.authorization) : null;
  if (matched.roles && !matched.roles.includes(user.role)) forbid();
  const values = url.pathname.match(matched.match).slice(1);
  const params = Object.fromEntries(matched.names.map((name, i) => [name, idFromPath(values[i], name)]));
  const query = queryFields(url.searchParams, matched.query?.(user) ?? []);
  const body = await bodyFor(request, matched.body);
  return matched.handle({ state, mode, params, query, body, user });
}

const server = createServer(async (request, response) => {
  let url;
  let result;
  try {
    try {
      url = new URL(request.url, 'http://localhost');
    } catch {
      invalid({ path: 'Enter a valid request path.' });
    }
    await wait(mode === 'slow' ? 2000 : 150);
    result = await dispatch(request, url);
  } catch (error) {
    const handled = error instanceof ApiError ? error : internalError();
    if (!(error instanceof ApiError)) console.error(error);
    result = json(handled.body, handled.status);
  }
  send(response, result, mode);
  console.log(request.method + ' ' + (url?.pathname ?? '<invalid-path>') + ' ' + result.status);
});

server.listen(port, '127.0.0.1', () => {
  console.log('ClubFlow mock listening on http://127.0.0.1:' + server.address().port + ' (' + mode + ', ' + scenario + ').');
});
