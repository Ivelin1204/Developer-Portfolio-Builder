import type { FontId, PaletteId, TemplateId } from '../types';

export const SKILL_SUGGESTIONS = [
  'JavaScript', 'TypeScript', 'React', 'Next.js', 'Vue.js', 'Svelte', 'Node.js', 'Python',
  'Java', 'C#', 'C++', 'Go', 'Rust', 'PHP', 'Swift', 'Kotlin', 'HTML', 'CSS', 'Tailwind CSS',
  'Sass', 'Express.js', 'Django', '.NET', 'GraphQL', 'REST APIs', 'PostgreSQL', 'MySQL',
  'MongoDB', 'Redis', 'Firebase', 'Supabase', 'Docker', 'Kubernetes', 'AWS', 'Azure',
  'Git', 'Linux', 'Vite', 'Jest', 'Figma', 'Unity', 'Three.js',
];

export interface Palette {
  id: PaletteId;
  accent: string;
  /** Secondary block colours used by the bento template */
  blocks: [string, string, string];
}

export const PALETTES: Palette[] = [
  { id: 'flame', accent: '#FF5A36', blocks: ['#FFD23F', '#7B61FF', '#3FC1FF'] },
  { id: 'iris', accent: '#7B61FF', blocks: ['#FF8FB8', '#FFD23F', '#2ED3A0'] },
  { id: 'sun', accent: '#FFD23F', blocks: ['#FF5A36', '#3FC1FF', '#7B61FF'] },
  { id: 'sky', accent: '#3FC1FF', blocks: ['#FF5A36', '#FFD23F', '#2ED3A0'] },
  { id: 'mint', accent: '#2ED3A0', blocks: ['#7B61FF', '#FFD23F', '#FF8FB8'] },
];

export interface FontOption {
  id: FontId;
  name: string;
  display: string;
  body: string;
}

/* Syne, Outfit and Space Grotesk have no Cyrillic. Unbounded (wide, bold, with
   Cyrillic) fills in for display text and Manrope for body text, so Bulgarian
   names and labels keep the same character. */
const FALLBACK = '"Manrope Variable", system-ui, sans-serif';
const DISPLAY_FALLBACK = `"Unbounded Variable", ${FALLBACK}`;

export const FONTS: FontOption[] = [
  { id: 'syne', name: 'Syne', display: `"Syne Variable", ${DISPLAY_FALLBACK}`, body: FALLBACK },
  { id: 'outfit', name: 'Outfit', display: `"Outfit Variable", ${FALLBACK}`, body: `"Outfit Variable", ${FALLBACK}` },
  { id: 'fraunces', name: 'Fraunces', display: `"Fraunces Variable", Georgia, serif`, body: FALLBACK },
  { id: 'mono', name: 'Space Mono', display: `"Space Grotesk Variable", ${DISPLAY_FALLBACK}`, body: `"Space Mono", ui-monospace, monospace` },
];

export const TEMPLATES: { id: TemplateId }[] = [{ id: 'bento' }, { id: 'editorial' }, { id: 'minimal' }];

export const paletteById = (id: PaletteId) => PALETTES.find((p) => p.id === id) ?? PALETTES[0];
export const fontById = (id: FontId) => FONTS.find((f) => f.id === id) ?? FONTS[0];
