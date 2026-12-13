import { AnimatePresence, motion } from 'motion/react';
import { Download, X } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { fontById, paletteById } from '../data/options';
import { prettyUrl } from '../lib/data';
import { ensureFont } from '../lib/fonts';
import { usePortfolio, usePortfolioData } from '../store';
import { framingOf } from '../data/professions';
import { DICTS, usePortfolioLang, useT } from '../i18n';
import type { Lang, PortfolioData } from '../types';
import './cv.css';

/** A4 at 96 dpi */
export const A4 = { w: 794, h: 1123 };

export function CvDocument({ data, lang }: { data: PortfolioData; lang: Lang }) {
  const { profile: p, skills } = data;
  const pf = DICTS[lang].pf;
  const palette = paletteById(data.design.palette);
  const font = fontById(data.design.font);
  const projects = data.projects.filter((x) => x.title.trim());
  const jobs = data.experience.filter((x) => x.role.trim() || x.company.trim());
  const schools = data.education.filter((x) => x.school.trim() || x.degree.trim());
  const contacts = [p.email, p.phone, p.location, p.website && prettyUrl(p.website), p.github && prettyUrl(p.github), p.linkedin && prettyUrl(p.linkedin)]
    .filter(Boolean) as string[];

  useEffect(() => ensureFont(data.design.font), [data.design.font]);

  return (
    <article className="cv" lang={lang} style={{ '--cv-accent': palette.accent, '--cv-display': font.display } as CSSProperties}>
      <header className="cv-head">
        <div>
          <h1>{p.name || pf.yourName}</h1>
          {p.role && <p className="cv-role">{p.role}</p>}
        </div>
        {p.avatar && <img src={p.avatar} alt="" className="cv-photo" />}
      </header>
      {contacts.length > 0 && <ul className="cv-contacts">{contacts.map((c) => <li key={c}>{c}</li>)}</ul>}

      <div className="cv-cols">
        <div className="cv-main">
          {p.about && (
            <section><h2>{pf.profile}</h2><p>{p.about}</p></section>
          )}
          {jobs.length > 0 && (
            <section>
              <h2>{pf.experience}</h2>
              {jobs.map((x) => (
                <div key={x.id} className="cv-entry">
                  <div className="cv-entry-top"><strong>{x.role}{x.role && x.company ? ', ' : ''}{x.company}</strong><span>{x.period}</span></div>
                  {x.description && <p>{x.description}</p>}
                </div>
              ))}
            </section>
          )}
          {projects.length > 0 && (
            <section>
              <h2>{pf.sections[framingOf(p.field)]}</h2>
              {projects.map((x) => (
                <div key={x.id} className="cv-entry">
                  <div className="cv-entry-top"><strong>{x.title}</strong>{x.link && <span>{prettyUrl(x.link)}</span>}</div>
                  {x.description && <p>{x.description}</p>}
                  {x.tech && <p className="cv-tech">{x.tech}</p>}
                </div>
              ))}
            </section>
          )}
        </div>
        <aside className="cv-side">
          {skills.length > 0 && (
            <section><h2>{pf.skills}</h2><ul className="cv-skills">{skills.map((s) => <li key={s}>{s}</li>)}</ul></section>
          )}
          {schools.length > 0 && (
            <section>
              <h2>{pf.education}</h2>
              {schools.map((x) => (
                <div key={x.id} className="cv-entry">
                  <strong>{x.school}</strong>
                  {x.degree && <p>{x.degree}</p>}
                  {x.period && <p className="cv-tech">{x.period}</p>}
                </div>
              ))}
            </section>
          )}
        </aside>
      </div>
    </article>
  );
}

/** Scales the A4 page down to fit the width of its container. */
export function CvPreview({ data, lang }: { data: PortfolioData; lang: Lang }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.6);

  useLayoutEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setScale(Math.min(1, (entry.contentRect.width - 2) / A4.w)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={wrap} className="cv-preview" style={{ height: A4.h * scale }}>
      <div className="cv-paper" style={{ transform: `scale(${scale})` }}>
        <CvDocument data={data} lang={lang} />
      </div>
    </div>
  );
}

/** The copy of the CV that the browser prints. Hidden on screen. */
export function PrintRoot() {
  const data = usePortfolioData();
  const lang = usePortfolioLang();
  return createPortal(<div id="print-root"><CvDocument data={data} lang={lang} /></div>, document.body);
}

export function downloadPdf() {
  const name = usePortfolio.getState().profile.name.trim();
  const previous = document.title;
  // Browsers use the page title as the default PDF file name.
  document.title = name ? `${name} CV` : 'CV';
  window.print();
  document.title = previous;
}

export function CvModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const data = usePortfolioData();
  const lang = usePortfolioLang();
  const t = useT();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="scrim cv-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
          <motion.div className="cv-modal" role="dialog" aria-modal="true" aria-labelledby="cv-title"
            initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 24, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 30 }}>
            <div className="cv-modal-bar">
              <h2 id="cv-title">{t.cvModal.title}</h2>
              <p>{t.cvModal.sub}</p>
              <button type="button" className="btn btn-primary" onClick={downloadPdf} autoFocus>
                <Download size={18} /> {t.cvModal.download}
              </button>
              <button type="button" className="icon-btn" onClick={onClose} aria-label={t.common.close}><X size={20} /></button>
            </div>
            <div className="cv-modal-body"><CvPreview data={data} lang={lang} /></div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
