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
