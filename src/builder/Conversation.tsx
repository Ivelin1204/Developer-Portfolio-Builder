import { motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, CornerDownLeft, Pencil } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useT } from '../i18n';
import { STEP_DEFS } from '../steps';
import { usePortfolio, usePortfolioData } from '../store';
import { LangSwitch } from '../ui/LangSwitch';
import { Logo } from '../ui/Logo';
import { Menu } from './Menu';

export function Conversation() {
  const step = usePortfolio((s) => s.step);
  const furthest = usePortfolio((s) => s.furthest);
  const goTo = usePortfolio((s) => s.goTo);
  const next = usePortfolio((s) => s.next);
  const back = usePortfolio((s) => s.back);
  const data = usePortfolioData();
  const t = useT();
  const reduce = useReducedMotion();
  const activeRef = useRef<HTMLElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [nudge, setNudge] = useState(0);

  const def = STEP_DEFS[step];
  const complete = def.isComplete(data);
  const isLast = step === STEP_DEFS.length - 1;

  const submit = () => {
    if (!def.optional && !complete) {
      setNudge((n) => n + 1); // shakes the question to point at what is missing
      return;
    }
    next();
  };

  // Bring the current question to the top, leaving the previous answer visible above it.
  useEffect(() => {
    const t = setTimeout(() => {
      const el = activeRef.current;
      const box = scrollRef.current;
      if (!el || !box) return;
      box.scrollTo({ top: Math.max(0, el.offsetTop - 96), behavior: reduce ? 'auto' : 'smooth' });
    }, 80);
    return () => clearTimeout(t);
  }, [step, reduce]);

  const primaryLabel = isLast
    ? t.common.finish
    : def.optional && !complete ? (def.skipLabel?.(t) ?? t.common.skip) : t.common.continue;

  return (
    <div className="convo">
      <header className="convo-top">
        <Logo />
        <nav className="progress" aria-label={t.progress.label}>
          <span className="progress-count">{t.progress.count(step + 1, STEP_DEFS.length)}</span>
          <ol>
            {STEP_DEFS.map((s, i) => (
              <li key={s.id}>
                <button
                  type="button"
                  className={`${i === step ? 'is-now' : ''} ${i <= furthest ? 'is-reached' : ''}`}
                  disabled={i > furthest}
                  aria-current={i === step ? 'step' : undefined}
                  aria-label={`${s.label(t, data)}${i > furthest ? ` (${t.progress.notReached})` : ''}`}
                  title={s.label(t, data)}
                  onClick={() => goTo(i)}
                />
              </li>
            ))}
          </ol>
        </nav>
        <div className="top-actions">
          <LangSwitch />
          <Menu />
        </div>
      </header>

      <div className="convo-scroll" ref={scrollRef}>
        <div className="convo-thread">
          {STEP_DEFS.slice(0, furthest + 1).map((s, i) => {
            if (i === step) {
              const Body = s.Body;
              return (
                <motion.section
                  key={s.id}
                  ref={activeRef}
                  className="turn turn-active"
                  aria-labelledby={`q-${s.id}`}
                  initial={reduce ? false : { opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                >
                  <motion.h1
                    id={`q-${s.id}`}
                    className="question"
                    key={nudge}
                    animate={nudge && !reduce ? { x: [0, -10, 10, -6, 6, 0] } : undefined}
                    transition={{ duration: 0.4 }}
                  >
                    {s.question(data, t)}
                  </motion.h1>
                  {s.helper && <p className="helper">{s.helper(t, data)}</p>}
                  <div className="turn-body">
                    <Body onSubmit={submit} />
                  </div>
                </motion.section>
              );
            }
            // A step left empty with its own skip answer ("I'm just starting out") shows that answer.
            const summary = s.summary(data, t) ?? s.skipLabel?.(t) ?? null;
            return (
              <motion.button
                layout="position"
                key={s.id}
                type="button"
                className="turn turn-done"
                onClick={() => goTo(i)}
                aria-label={t.turn.edit(s.label(t, data), summary ?? t.turn.skipped)}
              >
                <span className="turn-q">{s.question(data, t)}</span>
                <span className={`bubble ${summary ? '' : 'bubble-skipped'}`}>
                  {summary ?? t.turn.skipped}
                  <Pencil size={14} className="bubble-edit" aria-hidden="true" />
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>

      <footer className="convo-foot">
        <button type="button" className="btn btn-ghost" onClick={back}>
          <ArrowLeft size={18} /> {t.common.back}
        </button>
        {/* The button itself never unmounts; only its label animates, so it can't go missing mid-transition. */}
        <button
          type="button"
          className={`btn ${def.optional && !complete && !isLast ? 'btn-soft' : 'btn-primary'}`}
          onClick={submit}
        >
          <motion.span key={primaryLabel} initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.16 }}>
            {primaryLabel}
          </motion.span>
          {(def.id === 'name' || def.id === 'role') && <kbd aria-hidden="true"><CornerDownLeft size={14} /></kbd>}
        </button>
      </footer>
    </div>
  );
}
