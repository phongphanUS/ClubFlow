import { Buffer } from 'node:buffer';

export const MAX_CV_BYTES = 5 * 1024 * 1024;
export const isId = (value) => typeof value === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(value);
export const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

export class ApiError extends Error {
  constructor(status, code, message, fieldErrors = {}, details = {}) {
    super(message);
    this.status = status;
    this.body = { code, message, fieldErrors, details };
  }
}

export function invalid(fieldErrors) {
  throw new ApiError(400, 'validation_failed', 'Check the highlighted fields.', fieldErrors);
}

export function notFound() {
  throw new ApiError(404, 'not_found', 'The requested resource was not found.');
}

export function conflict(code, message, details) {
  throw new ApiError(409, code, message, {}, details);
}

export function authenticationRequired() {
  throw new ApiError(401, 'authentication_required', 'Sign in to continue.');
}

export function forbid() {
  throw new ApiError(403, 'forbidden', 'This role cannot perform this action.');
}

export function internalError() {
  return new ApiError(500, 'internal_error', 'Something went wrong. Try again.');
}

export class Fields {
  errors = Object.create(null);

  add(key, message) {
    this.errors[key] ??= message;
  }

  check() {
    if (Object.keys(this.errors).length) invalid(this.errors);
  }

  object(value, names, field = 'body') {
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      this.add(field, 'Enter an object.');
      return {};
    }
    for (const key of Object.keys(value)) {
      if (!names.includes(key)) this.add(field === 'body' ? key : field + '.' + key, 'Unexpected field.');
    }
    return value;
  }

  text(value, field, max, { min = 0, trim = true, test } = {}) {
    if (typeof value !== 'string') {
      this.add(field, 'Enter text.');
      return '';
    }
    const text = trim ? value.trim() : value;
    const length = Array.from(text).length;
    if (length < min || length > max || (test && !test(text))) {
      this.add(field, 'Enter a valid ' + field.split('.').at(-1) + '.');
    }
    return text;
  }

  integer(value, field, min, max) {
    if (!Number.isSafeInteger(value) || value < min || value > max) {
      this.add(field, 'Enter a whole number from ' + min + ' to ' + max + '.');
    }
    return value;
  }

  choice(value, field, options, message = 'Choose a valid value.') {
    if (!options.includes(value)) this.add(field, message);
    return value;
  }

  array(value, field, min, max) {
    if (!Array.isArray(value) || value.length < min || value.length > max) {
      this.add(field, 'Select between ' + min + ' and ' + max + ' items.');
      return [];
    }
    return value;
  }

  ids(value, field, min, max, allowed) {
    const ids = this.array(value, field, min, max);
    if (new Set(ids).size !== ids.length || ids.some((id) => !isId(id) || !allowed.has(id))) {
      this.add(field, 'Select unique, available IDs.');
    }
    return ids;
  }
}

export function queryFields(search, allowed) {
  const values = Object.create(null);
  const errors = Object.create(null);
  for (const [key, value] of search) {
    if (!allowed.includes(key)) errors[key] = 'Unexpected query parameter.';
    else if (Object.hasOwn(values, key)) errors[key] = 'Supply this query parameter once.';
    else values[key] = value;
  }
  if (Object.keys(errors).length) invalid(errors);
  return values;
}

async function readBytes(request, limit) {
  let size = 0;
  const chunks = [];
  for await (const chunk of request) {
    size += chunk.length;
    if (size <= limit) chunks.push(chunk);
  }
  if (size > limit) {
    if (limit > MAX_CV_BYTES) invalid({ cv: 'Use a PDF of at most 5 MiB.' });
    invalid({ body: limit === 0 ? 'This endpoint does not accept a body.' : 'The request body is too large.' });
  }
  return Buffer.concat(chunks);
}

export async function bodyFor(request, kind) {
  if (!kind) {
    await readBytes(request, 0);
    return undefined;
  }

  const type = request.headers['content-type'] ?? '';
  if (kind === 'form') {
    if (!/^multipart\/form-data(?:\s*;|$)/i.test(type)) invalid({ body: 'Use multipart form data.' });
    const bytes = await readBytes(request, MAX_CV_BYTES + 128 * 1024);
    try {
      return await new Request('http://localhost/', {
        method: 'POST',
        body: bytes,
        headers: { 'Content-Type': type },
      }).formData();
    } catch {
      invalid({ body: 'Malformed multipart form data.' });
    }
  }

  if (!/^application\/json(?:\s*;|$)/i.test(type)) invalid({ body: 'Use application/json.' });
  const bytes = await readBytes(request, 8 * 1024 * 1024);
  try {
    return JSON.parse(bytes.toString('utf8'));
  } catch {
    invalid({ body: 'Malformed JSON.' });
  }
}

export const json = (data, status = 200, headers = {}) => ({ data, status, headers });
export const file = (data, headers) => ({ data, status: 200, headers, file: true });

export function csv(headings, rows, filename) {
  const escape = (value) => {
    const text = value == null ? '' : String(value);
    return /[,"\r\n]/.test(text) ? '"' + text.replaceAll('"', '""') + '"' : text;
  };
  const content = [headings, ...rows].map((row) => row.map(escape).join(',')).join('\r\n') + '\r\n';
  return file(Buffer.from(content, 'utf8'), {
    'Content-Type': 'text/csv; charset=utf-8',
    'Content-Disposition': 'attachment; filename="' + filename + '"',
  });
}

const listTotals = new Set(['total', 'submitted', 'shortlisted', 'rejected', 'proposed', 'unassigned', 'conflict', 'confirmed', 'totalItems']);

function emptyLists(value) {
  if (Array.isArray(value)) return [];
  if (value === null || typeof value !== 'object') return value;
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [
    key, listTotals.has(key) && typeof item === 'number' ? 0 : emptyLists(item),
  ]));
}

export function send(response, result, mode) {
  const body = result.file
    ? result.data
    : JSON.stringify(mode === 'empty' ? emptyLists(result.data) : result.data);
  response.writeHead(result.status, {
    ...(result.file ? {} : { 'Content-Type': 'application/json; charset=utf-8' }),
    'Content-Length': Buffer.byteLength(body),
    ...result.headers,
  });
  response.end(body);
}
