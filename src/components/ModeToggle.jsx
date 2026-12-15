import { BREW_TYPES, BREW_TYPE_LABELS } from '../constants/brewTypes';

/**
 * Folder-style Filter | Espresso tabs. `trailing` renders at the right end of the tab bar.
 * `locked` shows the tabs but only the current one can be picked (editing a saved brew).
 */
export default function ModeToggle({ value, onChange, trailing, locked = false }) {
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
            disabled={locked && value !== type}
            onClick={() => onChange?.(type)}
          >
            {BREW_TYPE_LABELS[type]}
          </button>
        ))}
      </div>
      {trailing && <div className="tabbar-trailing">{trailing}</div>}
    </nav>
  );
}
