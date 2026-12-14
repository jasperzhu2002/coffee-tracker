import { useId } from 'react';

/**
 * Single-choice pill buttons (Laminar / Hybrid / Drippy, bloom 1 / 2 / 3, …).
 * `inline` puts the label on the left of the chips; `compact` makes small fixed-width chips.
 */
export default function ChipGroup({
  label,
  options,
  value,
  onChange,
  allowDeselect = true,
  inline = false,
  compact = false,
}) {
  const labelId = useId();

  return (
    <div className={`field chip-field${inline ? ' chip-field--inline' : ''}`}>
      {label && (
        <span className="field-label" id={labelId}>
          {label}
        </span>
      )}
      <div
        className={`chip-group${compact ? ' chip-group--compact' : ''}`}
        role="radiogroup"
        aria-labelledby={label ? labelId : undefined}
      >
        {options.map((option) => {
          const checked = value === option;
          return (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={checked}
              className="chip"
              onClick={() => onChange(checked && allowDeselect ? '' : option)}
            >
              {option}
            </button>
          );
        })}
      </div>
    </div>
  );
}
