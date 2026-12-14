import { MAX_BLOOMS, NUMERIC_FIELDS, TYPE_DEFAULTS, isBrewType } from '../../src/constants/brewTypes.js';

const MAX_TEXT = 200;
export const MAX_NOTES = 2000;
const TEXT_FIELDS = ['grinder', 'roaster', 'region', 'grindSetting', 'pourType', 'pourMotion'];
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const isUuid = (v) => typeof v === 'string' && UUID_RE.test(v);

const isNumOrNull = (v) => v === null || (typeof v === 'number' && Number.isFinite(v) && v >= 0);

/**
 * Checks a brew sent by the app and returns { brew } with only known fields,
 * or { error } describing the first problem.
 */
export function validateBrew(input) {
  if (!input || typeof input !== 'object') return { error: 'Body must be a JSON brew object' };
  const { type } = input;
  if (!isBrewType(type)) return { error: 'type must be "filter" or "espresso"' };

  const allowed = ['grinder', 'roaster', 'region', 'doseGrams', 'grindSetting', 'notes', ...Object.keys(TYPE_DEFAULTS[type])];
  const brew = { type };
  for (const key of allowed) if (key in input) brew[key] = input[key];

  for (const key of [...NUMERIC_FIELDS.common, ...NUMERIC_FIELDS[type]]) {
    if (key in brew && !isNumOrNull(brew[key])) return { error: `${key} must be a non-negative number or null` };
  }

  for (const key of TEXT_FIELDS) {
    if (!(key in brew) || brew[key] === null) continue;
    if (typeof brew[key] !== 'string' || brew[key].length > MAX_TEXT) {
      return { error: `${key} must be text up to ${MAX_TEXT} characters` };
    }
  }

  const notes = validateNotes(brew.notes ?? '');
  if (notes.error) return notes;
  brew.notes = notes.notes;

  if ('blooms' in brew) {
    const { blooms } = brew;
    if (!Array.isArray(blooms) || blooms.length > MAX_BLOOMS) return { error: `blooms must be a list of up to ${MAX_BLOOMS}` };
    for (const b of blooms) {
      if (!b || !isNumOrNull(b.waterGrams) || !isNumOrNull(b.seconds)) {
        return { error: 'each bloom needs waterGrams and seconds as numbers or null' };
      }
    }
    brew.blooms = blooms.map(({ waterGrams, seconds }) => ({ waterGrams, seconds }));
  }
  if ('bloomCount' in brew && !(Number.isInteger(brew.bloomCount) && brew.bloomCount >= 1 && brew.bloomCount <= MAX_BLOOMS)) {
    return { error: `bloomCount must be 1–${MAX_BLOOMS}` };
  }

  return { brew };
}

export function validateNotes(notes) {
  if (typeof notes !== 'string' || notes.length > MAX_NOTES) {
    return { error: `notes must be text up to ${MAX_NOTES} characters` };
  }
  return { notes: notes.trim() };
}
