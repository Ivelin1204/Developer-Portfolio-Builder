import { FONTS, PALETTES, TEMPLATES } from '../data/options';
import { FIELD_IDS, fieldOfRole } from '../data/professions';
import type { Design, Education, Experience, PortfolioData, Profile, Project } from '../types';

export const uid = () => Math.random().toString(36).slice(2, 10);

export const emptyProfile = (): Profile => ({
  name: '', role: '', field: '', about: '', avatar: null,
  email: '', phone: '', location: '', website: '', github: '', linkedin: '',
});

export const defaultDesign = (): Design => ({
  template: 'bento', palette: 'flame', mode: 'light', font: 'syne', lang: 'auto',
});

export const emptyData = (): PortfolioData => ({
  profile: emptyProfile(),
  skills: [],
  projects: [],
  experience: [],
  education: [],
  design: defaultDesign(),
});

export const emptyProject = (): Project => ({ id: uid(), title: '', description: '', tech: '', link: '' });
export const emptyExperience = (): Experience => ({ id: uid(), role: '', company: '', period: '', description: '' });
export const emptyEducation = (): Education => ({ id: uid(), school: '', degree: '', period: '' });

type Loose = Record<string, unknown>;
const isObj = (v: unknown): v is Loose => typeof v === 'object' && v !== null && !Array.isArray(v);
const str = (v: unknown) => (typeof v === 'string' ? v : '');
const arr = (v: unknown): Loose[] => (Array.isArray(v) ? v.filter(isObj) : []);
const oneOf = <T extends string>(v: unknown, allowed: readonly T[], fallback: T): T =>
  allowed.includes(v as T) ? (v as T) : fallback;

/**
 * Turns anything that looks like portfolio data into a valid PortfolioData.
 * Accepts the current format, the v1 format (flat fields, `skills: [{ name }]`,
 * `jobTitle`, `duration`) and JSON exports (`{ version, data }`).
 */
export function normalizeData(input: unknown): PortfolioData {
  const raw: Loose = isObj(input) && isObj(input.data) ? input.data : isObj(input) ? input : {};
  const p: Loose = isObj(raw.profile) ? raw.profile : raw; // v1 kept profile fields at the top level
  const d: Loose = isObj(raw.design) ? raw.design : {};
  const base = defaultDesign();

  const avatar = str(p.avatar);
  const role = str(p.role) || str(p.jobTitle);
  // Data saved before fields existed came from the developer-only version of the app,
  // so a role that is not in the catalogue is treated as a tech role there.
  const field = 'field' in p
    ? oneOf(p.field, ['', ...FIELD_IDS] as const, '')
    : fieldOfRole(role) || (role ? 'tech' : '');

  return {
    profile: {
      name: str(p.name),
      role,
      field,
      about: str(p.about),
      avatar: avatar.startsWith('data:image/') ? avatar : null,
      email: str(p.email),
      phone: str(p.phone),
      location: str(p.location),
      website: str(p.website),
      github: str(p.github),
      linkedin: str(p.linkedin),
    },
    skills: (Array.isArray(raw.skills) ? raw.skills : [])
      .map((s) => (typeof s === 'string' ? s : isObj(s) ? str(s.name) : ''))
      .map((s) => s.trim())
      .filter((s, i, all) => s && all.indexOf(s) === i),
    projects: arr(raw.projects).map((x) => ({
      id: str(x.id) || uid(),
      title: str(x.title), description: str(x.description), tech: str(x.tech), link: str(x.link),
    })),
    experience: arr(raw.experience).map((x) => ({
      id: str(x.id) || uid(),
      role: str(x.role), company: str(x.company),
      period: str(x.period) || str(x.duration), description: str(x.description),
    })),
    education: arr(raw.education).map((x) => ({
      id: str(x.id) || uid(),
      school: str(x.school), degree: str(x.degree), period: str(x.period) || str(x.duration),
    })),
    design: {
      template: oneOf(d.template, TEMPLATES.map((t) => t.id), base.template),
      palette: oneOf(d.palette, PALETTES.map((t) => t.id), base.palette),
      mode: oneOf(d.mode, ['light', 'dark'] as const, base.mode),
      font: oneOf(d.font, FONTS.map((t) => t.id), base.font),
      lang: oneOf(d.lang, ['auto', 'en', 'bg'] as const, base.lang),
    },
  };
}

export function hasAnyContent(data: PortfolioData): boolean {
  const { profile: p } = data;
  return Boolean(
    p.name || p.role || p.about || p.avatar || p.email || data.skills.length ||
    data.projects.length || data.experience.length || data.education.length,
  );
}

export function safeUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^(javascript|data|vbscript):/i.test(trimmed)) return '';
  return `https://${trimmed}`;
}

/** "https://github.com/jane/" → "github.com/jane" */
export function prettyUrl(url: string): string {
  return url.trim().replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/\/$/, '');
}

export function initials(name: string): string {
  const letters = name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? '').join('');
  return letters || '?';
}

export const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? '';

/**
 * Length of the longest word, used to size big names so every word fits on one line.
 * Wide display fonts (Syne, Unbounded) would otherwise break long surnames mid-word.
 */
export const longestWord = (text: string) => Math.max(4, ...text.trim().split(/\s+/).map((w) => w.length));
