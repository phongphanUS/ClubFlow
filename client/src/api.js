export class ApiError extends Error {
  constructor(message, status, fields = {}) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

export async function requestJson(path, { token, body, method = 'GET', signal } = {}) {
  if (!path.startsWith('/api/')) throw new Error('Use a relative ClubFlow API path.');

  const headers = { Accept: 'application/json' };
  if (token) headers.Authorization = 'Bearer ' + token;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  let response;
  try {
    response = await fetch(path, {
      method, signal, headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new ApiError('The server could not be reached. Try again.', 0);
  }

  const isJson = response.headers.get('Content-Type')?.includes('application/json');
  const data = isJson ? await response.json() : null;
  if (!response.ok) {
    throw new ApiError(data?.message || 'The server could not complete this request.', response.status, data?.fieldErrors);
  }
  if (!isJson) throw new ApiError('The server did not return the expected data. Try again.', response.status);
  return data;
}
