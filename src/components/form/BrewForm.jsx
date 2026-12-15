import { useState } from 'react';
import Window from '../ui/Window';
import NumberBox from '../ui/NumberBox';
import FilterFields from './FilterFields';
import EspressoFields from './EspressoFields';
import {
  BREW_TYPES,
  COMMON_DEFAULTS,
  DRAG,
  MAX_BLOOMS,
  NUMERIC_FIELDS,
  TYPE_DEFAULTS,
  dragProps,
} from '../../constants/brewTypes';

const FIELDS_BY_TYPE = {
  [BREW_TYPES.FILTER]: FilterFields,
  [BREW_TYPES.ESPRESSO]: EspressoFields,
};

const toNumberOrNull = (v) => (v === '' || v == null ? null : Number(v));

/** "" -> null, "15" -> 15 for the given keys. */
function toNumbers(values, keys) {
  const out = { ...values };
  for (const key of keys) out[key] = toNumberOrNull(out[key]);
  return out;
}

/** Builds the saved brew from the form state for one type. */
function buildBrew(type, common, specific) {
  const brew = {
    type,
    ...toNumbers(common, NUMERIC_FIELDS.common),
    ...toNumbers(specific, NUMERIC_FIELDS[type]),
  };
  if (specific.blooms) {
    brew.blooms = specific.blooms.slice(0, specific.bloomCount).map((b) => ({
      waterGrams: toNumberOrNull(b.waterGrams),
      seconds: toNumberOrNull(b.seconds),
    }));
  }
  return brew;
}

/** Copies the given keys from a saved brew into form values (null -> ""). */
function pickAsFormValues(defaults, brew) {
  const out = { ...defaults };
  for (const key of Object.keys(defaults)) {
    if (key in brew && key !== 'blooms') out[key] = brew[key] ?? '';
  }
  return out;
}

/** Form state for one type, pre-filled from the given brew (latest of that type, or the one being edited). */
function initialValues(type, latestBrew) {
  if (!latestBrew) return { common: COMMON_DEFAULTS, specific: TYPE_DEFAULTS[type] };

  const specific = pickAsFormValues(TYPE_DEFAULTS[type], latestBrew);
  if (TYPE_DEFAULTS[type].blooms) {
    const saved = latestBrew.blooms ?? [];
    specific.blooms = TYPE_DEFAULTS[type].blooms.map((blank, i) =>
      saved[i] ? { waterGrams: saved[i].waterGrams ?? '', seconds: saved[i].seconds ?? '' } : blank,
    );
    specific.bloomCount = Math.min(Math.max(latestBrew.bloomCount || saved.length, 1), MAX_BLOOMS);
  }
  return { common: pickAsFormValues(COMMON_DEFAULTS, latestBrew), specific };
}

/**
 * Shared Grinder + Coffee sections, then the type-specific sections.
 * Each type keeps its own values (pre-filled from its latest brew), so switching tabs
 * shows that type's settings and doesn't wipe what was typed.
 */
export default function BrewForm({
  type,
  latestByType = {},
  onSubmit,
  saving = false,
  error = null,
  submitLabel = 'Confirm',
}) {
  const [valuesByType, setValuesByType] = useState(() =>
    Object.fromEntries(Object.values(BREW_TYPES).map((t) => [t, initialValues(t, latestByType[t])])),
  );
  const { common, specific } = valuesByType[type];
  const TypeFields = FIELDS_BY_TYPE[type];

  const update = (part, name, value) =>
    setValuesByType((prev) => ({
      ...prev,
      [type]: { ...prev[type], [part]: { ...prev[type][part], [name]: value } },
    }));

  const setCommonField = (name) => (value) => update('common', name, value);
  const setSpecificField = (name, value) => update('specific', name, value);

  function handleSubmit(e) {
    e.preventDefault();
    onSubmit(buildBrew(type, common, specific));
  }

  return (
    <form className="brew-form" onSubmit={handleSubmit}>
      <div className="page-body form-body">
        <Window title="Grinder">
          <input
            className="text-input"
            aria-label="Grinder"
            placeholder="e.g. Comandante C40"
            value={common.grinder}
            onChange={(e) => setCommonField('grinder')(e.target.value)}
          />
        </Window>

        <Window title="Coffee" className="top-window">
          <div className="coffee-grid">
            <div className="field">
              <span className="field-label">Type</span>
              <div className="box dogear type-box">
                <input
                  className="pill-input"
                  aria-label="Roaster"
                  placeholder="Roaster"
                  value={common.roaster}
                  onChange={(e) => setCommonField('roaster')(e.target.value)}
                />
                <input
                  className="pill-input"
                  aria-label="Region"
                  placeholder="Region"
                  value={common.region}
                  onChange={(e) => setCommonField('region')(e.target.value)}
                />
              </div>
            </div>
            <NumberBox
              label="Dose"
              unit="g"
              step={DRAG.dose.step}
              max={DRAG.dose.max}
              dragStart={DRAG.dose.start[type]}
              value={common.doseGrams}
              onChange={setCommonField('doseGrams')}
            />
            <NumberBox
              label="Grind"
              type="text"
              {...dragProps(DRAG.grind)}
              value={common.grindSetting}
              onChange={setCommonField('grindSetting')}
            />
          </div>
        </Window>

        <TypeFields values={specific} onChange={setSpecificField} />
      </div>

      <div className="page-footer">
        {error && (
          <p className="status-msg status-msg--error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="btn btn-primary btn-block" disabled={saving}>
          {saving ? 'Saving…' : submitLabel}
        </button>
      </div>
    </form>
  );
}
