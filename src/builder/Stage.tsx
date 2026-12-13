import { motion } from 'motion/react';
import { Download, Moon, Sun, X } from 'lucide-react';
import { useState } from 'react';
import { TEMPLATES } from '../data/options';
import { CvPreview, downloadPdf } from '../cv/Cv';
import { Portfolio } from '../portfolio/Portfolio';
import { usePortfolio, usePortfolioData } from '../store';

type View = 'site' | 'cv';

/** The dark stage on the right: the live website or the CV, with quick style switches. */
export function Stage({ onClose }: { onClose?: () => void }) {
  const data = usePortfolioData();
  const screen = usePortfolio((s) => s.screen);
  const setDesign = usePortfolio((s) => s.setDesign);
  const [view, setView] = useState<View>('site');

  return (
    <div className="stage">
      <div className="stage-bar">
        <div className="segmented segmented-dark" role="tablist" aria-label="Preview">
          {(['site', 'cv'] as const).map((v) => (
            <button key={v} type="button" role="tab" aria-selected={view === v} className={view === v ? 'is-on' : ''} onClick={() => setView(v)}>
              {view === v && <motion.span layoutId="stage-tab" className="seg-pill" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
              <span className="seg-label">{v === 'site' ? 'Website' : 'CV'}</span>
            </button>
          ))}
        </div>

        {view === 'site' ? (
          <div className="stage-tools">
            <div className="segmented segmented-dark" role="radiogroup" aria-label="Template">
              {TEMPLATES.map((t) => (
                <button key={t.id} type="button" role="radio" aria-checked={data.design.template === t.id}
                  className={data.design.template === t.id ? 'is-on' : ''} onClick={() => setDesign({ template: t.id })}>
                  {data.design.template === t.id && <motion.span layoutId="stage-template" className="seg-pill" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
                  <span className="seg-label">{t.name}</span>
                </button>
              ))}
            </div>
            <button type="button" className="icon-btn icon-btn-dark"
              aria-label={data.design.mode === 'dark' ? 'Switch portfolio to light mode' : 'Switch portfolio to dark mode'}
              onClick={() => setDesign({ mode: data.design.mode === 'dark' ? 'light' : 'dark' })}>
              {data.design.mode === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </div>
        ) : (
          <button type="button" className="btn btn-accent btn-small" onClick={downloadPdf}>
            <Download size={16} /> Download PDF
          </button>
        )}

        {onClose && (
          <button type="button" className="icon-btn icon-btn-dark stage-close" onClick={onClose} aria-label="Close preview">
            <X size={20} />
          </button>
        )}
      </div>

      <div className="stage-frame">
        {view === 'site' ? (
          <div className="stage-screen">
            <Portfolio data={data} ghosts={screen === 'build'} />
          </div>
        ) : (
          <div className="stage-cv"><CvPreview data={data} /></div>
        )}
      </div>
    </div>
  );
}
