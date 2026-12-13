import { AnimatePresence, motion } from 'motion/react';
import { Ellipsis, FileDown, FileUp, RotateCcw } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useT } from '../i18n';
import { exportFlow, importFlow, startOverFlow } from '../lib/actions';

/** The "more" menu in the builder header: import, export and start over. */
export function Menu() {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const t = useT();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, [open]);

  const run = (fn: () => void) => () => { setOpen(false); fn(); };

  return (
    <div className="menu" ref={root}>
      <button type="button" className="icon-btn" aria-haspopup="menu" aria-expanded={open} aria-label={t.menu.more}
        onClick={() => setOpen((v) => !v)}>
        <Ellipsis size={20} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div role="menu" className="menu-pop"
            initial={{ opacity: 0, scale: 0.94, y: -6 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96, y: -4 }}
            transition={{ type: 'spring', stiffness: 520, damping: 34 }}>
            <button role="menuitem" type="button" onClick={run(importFlow)}><FileUp size={17} /> {t.menu.import}</button>
            <button role="menuitem" type="button" onClick={run(exportFlow)}><FileDown size={17} /> {t.menu.export}</button>
            <button role="menuitem" type="button" className="menu-danger" onClick={run(startOverFlow)}><RotateCcw size={17} /> {t.menu.startOver}</button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
