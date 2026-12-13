import type { FontId, PaletteId, TemplateId } from '../types';

export const ROLE_SUGGESTIONS = [
  'Frontend Developer', 'Backend Developer', 'Full-Stack Developer', 'Software Engineer',
  'Web Developer', 'Mobile Developer', 'Game Developer', 'UI/UX Designer',
  'DevOps Engineer', 'Data Scientist', 'Machine Learning Engineer', 'QA Engineer',
  'iOS Developer', 'Android Developer', 'Cloud Engineer', 'Security Engineer',
  'Data Engineer', 'Product Designer', 'Technical Lead', 'Freelance Developer',
];

export const SKILL_SUGGESTIONS = [
  'JavaScript', 'TypeScript', 'React', 'Next.js', 'Vue.js', 'Svelte', 'Node.js', 'Python',
  'Java', 'C#', 'C++', 'Go', 'Rust', 'PHP', 'Swift', 'Kotlin', 'HTML', 'CSS', 'Tailwind CSS',
  'Sass', 'Express.js', 'Django', '.NET', 'GraphQL', 'REST APIs', 'PostgreSQL', 'MySQL',
  'MongoDB', 'Redis', 'Firebase', 'Supabase', 'Docker', 'Kubernetes', 'AWS', 'Azure',
  'Git', 'Linux', 'Vite', 'Jest', 'Figma', 'Unity', 'Three.js',
];

export interface Palette {
  id: PaletteId;
  name: string;
  accent: string;
  /** Secondary block colours used by the bento template */
  blocks: [string, string, string];
}

export const PALETTES: Palette[] = [
  { id: 'flame', name: 'Flame', accent: '#FF5A36', blocks: ['#FFD23F', '#7B61FF', '#3FC1FF'] },
  { id: 'iris', name: 'Iris', accent: '#7B61FF', blocks: ['#FF8FB8', '#FFD23F', '#2ED3A0'] },
  { id: 'sun', name: 'Sun', accent: '#FFD23F', blocks: ['#FF5A36', '#3FC1FF', '#7B61FF'] },
  { id: 'sky', name: 'Sky', accent: '#3FC1FF', blocks: ['#FF5A36', '#FFD23F', '#2ED3A0'] },
  { id: 'mint', name: 'Mint', accent: '#2ED3A0', blocks: ['#7B61FF', '#FFD23F', '#FF8FB8'] },
];

export interface FontOption {
  id: FontId;
  name: string;
  display: string;
  body: string;
}

/* Manrope is the last fallback everywhere because it covers Cyrillic,
   so names typed in Bulgarian still render in a matching style. */
const FALLBACK = '"Manrope Variable", system-ui, sans-serif';

export const FONTS: FontOption[] = [
  { id: 'syne', name: 'Syne', display: `"Syne Variable", ${FALLBACK}`, body: FALLBACK },
  { id: 'outfit', name: 'Outfit', display: `"Outfit Variable", ${FALLBACK}`, body: `"Outfit Variable", ${FALLBACK}` },
  { id: 'fraunces', name: 'Fraunces', display: `"Fraunces Variable", Georgia, serif`, body: FALLBACK },
  { id: 'mono', name: 'Space Mono', display: `"Space Grotesk Variable", ${FALLBACK}`, body: `"Space Mono", ui-monospace, monospace` },
];

export const TEMPLATES: { id: TemplateId; name: string; blurb: string }[] = [
  { id: 'bento', name: 'Bento', blurb: 'Colourful blocks in a grid' },
  { id: 'editorial', name: 'Editorial', blurb: 'Huge type, magazine feel' },
  { id: 'minimal', name: 'Minimal', blurb: 'Quiet and focused' },
];

export const paletteById = (id: PaletteId) => PALETTES.find((p) => p.id === id) ?? PALETTES[0];
export const fontById = (id: FontId) => FONTS.find((f) => f.id === id) ?? FONTS[0];
