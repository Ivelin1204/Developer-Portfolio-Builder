import { motion } from 'motion/react';
import { LANGS, useT } from '../i18n';
import { usePortfolio } from '../store';

/** EN / БГ switch for the app interface. */
export function LangSwitch() {
  const lang = usePortfolio((s) => s.lang);
  const setLang = usePortfolio((s) => s.setLang);
  const t = useT();
  return (
    <div className="lang-switch" role="radiogroup" aria-label={t.common.language}>
      {LANGS.map((l) => (
        <button key={l.id} type="button" role="radio" aria-checked={lang === l.id} lang={l.id}
          aria-label={l.name} className={lang === l.id ? 'is-on' : ''} onClick={() => setLang(l.id)}>
          {lang === l.id && <motion.span layoutId="lang-pill" className="lang-pill" transition={{ type: 'spring', stiffness: 500, damping: 36 }} />}
          <span className="seg-label">{l.short}</span>
        </button>
      ))}
    </div>
  );
}
