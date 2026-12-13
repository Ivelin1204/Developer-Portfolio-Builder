import type { FontId } from '../types';

/* Fonts are bundled with the app (no Google Fonts request). Syne and Manrope
   load up front in main.tsx; the others load the first time they are picked. */
const loaders: Record<FontId, (() => Promise<unknown>) | null> = {
  syne: null,
  outfit: () => import('@fontsource-variable/outfit'),
  fraunces: () => import('@fontsource-variable/fraunces'),
  mono: () => Promise.all([
    import('@fontsource-variable/space-grotesk'),
    import('@fontsource/space-mono/400.css'),
    import('@fontsource/space-mono/700.css'),
  ]),
};

const started = new Set<FontId>();

export function ensureFont(id: FontId): void {
  const load = loaders[id];
  if (!load || started.has(id)) return;
  started.add(id);
  load().catch(() => started.delete(id));
}
