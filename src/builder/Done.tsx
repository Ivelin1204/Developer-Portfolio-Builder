import { motion } from 'motion/react';
import { FileJson, FileText, Pencil } from 'lucide-react';
import { exportFlow, startOverFlow } from '../lib/actions';
import { firstName } from '../lib/data';
import { usePortfolio } from '../store';
import { Logo } from '../ui/Logo';
import { Menu } from './Menu';

const rise = (i: number) => ({
  initial: { opacity: 0, y: 28 },
  animate: { opacity: 1, y: 0 },
  transition: { type: 'spring' as const, stiffness: 260, damping: 26, delay: 0.08 * i },
});

export function Done({ onOpenCv }: { onOpenCv: () => void }) {
  const name = usePortfolio((s) => s.profile.name);
  const goTo = usePortfolio((s) => s.goTo);
  const first = firstName(name);

  return (
    <div className="convo done">
      <header className="convo-top">
        <Logo />
        <Menu />
      </header>
      <div className="done-body">
        <motion.h1 className="done-title" {...rise(0)}>{first ? `Looking good, ${first}.` : 'Looking good.'}</motion.h1>
        <motion.p className="done-lead" {...rise(1)}>
          Your portfolio is saved in this browser. Take it with you as a PDF, or keep your answers as a file.
        </motion.p>
        <div className="done-actions">
          <motion.button type="button" className="action-card action-main" onClick={onOpenCv} {...rise(2)}>
            <FileText size={26} />
            <strong>Download your CV</strong>
            <span>One A4 page as a PDF, ready to send.</span>
          </motion.button>
          <motion.button type="button" className="action-card" onClick={exportFlow} {...rise(3)}>
            <FileJson size={24} />
            <strong>Export your answers</strong>
            <span>A JSON file you can import on another device.</span>
          </motion.button>
          <motion.button type="button" className="action-card" onClick={() => goTo(0)} {...rise(4)}>
            <Pencil size={24} />
            <strong>Edit your answers</strong>
            <span>Go back to the conversation.</span>
          </motion.button>
        </div>
        <button type="button" className="link-btn done-reset" onClick={startOverFlow}>Start over with a blank portfolio</button>
      </div>
    </div>
  );
}
