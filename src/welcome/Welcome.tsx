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
import { Logo } from '../ui/Logo';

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

function DemoReel() {
  const reduce = useReducedMotion();
  const [count, setCount] = useState(reduce ? demoSteps.length : 0);
  const [who, setWho] = useState(0);
  const t = useT();
  const lang = usePortfolioLang();
  const persona = t.demo[who % t.demo.length];

  useEffect(() => {
    if (reduce) return;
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
  }, [count, reduce]);

  return (
    <div className="demo" aria-hidden="true">
      <div className="demo-screen">
        <Portfolio data={buildDemo(count, persona)} ghosts lang={lang} />
      </div>
    </div>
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
          <motion.h1 className="welcome-title" style={{ '--title-chars': longestWord(t.title) } as CSSProperties}
            initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 160, damping: 22 }}>
            {t.title}
          </motion.h1>
          <motion.p className="welcome-lead"
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 160, damping: 22, delay: 0.12 }}>
            {t.lead}
          </motion.p>
          <motion.div className="welcome-cta"
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 160, damping: 22, delay: 0.22 }}>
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
        <DemoReel />
      </main>
    </motion.div>
  );
}
