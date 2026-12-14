/**
 * Fetch wrapper for the aiTransform API. Sends the session cookie with every request
 * and turns error responses into Error objects with user-facing messages.
 * A 429 response gets the name 'RateLimitError', so forms show the message from the server.
 */
const API_BASE = '/api';

export async function request(path, { method = 'GET', body } = {}) {
  const hasBody = body !== undefined;
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      credentials: 'include',
      headers: hasBody ? { 'Content-Type': 'application/json' } : undefined,
      body: hasBody ? JSON.stringify(body) : undefined,
    });
  } catch {
    const error = new Error('We could not reach the server. Check your connection and try again.');
    error.name = 'NetworkError';
    throw error;
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(data?.message || 'Something went wrong. Please try again.');
    error.name = response.status === 429 ? 'RateLimitError' : 'ApiError';
    error.status = response.status;
    error.code = data?.error;
    error.fields = data?.fields;
    throw error;
  }
  return data;
}
