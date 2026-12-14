import Stat from '../ui/Stat';
import { coffeeName, formatDate, formatDuration, formatValue } from '../../utils/format';

export default function FilterCard({ brew, onClick }) {
  const tags = [brew.pourType, brew.pourMotion].filter(Boolean);

  return (
    <button type="button" className="card dogear" onClick={onClick}>
      <span className="card-meta">
        <span>{formatDate(brew.createdAt)}</span>
        {tags.length > 0 && (
          <span className="card-tags">
            {tags.map((tag) => (
              <span key={tag} className="card-tag">
                {tag}
              </span>
            ))}
          </span>
        )}
      </span>
      <span className="card-title">{coffeeName(brew)}</span>
      <span className="card-stats">
        <Stat label="Grind" value={formatValue(brew.grindSetting)} />
        <Stat label="Dose" value={formatValue(brew.doseGrams, 'g')} />
        <Stat label="Water" value={formatValue(brew.waterGrams, 'g')} />
        <Stat label="Temp" value={formatValue(brew.waterTempC, '°')} />
        <Stat label="Time" value={formatDuration(brew.drawdownSeconds)} />
      </span>
      {brew.notes && <span className="card-notes">“{brew.notes}”</span>}
    </button>
  );
}
