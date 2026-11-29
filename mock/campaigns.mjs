import { Fields, conflict, isId, json } from './http.mjs';
import { CAMPAIGN_ID, TIME_ZONE, applicationState, checkUnlocked, normalizedInstant, resourceCampaign, same } from './state.mjs';

const blank = {
  name: '', clubName: '', description: '', instructions: '',
  opensAt: null, closesAt: null, timeZone: TIME_ZONE, departments: [],
};
const textFields = { name: 120, clubName: 120, description: 4000, instructions: 4000 };

function idFor(fields, value, key, existing, seen, allocate) {
  if (value === undefined) return allocate();
  if (!isId(value) || !existing.has(value) || seen.has(value)) {
    fields.add(key, 'Use an existing row ID only once, or omit it for a new row.');
  }
  seen.add(value);
  return value;
}

function parseRows(fields, list, previous, complete, next) {
  const departments = new Set(previous.map(({ id }) => id));
  const positions = new Set(previous.flatMap(({ positions: rows }) => rows.map(({ id }) => id)));
  const seenDepartments = new Set();
  const seenPositions = new Set();
  const min = complete ? 1 : 0;
  return fields.array(list, 'departments', min, 20).map((value, d) => {
    const prefix = 'departments.' + d;
    const row = fields.object(value, ['id', 'name', 'positions'], prefix);
    const id = idFor(fields, row.id, prefix + '.id', departments, seenDepartments, () => 'D' + String(next.department++).padStart(2, '0'));
    const name = fields.text(row.name === undefined ? '' : row.name, prefix + '.name', 100, { min });
    const entries = fields.array(row.positions === undefined ? [] : row.positions, prefix + '.positions', min, 30);
    return { id, name, positions: entries.map((value, p) => {
      const key = prefix + '.positions.' + p;
      const position = fields.object(value, ['id', 'name', 'quota', 'description', 'requirements'], key);
      const id = idFor(fields, position.id, key + '.id', positions, seenPositions, () => 'P' + String(next.position++).padStart(2, '0'));
      const quota = position.quota === undefined ? null : position.quota;
      if (quota !== null || complete) fields.integer(quota, key + '.quota', 1, 100);
      return {
        id,
        name: fields.text(position.name === undefined ? '' : position.name, key + '.name', 100, { min }),
        quota,
        description: fields.text(position.description === undefined ? '' : position.description, key + '.description', 2000, { min }),
        requirements: fields.text(position.requirements === undefined ? '' : position.requirements, key + '.requirements', 2000, { min }),
      };
    }) };
  });
}

function campaignInput(state, body, previous = null, action = 'create') {
  const fields = new Fields();
  const source = fields.object(body, Object.keys(blank));
  if (action === 'patch' && !Object.keys(source).length) fields.add('body', 'Supply at least one campaign field.');
  const prior = action === 'patch' ? previous : blank;
  const complete = action === 'publish' || previous?.status === 'published';
  const next = { ...state.ids };
  const input = {};
  for (const [name, max] of Object.entries(textFields)) {
    input[name] = fields.text(Object.hasOwn(source, name) ? source[name] : prior[name], name, max, { min: complete ? 1 : 0 });
  }
  for (const name of ['opensAt', 'closesAt']) {
    const value = Object.hasOwn(source, name) ? source[name] : prior[name];
    input[name] = normalizedInstant(value);
    if (!input[name] && (value !== null || complete)) fields.add(name, 'Enter a date and time with an explicit offset.');
  }
  if (complete && input.opensAt && input.closesAt && Date.parse(input.closesAt) <= Date.parse(input.opensAt)) {
    fields.add('closesAt', 'Closing must be after opening.');
  }
  input.timeZone = fields.choice(Object.hasOwn(source, 'timeZone') ? source.timeZone : prior.timeZone, 'timeZone', [TIME_ZONE]);
  input.departments = parseRows(fields,
    Object.hasOwn(source, 'departments') ? source.departments : prior.departments,
    previous?.departments ?? [], complete, next);
  fields.check();
  return { input, next };
}

function verifyReferences(state, previous, departments) {
  const keptDepartments = new Set(departments.map(({ id }) => id));
  const keptPositions = new Set(departments.flatMap(({ positions }) => positions.map(({ id }) => id)));
  const used = new Set([
    ...state.applications.map(({ positionId }) => positionId),
    ...state.setup.interviewers.flatMap(({ positionIds }) => positionIds),
  ]);
  const affected = new Set();
  for (const department of previous.departments) {
    for (const position of department.positions) {
      if (!used.has(position.id)) continue;
      if (!keptDepartments.has(department.id)) affected.add(department.id);
      if (!keptPositions.has(position.id)) affected.add(position.id);
    }
  }
  if (affected.size) conflict('campaign_rows_in_use', 'A referenced department or position cannot be removed.', { resourceIds: [...affected].sort() });
}

function campaignView(state, { status, ...campaign }, executive = false) {
  const visible = { ...campaign, applicationState: applicationState(state, { ...campaign, status }) };
  return executive ? { ...visible, status, locked: Boolean(state.schedule.confirmedAt) } : visible;
}

export function publicCampaign({ state }) {
  const campaign = state.campaign;
  return json({ campaign: campaign?.status === 'published' ? campaignView(state, campaign) : null });
}

export function listCampaigns({ state }) {
  return json({ items: state.campaign ? [campaignView(state, state.campaign, true)] : [] });
}

export function getCampaign({ state, params }) {
  return json({ campaign: campaignView(state, resourceCampaign(state, params.campaignId), true) });
}

export function createCampaign({ state, body }) {
  checkUnlocked(state);
  const { input, next } = campaignInput(state, body);
  if (state.campaign) conflict('campaign_exists', 'There is already a campaign.', { campaignId: state.campaign.id });
  state.ids = next;
  state.campaign = { id: CAMPAIGN_ID, ...input, publishedAt: null, closedAt: null, status: 'draft' };
  return json({ campaign: campaignView(state, state.campaign, true) }, 201, {
    Location: '/api/campaigns/' + state.campaign.id,
  });
}

export function updateCampaign({ state, params, body }, publish = false) {
  const previous = resourceCampaign(state, params.campaignId);
  checkUnlocked(state);
  const { input, next } = campaignInput(state, body, previous, publish ? 'publish' : 'patch');
  verifyReferences(state, previous, input.departments);
  if (publish && previous.status === 'published') {
    const current = Object.fromEntries(Object.keys(blank).map((key) => [key, previous[key]]));
    if (!same(current, input)) conflict('campaign_already_published', 'Use Save Changes to update a published campaign.');
    return json({ campaign: campaignView(state, previous, true) });
  }
  state.ids = next;
  state.campaign = {
    ...previous,
    ...input,
    ...(publish ? { publishedAt: state.now, status: 'published' } : {}),
  };
  return json({ campaign: campaignView(state, state.campaign, true) });
}

export function closeCampaign({ state, params }) {
  const campaign = resourceCampaign(state, params.campaignId);
  checkUnlocked(state);
  const phase = applicationState(state, campaign);
  if (phase === 'not_open') conflict('campaign_not_open', 'Applications are not open.');
  if (phase === 'open') campaign.closedAt = state.now;
  return json({ campaign: campaignView(state, campaign, true) });
}
