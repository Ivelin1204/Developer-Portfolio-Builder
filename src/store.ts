import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { useShallow } from 'zustand/react/shallow';
import type { Design, Lang, ListKey, PortfolioData, Profile } from './types';
import { emptyData, normalizeData } from './lib/data';
import { detectLang } from './lib/lang';
import { STEPS } from './steps/registry';

const STORAGE_KEY = 'portfolio-builder:v3';
const LEGACY_KEY = 'portfolioBuilderData';

export type Screen = 'welcome' | 'build' | 'done';

interface State extends PortfolioData {
  screen: Screen;
  step: number;
  furthest: number;
  /** Language of the app interface */
  lang: Lang;

  setProfile: (patch: Partial<Profile>) => void;
  setDesign: (patch: Partial<Design>) => void;
  setSkills: (skills: string[]) => void;
  addItem: <K extends ListKey>(key: K, item: PortfolioData[K][number]) => void;
  updateItem: <K extends ListKey>(key: K, id: string, patch: Partial<PortfolioData[K][number]>) => void;
  removeItem: (key: ListKey, id: string) => void;

  goTo: (step: number) => void;
  next: () => void;
  back: () => void;
  setScreen: (screen: Screen) => void;
  setLang: (lang: Lang) => void;
  replaceData: (data: PortfolioData) => void;
  reset: () => void;
}

/** Storage that never throws: a full or blocked localStorage must not break the app. */
const safeStorage = {
  getItem: (name: string) => {
    try { return localStorage.getItem(name); } catch { return null; }
  },
  setItem: (name: string, value: string) => {
    try { localStorage.setItem(name, value); } catch (err) { console.warn('Could not save portfolio', err); }
  },
  removeItem: (name: string) => {
    try { localStorage.removeItem(name); } catch { /* ignore */ }
  },
};

/** Data saved by version 2 of the app (plain JS) is carried over once. */
function loadLegacy(): PortfolioData | null {
  const raw = safeStorage.getItem(LEGACY_KEY);
  if (!raw) return null;
  try { return normalizeData(JSON.parse(raw)); } catch { return null; }
}

const legacy = safeStorage.getItem(STORAGE_KEY) ? null : loadLegacy();
const lastStep = STEPS.length - 1;

export const usePortfolio = create<State>()(
  persist(
    (set) => ({
      ...(legacy ?? emptyData()),
      screen: 'welcome',
      step: 0,
      furthest: legacy ? lastStep : 0,
      lang: detectLang(),

      setProfile: (patch) => set((s) => ({ profile: { ...s.profile, ...patch } })),
      setDesign: (patch) => set((s) => ({ design: { ...s.design, ...patch } })),
      setSkills: (skills) => set({ skills }),
      addItem: (key, item) => set((s) => ({ [key]: [...s[key], item] }) as Partial<State>),
      updateItem: (key, id, patch) =>
        set((s) => ({ [key]: s[key].map((x) => (x.id === id ? { ...x, ...patch } : x)) }) as Partial<State>),
      removeItem: (key, id) =>
        set((s) => ({ [key]: (s[key] as { id: string }[]).filter((x) => x.id !== id) }) as Partial<State>),

      goTo: (step) => set((s) => ({
        screen: 'build',
        step: Math.max(0, Math.min(step, lastStep)),
        furthest: Math.max(s.furthest, Math.min(step, lastStep)),
      })),
      next: () => set((s) => (s.step >= lastStep
        ? { screen: 'done', furthest: lastStep }
        : { step: s.step + 1, furthest: Math.max(s.furthest, s.step + 1) })),
      back: () => set((s) => (s.step === 0 ? { screen: 'welcome' } : { step: s.step - 1 })),
      setScreen: (screen) => set({ screen }),
      setLang: (lang) => set({ lang }),
      replaceData: (data) => set({ ...data, furthest: lastStep }),
      reset: () => {
        safeStorage.removeItem(LEGACY_KEY);
        set({ ...emptyData(), screen: 'welcome', step: 0, furthest: 0 }); // keeps the chosen language
      },
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => safeStorage),
      partialize: ({ profile, skills, projects, experience, education, design, step, furthest, lang }) =>
        ({ profile, skills, projects, experience, education, design, step, furthest, lang }),
      merge: (persisted, current) => {
        // Nothing saved yet: keep the initial state (which may hold migrated v2 data).
        if (!persisted) return current;
        const p = persisted as Partial<State>;
        return {
          ...current,
          ...normalizeData(p),
          step: typeof p.step === 'number' ? Math.min(p.step, lastStep) : current.step,
          furthest: typeof p.furthest === 'number' ? Math.min(p.furthest, lastStep) : current.furthest,
          lang: p.lang === 'en' || p.lang === 'bg' ? p.lang : current.lang,
        };
      },
    },
  ),
);

/** The portfolio content only, re-rendering just when one of its parts changes. */
export const usePortfolioData = (): PortfolioData =>
  usePortfolio(useShallow((s) => ({
    profile: s.profile, skills: s.skills, projects: s.projects,
    experience: s.experience, education: s.education, design: s.design,
  })));
