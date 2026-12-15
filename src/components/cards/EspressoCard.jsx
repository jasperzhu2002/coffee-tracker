import Stat from '../ui/Stat';
import { coffeeName, formatDate, formatSeconds, formatValue } from '../../utils/format';

export default function EspressoCard({ brew, onClick }) {
  return (
    <button type="button" className="card dogear" onClick={onClick}>
      <span className="card-meta">
        <span>{formatDate(brew.createdAt)}</span>
      </span>
      <span className="card-title">{coffeeName(brew)}</span>
      <span className="card-stats">
        <Stat label="Grind" value={formatValue(brew.grindSetting)} />
        <Stat label="Dose" value={formatValue(brew.doseGrams, 'g')} />
        <Stat label="Yield" value={formatValue(brew.yieldGrams, 'g')} />
        <Stat label="Temp" value={formatValue(brew.waterTempC, '°')} />
        <Stat label="Time" value={formatSeconds(brew.shotTimeSeconds)} />
      </span>
      {brew.notes && <span className="card-notes">“{brew.notes}”</span>}
    </button>
  );
}
