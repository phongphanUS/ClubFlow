export class ApiError extends Error {
  constructor(message, status, fields = {}, code, details = {}) {
    super(message);
    this.status = status;
    this.fields = fields;
    this.code = code;
    this.details = details;
  }
}

export async function requestJson(path, { token, body, method = 'GET', signal, file = false } = {}) {
  if (!path.startsWith('/api/')) throw new Error('Use a relative ClubFlow API path.');

  const headers = { Accept: file ? '*/*' : 'application/json' };
  if (token) headers.Authorization = 'Bearer ' + token;
  const multipart = body instanceof FormData;
  if (body !== undefined && !multipart) headers['Content-Type'] = 'application/json';

  let response;
  try {
    response = await fetch(path, {
      method, signal, headers,
      body: multipart || body === undefined ? body : JSON.stringify(body),
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new ApiError('The server could not be reached. Try again.', 0);
  }

  if (file && response.ok) return response.blob();
  const isJson = response.headers.get('Content-Type')?.includes('application/json');
  const data = isJson ? await response.json() : null;
  if (!response.ok) {
    throw new ApiError(data?.message || 'The server could not complete this request.', response.status,
      data?.fieldErrors, data?.code, data?.details);
  }
  if (!isJson) throw new ApiError('The server did not return the expected data. Try again.', response.status);
  return data;
}
