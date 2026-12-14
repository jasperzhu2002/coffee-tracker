/** Small client for the brews API (server/index.js locally, /api functions when deployed). */

async function request(path, options = {}) {
  const res = await fetch(`/api${path}`, {
    ...options,
    headers: options.body ? { 'Content-Type': 'application/json' } : undefined,
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.error ?? `Request failed (${res.status})`);
  return data;
}

export const fetchBrews = () => request('/brews');

export const createBrew = (brew) => request('/brews', { method: 'POST', body: JSON.stringify(brew) });

export const patchNotes = (id, notes) =>
  request(`/brews/${id}`, { method: 'PATCH', body: JSON.stringify({ notes }) });

export const removeBrew = (id) => request(`/brews/${id}`, { method: 'DELETE' });
