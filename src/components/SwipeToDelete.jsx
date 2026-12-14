import { useEffect, useRef, useState } from 'react';

/** Width of the revealed delete button, plus the gap between it and the card. */
const ACTION_W = 76;
const GAP = 12;
const OPEN_X = -(ACTION_W + GAP);
/** Pixels of movement before we decide between a horizontal swipe and a vertical scroll. */
const SLOP = 8;
/** A press only shows once the finger has stayed put this long, so a swipe never shows it. */
const PRESS_DELAY_MS = 90;
/** How long a quick tap (released before PRESS_DELAY_MS) shows the press. */
const TAP_FLASH_MS = 120;

function TrashIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 6h18" />
      <path d="M8 6V4h8v2" />
      <path d="M5 6l1 14h12l1-14" />
      <path d="M10 10v6M14 10v6" />
    </svg>
  );
}

/**
 * Swipe a row left to reveal a pink trash button; tapping it calls onDelete.
 * A swipe never counts as a click on the card underneath, and tapping the card
 * while the row is open just closes it.
 */
export default function SwipeToDelete({ open, onOpenChange, onDelete, label, children }) {
  const rowRef = useRef(null);
  const gesture = useRef(null); // { x, y, mode: 'pending' | 'swipe' | 'scroll', offset }
  const swallowClick = useRef(false);
  const [dragX, setDragX] = useState(null); // offset while dragging, null otherwise
  const [pressed, setPressed] = useState(false); // card pushed down (taps only, never swipes)
  const pressTimer = useRef(null);

  const clearPress = () => {
    clearTimeout(pressTimer.current);
    pressTimer.current = null;
    setPressed(false);
  };

  useEffect(() => () => clearTimeout(pressTimer.current), []);

  // Close when the user touches anywhere outside this row.
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => {
      if (!rowRef.current?.contains(e.target)) onOpenChange(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open, onOpenChange]);

  const baseX = open ? OPEN_X : 0;

  function handlePointerDown(e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    gesture.current = { x: e.clientX, y: e.clientY, mode: 'pending', offset: baseX };
    swallowClick.current = false;
    clearTimeout(pressTimer.current);
    // Tapping an open row just closes it, so no press there.
    if (!open) pressTimer.current = setTimeout(() => setPressed(true), PRESS_DELAY_MS);
  }

  function handlePointerMove(e) {
    const g = gesture.current;
    if (!g || g.mode === 'scroll') return;
    const dx = e.clientX - g.x;
    const dy = e.clientY - g.y;

    if (g.mode === 'pending') {
      if (Math.abs(dx) < SLOP && Math.abs(dy) < SLOP) return;
      clearPress(); // it's a swipe or a scroll, not a tap
      if (Math.abs(dy) >= Math.abs(dx)) {
        g.mode = 'scroll';
        return;
      }
      g.mode = 'swipe';
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    // Follow the finger, with resistance past the fully-open point.
    let x = baseX + dx;
    if (x > 0) x = 0;
    if (x < OPEN_X) x = OPEN_X + (x - OPEN_X) / 3;
    g.offset = x; // kept in the ref: a fast flick can end before React re-renders
    setDragX(x);
  }

  function handlePointerUp() {
    const g = gesture.current;
    gesture.current = null;
    if (g?.mode === 'pending' && !open) {
      // A tap: show the press briefly even if it was released before the delay.
      clearTimeout(pressTimer.current);
      setPressed(true);
      pressTimer.current = setTimeout(() => setPressed(false), TAP_FLASH_MS);
      return;
    }
    clearPress();
    if (g?.mode !== 'swipe') return;
    swallowClick.current = true;
    onOpenChange(g.offset < OPEN_X * 0.4);
    setDragX(null);
  }

  function handleClickCapture(e) {
    // The click that ends a swipe is not a tap on the card.
    if (swallowClick.current) {
      swallowClick.current = false;
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    // Tapping the card while the row is open just closes it.
    if (open) {
      e.preventDefault();
      e.stopPropagation();
      onOpenChange(false);
    }
  }

  const x = dragX ?? baseX;
  const revealed = x < 0;
  // Hidden at rest (pressing the card nudges it and would otherwise uncover the button);
  // fades in with the swipe and back out as the card returns.
  const settling = dragX === null;
  const actionOpacity = Math.min(1, -x / -OPEN_X);

  return (
    <div ref={rowRef} className="swipe-row">
      <button
        type="button"
        className={`swipe-action${settling ? ' swipe-action--settle' : ''}`}
        style={{ width: ACTION_W, opacity: actionOpacity, visibility: revealed ? 'visible' : 'hidden' }}
        aria-label={`Delete ${label}`}
        aria-hidden={!revealed}
        tabIndex={open ? 0 : -1}
        onClick={onDelete}
      >
        <TrashIcon />
      </button>
      <div
        className={`swipe-content${settling ? ' swipe-content--settle' : ''}${pressed ? ' swipe-content--pressed' : ''}`}
        style={{ transform: x ? `translateX(${x}px)` : undefined }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          clearPress();
          handlePointerUp();
        }}
        onClickCapture={handleClickCapture}
      >
        {children}
      </div>
    </div>
  );
}
