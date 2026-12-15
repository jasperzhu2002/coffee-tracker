const isBlank = (v) => v === null || v === undefined || v === '';

/** "2026-12-10T08:12:00" -> "Wed, Dec 10" (plus ", 2025" for other years) */
export function formatDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    // Older brews also need the year to tell them apart.
    ...(d.getFullYear() !== new Date().getFullYear() && { year: 'numeric' }),
  });
}

/** "2026-12-10T08:12:00" -> "Wed, Dec 10, 2026 · 8:12 AM" */
export function formatDateTime(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  const date = d.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const time = d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  return `${date} · ${time}`;
}

/** 185 -> "3:05" */
export function formatDuration(totalSeconds) {
  if (isBlank(totalSeconds)) return '–';
  const s = Number(totalSeconds);
  return `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
}

/** Seconds for display: 45 -> "45s", 70 -> "1:10". Blank -> "–". */
export function formatSeconds(totalSeconds) {
  if (isBlank(totalSeconds)) return '–';
  const s = Math.round(Number(totalSeconds));
  return s < 60 ? `${s}s` : formatDuration(s);
}

/** Seconds inside a number box: 45 -> "45", 70 -> "1:10", blank -> "". */
export function formatClock(totalSeconds) {
  if (isBlank(totalSeconds)) return '';
  const s = Math.round(Number(totalSeconds));
  return s < 60 ? String(s) : formatDuration(s);
}

/** Typed time -> seconds: "70" -> 70, "1:10" -> 70, "" -> "". Null if it can't be read yet. */
export function parseClock(text) {
  const t = text.trim();
  if (t === '') return '';
  if (/^\d+$/.test(t)) return Number(t);
  const m = t.match(/^(\d+):(\d{0,2})$/);
  return m ? Number(m[1]) * 60 + Number(m[2] || 0) : null;
}

/** Average pour flow: water poured after the blooms / pour time, in g/s. */
export function formatFlowRate(brew) {
  const water = Number(brew.waterGrams);
  const seconds = Number(brew.pourSeconds);
  if (!water || !seconds) return '–';
  const bloomWater = (brew.blooms ?? []).reduce((sum, b) => sum + (Number(b.waterGrams) || 0), 0);
  const poured = water - bloomWater;
  if (poured <= 0) return '–';
  return `${(poured / seconds).toFixed(1)} g/s`;
}

/** (15, 250) -> "1:16.7" */
export function formatRatio(dose, output) {
  const d = Number(dose);
  const o = Number(output);
  if (!d || !o) return '–';
  const ratio = o / d;
  return `1:${Number.isInteger(ratio) ? ratio : ratio.toFixed(1)}`;
}

/** (15, 'g') -> "15g"; blank -> "–" */
export function formatValue(value, unit = '') {
  return isBlank(value) ? '–' : `${value}${unit}`;
}

export function coffeeName(brew) {
  return [brew.roaster, brew.region].filter(Boolean).join(' · ') || 'Untitled coffee';
}
