import type { Lang } from '../types';

/** First visit: Bulgarian browsers get Bulgarian, everyone else English. */
export function detectLang(): Lang {
  const langs = typeof navigator === 'undefined' ? [] : navigator.languages ?? [navigator.language];
  return langs.some((l) => l?.toLowerCase().startsWith('bg')) ? 'bg' : 'en';
}
