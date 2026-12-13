import { motion } from 'motion/react';
import type { CSSProperties } from 'react';
import { FileJson, FileText, Pencil } from 'lucide-react';
import { useT } from '../i18n';
import { exportFlow, startOverFlow } from '../lib/actions';
import { firstName, longestWord } from '../lib/data';
import { usePortfolio } from '../store';
import { LangSwitch } from '../ui/LangSwitch';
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
  const t = useT().done;

  return (
    <div className="convo done">
      <header className="convo-top">
        <Logo />
        <div className="top-actions">
          <LangSwitch />
          <Menu />
        </div>
      </header>
      <div className="done-body">
        <motion.h1 className="done-title" style={{ '--title-chars': longestWord(t.title(first)) } as CSSProperties} {...rise(0)}>
          {t.title(first)}
        </motion.h1>
        <motion.p className="done-lead" {...rise(1)}>
          {t.lead}
        </motion.p>
        <div className="done-actions">
          <motion.button type="button" className="action-card action-main" onClick={onOpenCv} {...rise(2)}>
            <FileText size={26} />
            <strong>{t.cvTitle}</strong>
            <span>{t.cvText}</span>
          </motion.button>
          <motion.button type="button" className="action-card" onClick={exportFlow} {...rise(3)}>
            <FileJson size={24} />
            <strong>{t.exportTitle}</strong>
            <span>{t.exportText}</span>
          </motion.button>
          <motion.button type="button" className="action-card" onClick={() => goTo(0)} {...rise(4)}>
            <Pencil size={24} />
            <strong>{t.editTitle}</strong>
            <span>{t.editText}</span>
          </motion.button>
        </div>
        <button type="button" className="link-btn done-reset" onClick={startOverFlow}>{t.startOver}</button>
      </div>
    </div>
  );
}
