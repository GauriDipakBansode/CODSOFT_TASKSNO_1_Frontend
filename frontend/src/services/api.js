export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');

export async function requestJson(path, options = {}, fallbackMessage = 'Request failed.') {
  const headers = new Headers(options.headers || {});
  const hasBody = options.body !== undefined && options.body !== null;
  if (hasBody && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
      signal: options.signal || AbortSignal.timeout(15000),
    });
  } catch (error) {
    if (error.name === 'AbortError' || error.name === 'TimeoutError') {
      throw new Error('The request timed out. Please try again.');
    }
    throw new Error(`Cannot connect to PortfolioHub at ${API_BASE_URL}. Check that the API is running.`);
  }

  if (response.status === 204) return null;

  const responseText = await response.text();
  let data = {};
  if (responseText) {
    try {
      data = JSON.parse(responseText);
    } catch {
      if (response.ok) throw new Error('The server returned an unreadable response.');
    }
  }

  if (!response.ok) {
    if (response.status === 401 && headers.has('Authorization')) {
      window.dispatchEvent(new Event('portfoliohub:session-expired'));
    }
    const detail = data?.detail;
    const message = typeof detail === 'string'
      ? detail
      : Array.isArray(detail)
        ? detail.map((item) => item.msg || 'Invalid request.').join(' ')
        : data?.message || `${fallbackMessage} (HTTP ${response.status}).`;
    throw new Error(message);
  }

  return data;
}
