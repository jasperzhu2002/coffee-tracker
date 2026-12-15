import { useId, useRef, useState } from 'react';
import { formatClock, parseClock } from '../../utils/format';

const PX_PER_STEP = 12; // finger/mouse travel for one step at slow speed (12 = half as sensitive as 6)
const DRAG_THRESHOLD = 5; // px of movement before a press counts as a drag
const MAX_ACCEL = 10;

const decimalsOf = (step) => (String(step).split('.')[1] ?? '').length;
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

/**
 * Big "XX" value box with a folded corner.
 * Tap to type; press and drag up/down to change it like an endless scroll wheel
 * (drag faster to move in bigger jumps). Works with a finger or a mouse.
 * With `duration`, the value is seconds and shows as m:ss from one minute up
 * (70 -> "1:10"); you can type either "70" or "1:10".
 */
export default function NumberBox({
  label,
  value,
  onChange,
  unit,
  size = 'lg',
  inline = false,
  type = 'number',
  placeholder = 'XX',
  step = 1,
  min = 0,
  max = 9999,
  dragStart = 0,
  duration = false,
  ...rest
}) {
  const id = useId();
  const inputRef = useRef(null);
  const dragRef = useRef(null);
  const suppressClick = useRef(false);
  const [dragging, setDragging] = useState(false);
  // While typing a duration, the text as typed (so "1:" isn't reformatted mid-entry).
  const [editText, setEditText] = useState(null);
  const isNumber = type === 'number' && !duration;
  const shown = duration ? (editText ?? formatClock(value)) : (value ?? '');
  const isMinutes = duration && Number(value) >= 60;
  const decimals = decimalsOf(step);

  function handlePointerDown(e) {
    // While typing, let the pointer place the caret instead of dragging.
    if (e.button !== 0 || document.activeElement === inputRef.current) return;
    const parsed = parseFloat(value);
    dragRef.current = {
      pointerId: e.pointerId,
      startY: e.clientY,
      lastY: e.clientY,
      lastT: e.timeStamp,
      start: Number.isFinite(parsed) ? parsed : dragStart,
      steps: 0,
      moved: false,
      applied: null,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function handlePointerMove(e) {
    const d = dragRef.current;
    if (!d || e.pointerId !== d.pointerId) return;

    if (!d.moved) {
      if (Math.abs(e.clientY - d.startY) < DRAG_THRESHOLD) return;
      d.moved = true;
      d.lastY = e.clientY;
      d.lastT = e.timeStamp;
      setDragging(true);
      return;
    }

    const dy = e.clientY - d.lastY; // down is positive: dragging down raises the value
    const speed = Math.abs(dy) / Math.max(1, e.timeStamp - d.lastT); // px per ms
    const accel = speed < 0.4 ? 1 : Math.min(MAX_ACCEL, 1 + (speed - 0.4) * 6);
    d.steps += (dy / PX_PER_STEP) * accel;
    d.lastY = e.clientY;
    d.lastT = e.timeStamp;

    const raw = d.start + Math.trunc(d.steps) * step;
    const next = clamp(raw, min, max);
    // At a limit, stop counting so reversing direction responds immediately.
    if (next !== raw) d.steps = (next - d.start) / step;

    const rounded = Number(next.toFixed(decimals));
    if (rounded !== d.applied) {
      d.applied = rounded;
      onChange(String(rounded));
    }
  }

  function handlePointerEnd(e) {
    const d = dragRef.current;
    if (!d || e.pointerId !== d.pointerId) return;
    dragRef.current = null;
    if (d.moved) {
      suppressClick.current = true;
      setDragging(false);
    }
  }

  function handleClick() {
    if (suppressClick.current) {
      suppressClick.current = false;
      return;
    }
    inputRef.current?.focus();
  }

  return (
    <div className={`field number-field number-field--${size}${inline ? ' number-field--inline' : ''}`}>
      {label && (
        <label className="field-label" htmlFor={id}>
          {label}
        </label>
      )}
      <div
        className={`box dogear number-box${dragging ? ' is-dragging' : ''}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onClick={handleClick}
      >
        <input
          ref={inputRef}
          id={id}
          className="number-input"
          type={isNumber ? 'number' : 'text'}
          inputMode={isNumber ? 'decimal' : duration ? 'numeric' : 'text'}
          step={isNumber ? step : undefined}
          min={isNumber ? min : undefined}
          max={isNumber ? max : undefined}
          placeholder={placeholder}
          value={shown}
          onChange={(e) => {
            if (!duration) return onChange(e.target.value);
            setEditText(e.target.value);
            const seconds = parseClock(e.target.value);
            if (seconds !== null) onChange(seconds === '' ? '' : String(seconds));
          }}
          onFocus={(e) => {
            if (duration) setEditText(shown);
            e.target.select();
          }}
          onBlur={() => setEditText(null)}
          {...rest}
        />
        {unit && <span className="number-unit">{isMinutes ? 'min' : unit}</span>}
      </div>
    </div>
  );
}
