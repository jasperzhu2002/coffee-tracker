import { createClient } from '@supabase/supabase-js';
import ws from 'ws';

/** Brew fields stored in their own columns; everything else goes in `details`. */
const COLUMNS = {
  grinder: 'grinder',
  roaster: 'roaster',
  region: 'region',
  doseGrams: 'dose_grams',
  grindSetting: 'grind_setting',
  notes: 'notes',
};

/** App brew (camelCase) -> table row. */
function toRow({ id, createdAt, type, ...rest }) {
  const row = { type, details: {} };
  for (const [key, value] of Object.entries(rest)) {
    if (key in COLUMNS) row[COLUMNS[key]] = value;
    else row.details[key] = value;
  }
  return row;
}

/** Table row -> the brew shape the app uses. */
function fromRow(row) {
  const brew = { ...row.details, id: row.id, type: row.type, createdAt: row.created_at };
  for (const [key, column] of Object.entries(COLUMNS)) brew[key] = row[column] ?? (key === 'notes' ? '' : null);
  // numeric columns come back as strings from Postgres in some cases
  if (brew.doseGrams != null) brew.doseGrams = Number(brew.doseGrams);
  return brew;
}

function supabaseStore(url, key) {
  // Accept the REST endpoint too (https://x.supabase.co/rest/v1/); the client wants the bare project URL.
  const projectUrl = url.trim().replace(/\/rest\/v1\/?$/, '').replace(/\/+$/, '');
  const db = createClient(projectUrl, key.trim(), {
    auth: { persistSession: false },
    // Node < 22 has no built-in WebSocket, which supabase-js requires even though we don't use realtime.
    realtime: { transport: ws },
  });
  const table = () => db.from('brews');

  const check = ({ data, error }) => {
    if (error) throw new Error(error.message);
    return data;
  };

  return {
    async list() {
      return check(await table().select('*').order('created_at', { ascending: false })).map(fromRow);
    },
    async insert(brew) {
      return fromRow(check(await table().insert(toRow(brew)).select().single()));
    },
    /** Replaces a brew's settings; returns it, or null if no brew has that id. */
    async update(id, brew) {
      const rows = check(await table().update(toRow(brew)).eq('id', id).select());
      return rows[0] ? fromRow(rows[0]) : null;
    },
    /** Returns the updated brew, or null if no brew has that id. */
    async updateNotes(id, notes) {
      const rows = check(await table().update({ notes }).eq('id', id).select());
      return rows[0] ? fromRow(rows[0]) : null;
    },
    /** Returns true if a brew was deleted. */
    async remove(id) {
      return check(await table().delete().eq('id', id).select('id')).length > 0;
    },
  };
}

/** Local-only fallback so the app runs before Supabase is set up. Data resets on restart. */
async function memoryStore() {
  const { default: mockBrews } = await import('../../src/state/mockBrews.js');
  let rows = mockBrews.map((b) => ({
    ...toRow(b),
    id: crypto.randomUUID(),
    created_at: new Date(`${b.createdAt}Z`).toISOString(), // same times as supabase/seed.sql
    notes: b.notes ?? '',
  }));
  const sorted = () => [...rows].sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));

  return {
    async list() {
      return sorted().map(fromRow);
    },
    async insert(brew) {
      const row = { ...toRow(brew), id: crypto.randomUUID(), created_at: new Date().toISOString() };
      rows.push(row);
      return fromRow(row);
    },
    async update(id, brew) {
      const row = rows.find((r) => r.id === id);
      if (!row) return null;
      Object.assign(row, toRow(brew));
      return fromRow(row);
    },
    async updateNotes(id, notes) {
      const row = rows.find((r) => r.id === id);
      if (!row) return null;
      row.notes = notes;
      return fromRow(row);
    },
    async remove(id) {
      const before = rows.length;
      rows = rows.filter((r) => r.id !== id);
      return rows.length < before;
    },
  };
}

let storePromise;

/** The brews store: Supabase when configured, otherwise in-memory (local dev only). */
export function getStore() {
  if (!storePromise) {
    const { SUPABASE_URL, SUPABASE_SECRET_KEY } = process.env;
    if (SUPABASE_URL && SUPABASE_SECRET_KEY) {
      storePromise = Promise.resolve(supabaseStore(SUPABASE_URL, SUPABASE_SECRET_KEY));
    } else if (process.env.VERCEL) {
      storePromise = Promise.reject(new Error('SUPABASE_URL and SUPABASE_SECRET_KEY must be set'));
    } else {
      console.warn('[api] SUPABASE_URL / SUPABASE_SECRET_KEY not set: using an in-memory store (data resets on restart).');
      storePromise = memoryStore();
    }
  }
  return storePromise;
}
