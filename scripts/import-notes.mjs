// Imports the notes-app brew history (scripts/data/notes-log.js) into Supabase.
// Safe to re-run: rows from earlier runs of this script are replaced, other brews are untouched.
//
//   node scripts/import-notes.mjs            # import
//   node scripts/import-notes.mjs --dry-run  # validate and print a summary only
import { config } from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import ws from 'ws';
import log from './data/notes-log.js';
import { validateBrew } from '../api/_lib/validate.js';

config({ path: '.env.local', quiet: true });

const SOURCE = 'notes-import';
const GRINDER = 'Comandante C40';
const dryRun = process.argv.includes('--dry-run');

/** "3:36" -> 216 */
function toSeconds(mmss) {
  const [m, s] = mmss.split(':').map(Number);
  return m * 60 + s;
}

const perDay = {};
const rows = log.map((e, i) => {
  // Same-day entries get consecutive minutes so they keep the order from the notes.
  const n = (perDay[e.d] = (perDay[e.d] ?? -1) + 1);
  const createdAt = new Date(`${e.d}T12:00:00Z`);
  createdAt.setUTCMinutes(n);

  const type = e.type ?? 'filter';
  const typeFields =
    type === 'espresso'
      ? {
          preinfusionSeconds: e.pre ?? null,
          yieldGrams: e.yield ?? null,
          waterTempC: e.temp ?? null,
          shotTimeSeconds: e.shot ?? null,
        }
      : {
          waterGrams: e.water ?? null,
          waterTempC: e.temp ?? null,
          // Entries can list several blooms; not mentioned = one bloom.
          ...(e.blooms
            ? { bloomCount: e.blooms.length, blooms: e.blooms.map(({ g, s }) => ({ waterGrams: g ?? null, seconds: s ?? null })) }
            : { bloomCount: 1, blooms: [{ waterGrams: e.bloomG ?? null, seconds: e.bloomS ?? null }] }),
          pourType: null,
          pourMotion: null,
          drawdownSeconds: e.dd ? toSeconds(e.dd) : null,
        };

  const { brew, error } = validateBrew({
    type,
    grinder: GRINDER,
    roaster: e.r ?? null,
    region: e.g ?? null,
    doseGrams: e.dose ?? null,
    grindSetting: e.grind ?? null,
    ...typeFields,
    notes: (e.notes ?? []).join('\n'),
  });
  if (error) throw new Error(`Entry ${i + 1} (${e.d}): ${error}`);

  const { type: _type, grinder, roaster, region, doseGrams, grindSetting, notes, ...details } = brew;
  return {
    type,
    created_at: createdAt.toISOString(),
    grinder,
    roaster,
    region,
    dose_grams: doseGrams,
    grind_setting: grindSetting,
    notes,
    details: { ...details, source: SOURCE },
  };
});

const years = rows.reduce((acc, r) => ({ ...acc, [r.created_at.slice(0, 4)]: (acc[r.created_at.slice(0, 4)] ?? 0) + 1 }), {});
console.log(`${rows.length} brews ready`, years);

if (dryRun) process.exit(0);

const { SUPABASE_URL, SUPABASE_SECRET_KEY } = process.env;
if (!SUPABASE_URL || !SUPABASE_SECRET_KEY) throw new Error('Set SUPABASE_URL and SUPABASE_SECRET_KEY in .env.local');
const db = createClient(SUPABASE_URL.trim().replace(/\/rest\/v1\/?$/, '').replace(/\/+$/, ''), SUPABASE_SECRET_KEY.trim(), {
  auth: { persistSession: false },
  realtime: { transport: ws },
});

const removed = await db.from('brews').delete().eq('details->>source', SOURCE).select('id');
if (removed.error) throw new Error(removed.error.message);
const inserted = await db.from('brews').insert(rows).select('id');
if (inserted.error) throw new Error(inserted.error.message);
console.log(`Replaced ${removed.data.length} earlier imported rows; inserted ${inserted.data.length}.`);
