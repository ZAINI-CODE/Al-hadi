// services/api.js
//
// The only file that talks to the backend. DataContext calls these
// functions and never touches `fetch` directly — mirroring the same
// "one file owns I/O" pattern the old LocalStorage version used, just
// with a network round-trip instead of a synchronous read.
const BASE = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  });

  const contentType = res.headers.get('content-type') || '';
  const looksLikeJson = contentType.includes('application/json');

  // Plain `vite dev` has no idea /api/* are serverless functions — it falls
  // back to serving index.html (a 200 OK HTML page) for unmatched routes.
  // Without this check, that HTML would silently parse-fail to `null` and
  // look like a *successful* response with empty data, which crashed every
  // component expecting a real object. Catch it here with a clear message
  // instead of letting bad data leak into app state.
  if (!looksLikeJson) {
    const error = new Error(
      `${BASE}${path} did not return JSON — the API isn't reachable here. ` +
        `If you're running "npm run dev", switch to "vercel dev" (see README) so the /api routes actually run.`
    );
    error.status = res.status;
    error.notApi = true;
    throw error;
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    // Valid content-type but an empty/malformed body — fall through,
    // the res.ok check below still catches genuine failures.
  }

  if (!res.ok) {
    const message = data?.error || `Request failed (${res.status})`;
    const error = new Error(message);
    error.status = res.status;
    throw error;
  }
  return data;
}

// ---- Auth ----
export const login = (password) => request('/login', { method: 'POST', body: JSON.stringify({ password }) });
export const logout = () => request('/logout', { method: 'POST' });
export const me = () => request('/me');

// ---- Bookings (admin, requires session cookie) ----
export const fetchBookings = () => request('/bookings');
export const createBooking = (payload) => request('/bookings', { method: 'POST', body: JSON.stringify(payload) });
export const updateBooking = (payload) => request('/bookings', { method: 'PUT', body: JSON.stringify(payload) });
export const deleteBooking = (id) => request(`/bookings?id=${encodeURIComponent(id)}`, { method: 'DELETE' });

// ---- Backup (admin) ----
export const restoreBackup = (bookings) => request('/backup', { method: 'POST', body: JSON.stringify({ bookings }) });
export const clearAllBookings = () => request('/backup', { method: 'DELETE' });

// ---- Settings (GET is public, PUT is admin) ----
export const fetchSettings = (admin = false, revision = '') =>
  request(admin ? '/settings?scope=admin' : revision ? '/settings?revision=' + encodeURIComponent(revision) : '/settings');
export const saveSettings = (payload) => request('/settings', { method: 'PUT', body: JSON.stringify(payload) });

export const sendFeedback = data => request('/feedback', { method: 'POST', body: JSON.stringify(data) });
export const getFeedback = offset => request('/feedback?offset=' + offset);
export const reviewFeedback = (id, reviewed) => request('/feedback', { method: 'PATCH', body: JSON.stringify({ id, reviewed }) });
export const deleteFeedback = id => request('/feedback', { method: 'DELETE', body: JSON.stringify({ id }) });
