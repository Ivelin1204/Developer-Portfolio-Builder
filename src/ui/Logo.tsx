import { useT } from '../i18n';
import { usePortfolio } from '../store';

export function Logo() {
  const setScreen = usePortfolio((s) => s.setScreen);
  const t = useT();
  return (
    <button type="button" className="logo" onClick={() => setScreen('welcome')} aria-label={t.logo.home}>
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <rect x="4" y="4" width="30" height="30" rx="9" fill="var(--accent)" />
        <rect x="38" y="4" width="22" height="30" rx="8" fill="var(--sun)" />
        <rect x="4" y="38" width="22" height="22" rx="8" fill="var(--sky)" />
        <rect x="30" y="38" width="30" height="22" rx="8" fill="var(--flame)" />
      </svg>
      <span>{t.logo.name}</span>
    </button>
  );
}
