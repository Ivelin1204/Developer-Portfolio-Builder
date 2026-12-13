import { usePortfolio } from '../store';

export function Logo() {
  const setScreen = usePortfolio((s) => s.setScreen);
  return (
    <button type="button" className="logo" onClick={() => setScreen('welcome')} aria-label="Portfolio Builder, back to start">
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <rect x="4" y="4" width="30" height="30" rx="9" fill="var(--flame)" />
        <rect x="38" y="4" width="22" height="30" rx="8" fill="var(--sun)" />
        <rect x="4" y="38" width="22" height="22" rx="8" fill="var(--sky)" />
        <rect x="30" y="38" width="30" height="22" rx="8" fill="var(--iris)" />
      </svg>
      <span>Portfolio Builder</span>
    </button>
  );
}
