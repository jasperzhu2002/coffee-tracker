import { BREW_TYPES, BREW_TYPE_LABELS } from '../constants/brewTypes';

/** Folder-style Filter | Espresso tabs. `trailing` renders at the right end of the tab bar. */
export default function ModeToggle({ value, onChange, trailing }) {
  return (
    <nav className="tabbar">
      <div className="tabs" role="tablist" aria-label="Brew type">
        {Object.values(BREW_TYPES).map((type) => (
          <button
            key={type}
            type="button"
            role="tab"
            aria-selected={value === type}
            className="tab"
            onClick={() => onChange(type)}
          >
            {BREW_TYPE_LABELS[type]}
          </button>
        ))}
      </div>
      {trailing && <div className="tabbar-trailing">{trailing}</div>}
    </nav>
  );
}
