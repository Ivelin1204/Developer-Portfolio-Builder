import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useLayoutEffect, useState } from 'react';
import { create } from 'zustand';
import './intro.css';

/*
 * Opening sequence, shown once per page load:
 *   1. on a dark curtain the logo blocks pop in and the name fills with colour;
 *   2. the name lifts away and the curtain pulls up with a curved edge;
 *   3. the start screen underneath reveals its headline (see SplitReveal).
 * A click, tap or key press skips straight to step 2.
 */

type Phase = 'playing' | 'revealing' | 'done';

const prefersReduced = typeof window !== 'undefined'
  && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Shared so the start screen knows when to begin its own reveal. */
export const useIntro = create<{ phase: Phase; setPhase: (p: Phase) => void }>((set) => ({
  phase: prefersReduced ? 'done' : 'playing',
  setPhase: (phase) => set({ phase }),
}));

/* The curtain is an SVG shape in a 1000×1000 box stretched over the screen.
   All three paths have the same commands, so their numbers can be interpolated:
   full screen → bottom edge bowed upwards in the middle → a hairline at the top. */
const FULL = 'M0 1000 S175 1000 500 1000 s500 0 500 0 V0 H0 Z';
const CURVE = 'M0 520 S175 260 500 260 s500 260 500 260 V0 H0 Z';
const GONE = 'M0 2 S175 1 500 1 s500 1 500 1 V0 H0 Z';

const HOLD = 1.55; // seconds the name stays on screen

/* Same geometry as the logo mark (ui/Logo.tsx), in its 64×64 box */
const BLOCKS = [
  { x: 4, y: 4, w: 30, h: 30, fill: 'var(--accent)' },
  { x: 38, y: 4, w: 22, h: 30, fill: 'var(--sun)' },
  { x: 4, y: 38, w: 22, h: 22, fill: 'var(--sky)' },
  { x: 30, y: 38, w: 30, h: 22, fill: 'var(--flame)' },
];

export function Intro() {
  const phase = useIntro((s) => s.phase);
  const setPhase = useIntro((s) => s.setPhase);
  const reduce = useReducedMotion();
  const [leaving, setLeaving] = useState(false);

  // index.html paints a plain dark screen until the app is ready; the curtain below replaces it.
  useLayoutEffect(() => {
    document.querySelector('.boot-curtain')?.remove();
  }, []);

  // With reduced motion there is no intro; make sure the start screen is not left waiting.
  useEffect(() => {
    if (reduce && phase !== 'done') setPhase('done');
  }, [reduce, phase, setPhase]);

  // Hold, then leave; any click or key leaves at once.
  useEffect(() => {
    if (phase !== 'playing') return;
    const leave = () => setLeaving(true);
    const timer = setTimeout(leave, HOLD * 1000);
    window.addEventListener('keydown', leave, { once: true });
    window.addEventListener('pointerdown', leave, { once: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', leave);
      window.removeEventListener('pointerdown', leave);
    };
  }, [phase]);

  // Keep the page from scrolling under the curtain.
  useEffect(() => {
    document.body.classList.toggle('no-scroll', phase !== 'done');
    return () => document.body.classList.remove('no-scroll');
  }, [phase]);

  if (phase === 'done' || reduce) return null;

  return (
    <div className="intro" aria-hidden="true">
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="none">
        <motion.path
          d={FULL}
          initial={false}
          animate={leaving ? { d: [FULL, CURVE, GONE] } : { d: FULL }}
          transition={{ duration: 1, times: [0, 0.5, 1], ease: ['easeIn', 'easeOut'], delay: 0.25 }}
          onAnimationStart={() => { if (leaving) setPhase('revealing'); }}
          onAnimationComplete={() => { if (leaving) setPhase('done'); }}
        />
      </svg>

      <motion.div
        className="intro-brand"
        animate={leaving ? { y: -90, opacity: 0 } : { y: 0, opacity: 1 }}
        transition={{ duration: 0.45, ease: [0.55, 0, 0.75, 0] }}
      >
        <svg className="intro-mark" viewBox="0 0 64 64">
          {BLOCKS.map((b, i) => (
            <motion.rect
              key={b.fill}
              x={b.x} y={b.y} width={b.w} height={b.h} rx={8} fill={b.fill}
              style={{ transformBox: 'fill-box', originX: 0.5, originY: 0.5 }}
              initial={{ scale: 0, rotate: -30 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 420, damping: 18, delay: 0.1 + i * 0.09 }}
            />
          ))}
        </svg>
        <p className="intro-name">
          <span className="intro-name-base">Portfolio Builder</span>
          {/* The same words on top, uncovered left to right so the name "fills" with colour */}
          <motion.span
            className="intro-name-fill"
            initial={{ clipPath: 'inset(0% 100% 0% 0%)' }}
            animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
            transition={{ duration: 0.95, ease: [0.65, 0, 0.35, 1], delay: 0.45 }}
          >
            Portfolio Builder
          </motion.span>
        </p>
      </motion.div>
    </div>
  );
}
