import { motion } from 'motion/react';
import { Download, Moon, Sun, X } from 'lucide-react';
import { useState } from 'react';
import { TEMPLATES } from '../data/options';
import { usePortfolioLang, useT } from '../i18n';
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
  const lang = usePortfolioLang();
  const t = useT();

  return (
    <div className="stage">
      <div className="stage-bar">
        <div className="segmented segmented-dark" role="tablist" aria-label={t.stage.tabs}>
          {(['site', 'cv'] as const).map((v) => (
            <button key={v} type="button" role="tab" aria-selected={view === v} className={view === v ? 'is-on' : ''} onClick={() => setView(v)}>
              {view === v && <motion.span layoutId="stage-tab" className="seg-pill" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
              <span className="seg-label">{v === 'site' ? t.stage.website : t.stage.cv}</span>
            </button>
          ))}
        </div>

        {view === 'site' ? (
          <div className="stage-tools">
            <div className="segmented segmented-dark" role="radiogroup" aria-label={t.stage.template}>
              {TEMPLATES.map(({ id }) => (
                <button key={id} type="button" role="radio" aria-checked={data.design.template === id}
                  className={data.design.template === id ? 'is-on' : ''} onClick={() => setDesign({ template: id })}>
                  {data.design.template === id && <motion.span layoutId="stage-template" className="seg-pill" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
                  <span className="seg-label">{t.templates[id].name}</span>
                </button>
              ))}
            </div>
            <button type="button" className="icon-btn icon-btn-dark"
              aria-label={data.design.mode === 'dark' ? t.stage.toLight : t.stage.toDark}
              onClick={() => setDesign({ mode: data.design.mode === 'dark' ? 'light' : 'dark' })}>
              {data.design.mode === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </div>
        ) : (
          <button type="button" className="btn btn-accent btn-small" onClick={downloadPdf}>
            <Download size={16} /> {t.stage.download}
          </button>
        )}

        {onClose && (
          <button type="button" className="icon-btn icon-btn-dark stage-close" onClick={onClose} aria-label={t.stage.close}>
            <X size={20} />
          </button>
        )}
      </div>

      <div className="stage-frame">
        {view === 'site' ? (
          <div className="stage-screen">
            <Portfolio data={data} ghosts={screen === 'build'} lang={lang} />
          </div>
        ) : (
          <div className="stage-cv"><CvPreview data={data} lang={lang} /></div>
        )}
      </div>
    </div>
  );
}
