/** Small client for the brews API (server/index.js locally, /api functions when deployed). */

// Kept in memory only, so every page load asks for the password again.
let password = '';

async function request(path, options = {}, pw = password) {
  const headers = { 'X-App-Password': pw };
  if (options.body) headers['Content-Type'] = 'application/json';
  const res = await fetch(`/api${path}`, { ...options, headers });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.error ?? `Request failed (${res.status})`);
  return data;
}

/** Checks the password with the server; resolves if right, rejects with the reason if not. */
export async function login(pw) {
  await request('/login', { method: 'POST' }, pw);
  password = pw;
}

export const fetchBrews = () => request('/brews');

export const createBrew = (brew) => request('/brews', { method: 'POST', body: JSON.stringify(brew) });

export const patchNotes = (id, notes) =>
  request(`/brews/${id}`, { method: 'PATCH', body: JSON.stringify({ notes }) });

/** Replaces a brew's settings (everything but its notes, id and date). */
export const putBrew = (id, brew) =>
  request(`/brews/${id}`, { method: 'PUT', body: JSON.stringify(brew) });

export const removeBrew = (id) => request(`/brews/${id}`, { method: 'DELETE' });
