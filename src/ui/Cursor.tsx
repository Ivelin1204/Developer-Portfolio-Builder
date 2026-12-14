import { motion, useMotionValue, useSpring } from 'motion/react';
import { useEffect, useState } from 'react';

/*
 * A ring that trails the mouse a little behind the real pointer.
 * Over things you can click it grows into a soft halo; over text fields it fades
 * so it never sits on top of what you are typing. Mouse only: touch screens,
 * pens and reduced-motion users never get it, and the system pointer always stays.
 */

type Mode = 'hidden' | 'ring' | 'hover' | 'text';

const CLICKABLE = 'a, button, [role="button"], [role="radio"], [role="tab"], [role="menuitem"], label.photo-drop, select, summary';
const TYPING = 'input:not([type="checkbox"]):not([type="radio"]):not([type="file"]), textarea, [contenteditable="true"]';

function modeFor(target: EventTarget | null): Mode {
  if (!(target instanceof Element)) return 'ring';
  if (target.closest(TYPING)) return 'text';
  if (target.closest(CLICKABLE)) return 'hover';
  return 'ring';
}

const canUse = () =>
  typeof window !== 'undefined'
  && window.matchMedia('(hover: hover) and (pointer: fine)').matches
  && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const LOOK: Record<Mode, { size: number; opacity: number; border: number; fill: number }> = {
  hidden: { size: 30, opacity: 0, border: 2, fill: 0 },
  ring: { size: 30, opacity: 0.65, border: 2, fill: 0 },
  hover: { size: 80, opacity: 1, border: 0, fill: 0.16 },
  text: { size: 30, opacity: 0, border: 2, fill: 0 },
};

export function Cursor() {
  const [enabled] = useState(canUse);
  const [mode, setMode] = useState<Mode>('hidden');
  const [pressed, setPressed] = useState(false);

  // The ring chases the pointer on a spring, which gives the slight trailing lag.
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 520, damping: 42, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 520, damping: 42, mass: 0.6 });

  useEffect(() => {
    if (!enabled) return;
    let shown = false;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      x.set(e.clientX);
      y.set(e.clientY);
      if (!shown) {
        // Appear right under the pointer instead of flying in from a corner.
        sx.jump(e.clientX);
        sy.jump(e.clientY);
        shown = true;
        setMode(modeFor(e.target));
      }
    };
    // Only change shape once the ring has a position; before the first move it stays hidden.
    const over = (e: PointerEvent) => { if (shown && e.pointerType === 'mouse') setMode(modeFor(e.target)); };
    const out = (e: PointerEvent) => {
      if (!e.relatedTarget) { shown = false; setMode('hidden'); } // left the window
    };
    const down = () => setPressed(true);
    const up = () => setPressed(false);

    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerover', over, { passive: true });
    document.addEventListener('pointerout', out, { passive: true });
    window.addEventListener('pointerdown', down, { passive: true });
    window.addEventListener('pointerup', up, { passive: true });
    return () => {
      window.removeEventListener('pointermove', move);
      document.removeEventListener('pointerover', over);
      document.removeEventListener('pointerout', out);
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
    };
  }, [enabled, x, y, sx, sy]);

  if (!enabled) return null;
  const look = LOOK[mode];

  return (
    <motion.div
      className="cursor"
      aria-hidden="true"
      style={{ x: sx, y: sy }}
      initial={false}
      animate={{
        width: look.size,
        height: look.size,
        opacity: look.opacity,
        borderWidth: look.border,
        scale: pressed ? 0.82 : 1,
      }}
      transition={{ type: 'spring', stiffness: 380, damping: 28, opacity: { duration: 0.18 } }}
    >
      {/* Filled with the app's accent colour (CSS variable), faded in over clickable things */}
      <motion.span className="cursor-fill" initial={false} animate={{ opacity: look.fill }} transition={{ duration: 0.2 }} />
    </motion.div>
  );
}
