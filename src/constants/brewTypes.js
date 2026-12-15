export const BREW_TYPES = {
  FILTER: 'filter',
  ESPRESSO: 'espresso',
};

export const BREW_TYPE_LABELS = {
  [BREW_TYPES.FILTER]: 'Filter',
  [BREW_TYPES.ESPRESSO]: 'Espresso',
};

export const BLOOM_COUNTS = [1, 2, 3];
export const MAX_BLOOMS = BLOOM_COUNTS.at(-1);
export const POUR_TYPES = ['Laminar', 'Hybrid', 'Drippy'];
export const POUR_MOTIONS = ['Circular', 'Straight', 'Fucked'];

/** Fields every brew has (Grinder + Coffee sections). Form values start as strings. */
export const COMMON_DEFAULTS = {
  grinder: '',
  roaster: '',
  region: '',
  doseGrams: '',
  grindSetting: '',
};

/** Fields that only exist for one brew type. */
export const TYPE_DEFAULTS = {
  [BREW_TYPES.FILTER]: {
    waterGrams: '',
    waterTempC: '',
    bloomCount: 1,
    // Always holds MAX_BLOOMS entries so lowering the count and raising it again keeps values.
    blooms: Array.from({ length: MAX_BLOOMS }, () => ({ waterGrams: '', seconds: '' })),
    pourSeconds: '', // time spent pouring after the blooms
    pourType: '',
    pourMotion: '',
    drawdownSeconds: '',
  },
  [BREW_TYPES.ESPRESSO]: {
    preinfusionSeconds: '',
    yieldGrams: '',
    waterTempC: '',
    shotTimeSeconds: '',
  },
};

/** Keys holding numbers, so form strings are converted on save. */
export const NUMERIC_FIELDS = {
  common: ['doseGrams'],
  [BREW_TYPES.FILTER]: ['waterGrams', 'waterTempC', 'pourSeconds', 'drawdownSeconds'],
  [BREW_TYPES.ESPRESSO]: ['preinfusionSeconds', 'yieldGrams', 'waterTempC', 'shotTimeSeconds'],
};

/**
 * Drag behaviour for each number box: how much one step changes the value,
 * the limits, and where an empty box starts from when you drag it.
 */
export const DRAG = {
  dose: {
    step: 0.1,
    max: 100,
    start: { [BREW_TYPES.FILTER]: 15, [BREW_TYPES.ESPRESSO]: 18 },
  },
  grind: { step: 1, max: 999, start: 20 },
  waterGrams: { step: 1, max: 2000, start: 250 },
  waterTempC: { step: 1, max: 100, start: 93 },
  bloomWater: { step: 1, max: 500, start: 45 },
  bloomSeconds: { step: 1, max: 300, start: 30 },
  pourSeconds: { step: 1, max: 900, start: 60 },
  drawdownSeconds: { step: 1, max: 900, start: 180 },
  preinfusionSeconds: { step: 1, max: 60, start: 5 },
  yieldGrams: { step: 0.1, max: 200, start: 36 },
  shotTimeSeconds: { step: 1, max: 120, start: 28 },
};

export function isBrewType(value) {
  return Object.values(BREW_TYPES).includes(value);
}

/** Turns a DRAG entry into NumberBox props. */
export function dragProps({ step, max, start }) {
  return { step, max, dragStart: start };
}
