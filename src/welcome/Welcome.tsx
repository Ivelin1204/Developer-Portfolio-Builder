import { motion, useReducedMotion } from 'motion/react';
import { FileUp } from 'lucide-react';
import { useEffect, useState, type CSSProperties } from 'react';
import { useT, usePortfolioLang, type Dict } from '../i18n';
import { importFlow, startOverFlow } from '../lib/actions';
import { emptyData, firstName, hasAnyContent, longestWord } from '../lib/data';
import { Portfolio } from '../portfolio/Portfolio';
import { STEPS } from '../steps/registry';
import { usePortfolio, usePortfolioData } from '../store';
import type { PortfolioData } from '../types';
import { LangSwitch } from '../ui/LangSwitch';
import { useIntro } from '../intro/Intro';
import { aiEnabled } from '../lib/ai';
import { Logo } from '../ui/Logo';
import { SplitReveal } from '../ui/SplitReveal';

type Persona = Dict['demo'][number];

/* The demo types in one answer at a time, then moves on to the next person. */
const demoSteps: ((d: PortfolioData, x: Persona) => void)[] = [
  (d, x) => { d.profile.name = x.name; d.profile.field = x.field; },
  (d, x) => { d.profile.role = x.role; },
  (d, x) => { d.profile.location = x.location; d.profile.about = x.about; },
  (d, x) => { d.skills = x.skills; },
  (d, x) => { d.projects = [{ id: 'p1', link: x.field === 'tech' ? 'x' : '', ...x.projects[0] }]; },
  (d, x) => { d.projects = [...d.projects, { id: 'p2', link: x.field === 'tech' ? 'x' : '', ...x.projects[1] }]; },
  (d, x) => { d.profile.email = x.email; d.profile.linkedin = 'x'; },
];

function buildDemo(count: number, persona: Persona): PortfolioData {
  const d = emptyData();
  demoSteps.slice(0, count).forEach((apply) => apply(d, persona));
  return d;
}

function DemoReel({ play }: { play: boolean }) {
  const reduce = useReducedMotion();
  const [count, setCount] = useState(reduce ? demoSteps.length : 0);
  const [who, setWho] = useState(0);
  const t = useT();
  const lang = usePortfolioLang();
  const persona = t.demo[who % t.demo.length];

  useEffect(() => {
    if (reduce || !play) return; // waits for the opening curtain to lift
    const done = count >= demoSteps.length;
    const t = setTimeout(() => {
      if (done) {
        setWho((w) => w + 1);
        setCount(0);
      } else {
        setCount(count + 1);
      }
    }, done ? 2800 : count === 0 ? 600 : 950);
    return () => clearTimeout(t);
  }, [count, reduce, play]);

  return (
    <motion.div
      className="demo"
      aria-hidden="true"
      initial={{ opacity: 0, y: 40, scale: 0.94 }}
      animate={play ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 40, scale: 0.94 }}
      transition={{ type: 'spring', stiffness: 120, damping: 20, delay: 0.25 }}
    >
      <div className="demo-screen">
        <Portfolio data={buildDemo(count, persona)} ghosts lang={lang} />
      </div>
    </motion.div>
  );
}

export function Welcome() {
  const data = usePortfolioData();
  const furthest = usePortfolio((s) => s.furthest);
  const goTo = usePortfolio((s) => s.goTo);
  const setScreen = usePortfolio((s) => s.setScreen);
  const saved = hasAnyContent(data);
  const first = firstName(data.profile.name);
  const t = useT().welcome;
  // Everything below starts once the opening curtain begins to lift (at once on later visits).
  const play = useIntro((s) => s.phase !== 'playing');
  const rise = (delay: number) => ({
    initial: { opacity: 0, y: 22 },
    animate: play ? { opacity: 1, y: 0 } : { opacity: 0, y: 22 },
    transition: { type: 'spring' as const, stiffness: 160, damping: 22, delay },
  });

  const resume = () => (furthest >= STEPS.length - 1 ? setScreen('done') : goTo(furthest));

  return (
    <motion.div className="welcome" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <header className="welcome-top">
        <Logo />
        <div className="top-actions">
          <LangSwitch />
          <button type="button" className="btn btn-ghost btn-small" onClick={importFlow}>
            <FileUp size={16} /> <span className="hide-narrow">{t.import}</span>
          </button>
        </div>
      </header>

      <main className="welcome-main">
        <div className="welcome-copy">
          <SplitReveal
            className="welcome-title"
            style={{ '--title-chars': longestWord(t.title) } as CSSProperties}
            text={t.title}
            play={play}
          />
          <motion.p className="welcome-lead" {...rise(0.55)}>
            <span className="lead-long">{aiEnabled ? t.leadAI : t.lead}</span>
            <span className="lead-short">{t.leadShort}</span>
          </motion.p>
          <motion.div className="welcome-cta" {...rise(0.68)}>
            {saved ? (
              <>
                <button type="button" className="btn btn-primary btn-big" onClick={resume}>
                  {first ? t.continueAs(first) : t.continueGeneric}
                </button>
                <button type="button" className="btn btn-ghost btn-big" onClick={startOverFlow}>{t.startFresh}</button>
              </>
            ) : (
              <button type="button" className="btn btn-primary btn-big" onClick={() => goTo(0)}>{t.start}</button>
            )}
          </motion.div>
        </div>
        <DemoReel play={play} />
      </main>
    </motion.div>
  );
}
