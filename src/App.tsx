import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { Eye } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Conversation } from './builder/Conversation';
import { Done } from './builder/Done';
import { Stage } from './builder/Stage';
import { CvModal, PrintRoot } from './cv/Cv';
import { DICTS, useT } from './i18n';
import { Intro } from './intro/Intro';
import { Cursor } from './ui/Cursor';
import { usePortfolio } from './store';
import { ConfirmHost, Toasts } from './ui/feedback';
import { Welcome } from './welcome/Welcome';

function Builder({ onOpenCv }: { onOpenCv: () => void }) {
  const screen = usePortfolio((s) => s.screen);
  const [previewOpen, setPreviewOpen] = useState(false);
  const t = useT();

  // Keep the page behind the mobile preview from scrolling.
  useEffect(() => {
    document.body.classList.toggle('no-scroll', previewOpen);
    return () => document.body.classList.remove('no-scroll');
  }, [previewOpen]);

  return (
    <motion.div className="builder" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="builder-left">
        {screen === 'done' ? <Done onOpenCv={onOpenCv} /> : <Conversation />}
      </div>
      <div className={`builder-right ${previewOpen ? 'is-open' : ''}`}>
        <Stage onClose={() => setPreviewOpen(false)} />
      </div>
      <button type="button" className="preview-fab" onClick={() => setPreviewOpen(true)}>
        <Eye size={18} /> {t.common.preview}
      </button>
    </motion.div>
  );
}

export default function App() {
  const screen = usePortfolio((s) => s.screen);
  const lang = usePortfolio((s) => s.lang);
  const [cvOpen, setCvOpen] = useState(false);

  // Keeps the page language and title in step with the switch (screen readers, translation tools, tab title).
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = DICTS[lang].meta.title;
  }, [lang]);

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence mode="wait">
        {screen === 'welcome' ? <Welcome key="welcome" /> : <Builder key="builder" onOpenCv={() => setCvOpen(true)} />}
      </AnimatePresence>
      <CvModal open={cvOpen} onClose={() => setCvOpen(false)} />
      <Intro />
      <Cursor />
      <PrintRoot />
      <ConfirmHost />
      <Toasts />
    </MotionConfig>
  );
}
