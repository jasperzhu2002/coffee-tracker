import { Fragment } from 'react';
import Window from '../ui/Window';
import NumberBox from '../ui/NumberBox';
import ChipGroup from '../ui/ChipGroup';
import { BLOOM_COUNTS, DRAG, MAX_BLOOMS, POUR_MOTIONS, POUR_TYPES, dragProps } from '../../constants/brewTypes';

export default function FilterFields({ values, onChange }) {
  const set = (name) => (value) => onChange(name, value);
  const setBloom = (index, key) => (value) =>
    onChange(
      'blooms',
      values.blooms.map((bloom, i) => (i === index ? { ...bloom, [key]: value } : bloom)),
    );

  return (
    <>
      <Window title="Water" className="top-window">
        <div className="grid-2">
          <NumberBox
            label="Quantity"
            unit="g"
            {...dragProps(DRAG.waterGrams)}
            value={values.waterGrams}
            onChange={set('waterGrams')}
          />
          <NumberBox
            label="Temperature"
            unit="°C"
            {...dragProps(DRAG.waterTempC)}
            value={values.waterTempC}
            onChange={set('waterTempC')}
          />
        </div>
      </Window>

      <Window title="Pour" className="window--grow pour-window">
        <div className="stack-xs">
          <ChipGroup
            label="Bloom"
            inline
            compact
            options={BLOOM_COUNTS}
            value={values.bloomCount}
            onChange={set('bloomCount')}
            allowDeselect={false}
          />

          {/* One row per bloom, then the pour time (seconds only). */}
          <div className="bloom-grid" style={{ '--bloom-count': values.bloomCount + 1 }}>
            {values.blooms.slice(0, values.bloomCount).map((bloom, i) => (
              <Fragment key={i}>
                <span className="bloom-index" aria-hidden="true">
                  #{i + 1}
                </span>
                <NumberBox
                  size="sm"
                  aria-label={`Bloom ${i + 1} water (grams)`}
                  unit="g"
                  {...dragProps(DRAG.bloomWater)}
                  value={bloom.waterGrams}
                  onChange={setBloom(i, 'waterGrams')}
                />
                <NumberBox
                  size="sm"
                  aria-label={`Bloom ${i + 1} time (seconds)`}
                  unit="s"
                  {...dragProps(DRAG.bloomSeconds)}
                  duration
                  value={bloom.seconds}
                  onChange={setBloom(i, 'seconds')}
                />
              </Fragment>
            ))}
            <span className="field-label pour-time-label">Pour time</span>
            <div className="pour-time-cell">
              <NumberBox
                size="sm"
                aria-label="Pour time (seconds)"
                unit="s"
                {...dragProps(DRAG.pourSeconds)}
                duration
                value={values.pourSeconds}
                onChange={set('pourSeconds')}
              />
            </div>
          </div>

          <ChipGroup label="Pour type" inline options={POUR_TYPES} value={values.pourType} onChange={set('pourType')} />
          <ChipGroup label="Pour motion" inline options={POUR_MOTIONS} value={values.pourMotion} onChange={set('pourMotion')} />
          <NumberBox
            label="Draw down"
            inline
            size="sm"
            unit="s"
            {...dragProps(DRAG.drawdownSeconds)}
            duration
            value={values.drawdownSeconds}
            onChange={set('drawdownSeconds')}
          />
        </div>
      </Window>

      {/* Keeps room for unpicked blooms, so 3 blooms fill the screen exactly. */}
      <div
        className="bloom-reserve"
        style={{ '--missing-blooms': MAX_BLOOMS - values.bloomCount }}
        aria-hidden="true"
      />
    </>
  );
}
