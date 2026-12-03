import { ApiError, Fields, isId } from './validation.mjs';

export const CAMPAIGN_ID = 'CF-2026';
export const TIME_ZONE = 'Asia/Ho_Chi_Minh';

export const blank = {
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

export function campaignInput(state, body, previous = null, action = 'create') {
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

export function verifyReferences(state, previous, departments) {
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
  if (affected.size) throw new ApiError(409, 'campaign_rows_in_use', 'A referenced department or position cannot be removed.', {}, { resourceIds: [...affected].sort() });
}

export function applicationState(state, campaign) {
  if (campaign.status !== 'published' || Date.parse(state.now) < Date.parse(campaign.opensAt)) return 'not_open';
  const deadline = Math.min(Date.parse(campaign.closesAt), campaign.closedAt ? Date.parse(campaign.closedAt) : Infinity);
  return Date.parse(state.now) >= deadline ? 'closed' : 'open';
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
