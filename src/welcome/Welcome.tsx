import { motion, useReducedMotion } from 'motion/react';
import { FileUp } from 'lucide-react';
import { useEffect, useState } from 'react';
import { importFlow, startOverFlow } from '../lib/actions';
import { emptyData, firstName, hasAnyContent } from '../lib/data';
import { Portfolio } from '../portfolio/Portfolio';
import { STEPS } from '../steps/registry';
import { usePortfolio, usePortfolioData } from '../store';
import type { PortfolioData } from '../types';
import { Logo } from '../ui/Logo';

/* The demo answers the reel types in, one step at a time. */
const demoSteps: ((d: PortfolioData) => void)[] = [
  (d) => { d.profile.name = 'Mira Petrova'; },
  (d) => { d.profile.role = 'Frontend Developer'; },
  (d) => { d.profile.location = 'Plovdiv'; d.profile.about = 'I turn messy product ideas into fast, friendly interfaces.'; },
  (d) => { d.skills = ['React', 'TypeScript', 'Figma', 'Node.js', 'CSS']; },
  (d) => { d.projects = [{ id: 'p1', title: 'Trailmap', description: 'Offline hiking maps for the Rhodopes.', tech: 'React Native', link: 'x' }]; },
  (d) => { d.projects = [...d.projects, { id: 'p2', title: 'Pantry', description: 'Recipes from what is left in your fridge.', tech: 'Next.js', link: 'x' }]; },
  (d) => { d.profile.email = 'mira@example.com'; d.profile.github = 'x'; },
];

function buildDemo(count: number): PortfolioData {
  const d = emptyData();
  demoSteps.slice(0, count).forEach((apply) => apply(d));
  return d;
}

function DemoReel() {
  const reduce = useReducedMotion();
  const [count, setCount] = useState(reduce ? demoSteps.length : 0);

  useEffect(() => {
    if (reduce) return;
    const done = count >= demoSteps.length;
    const t = setTimeout(() => setCount(done ? 0 : count + 1), done ? 3200 : count === 0 ? 700 : 1050);
    return () => clearTimeout(t);
  }, [count, reduce]);

  return (
    <div className="demo" aria-hidden="true">
      <div className="demo-screen">
        <Portfolio data={buildDemo(count)} ghosts />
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

  const resume = () => (furthest >= STEPS.length - 1 ? setScreen('done') : goTo(furthest));

  return (
    <motion.div className="welcome" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <header className="welcome-top">
        <Logo />
        <button type="button" className="btn btn-ghost btn-small" onClick={importFlow}>
          <FileUp size={16} /> Import answers
        </button>
      </header>

      <main className="welcome-main">
        <div className="welcome-copy">
          <motion.h1 className="welcome-title"
            initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 160, damping: 22 }}>
            Answer nine questions. Get a portfolio.
          </motion.h1>
          <motion.p className="welcome-lead"
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 160, damping: 22, delay: 0.12 }}>
            Type your answers and watch your site build itself next to them. When you are done, download it as a one-page PDF CV.
            No account, and nothing leaves your browser.
          </motion.p>
          <motion.div className="welcome-cta"
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 160, damping: 22, delay: 0.22 }}>
            {saved ? (
              <>
                <button type="button" className="btn btn-primary btn-big" onClick={resume}>
                  {first ? `Continue as ${first}` : 'Continue where you left off'}
                </button>
                <button type="button" className="btn btn-ghost btn-big" onClick={startOverFlow}>Start fresh</button>
              </>
            ) : (
              <button type="button" className="btn btn-primary btn-big" onClick={() => goTo(0)}>Start building</button>
            )}
          </motion.div>
        </div>
        <DemoReel />
      </main>
    </motion.div>
  );
}
