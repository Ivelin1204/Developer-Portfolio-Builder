import { AnimatePresence, motion } from 'motion/react';
import { ImagePlus, Moon, Plus, Sun, Trash2, X } from 'lucide-react';
import { useMemo, useRef, useState, type FC, type KeyboardEvent } from 'react';
import { FONTS, PALETTES, SKILL_SUGGESTIONS, TEMPLATES } from '../data/options';
import { LANGS, useT, usePortfolioLang, type Dict } from '../i18n';
import { errorText } from '../lib/actions';
import { emptyEducation, emptyExperience, emptyProject, firstName } from '../lib/data';
import { resizeImage } from '../lib/files';
import { usePortfolio } from '../store';
import type { ListKey, PortfolioData } from '../types';
import { toast } from '../ui/feedback';
import { Area, Field } from '../ui/fields';
import type { StepId } from './registry';

export interface StepBodyProps { onSubmit: () => void }

export interface StepDef {
  id: StepId;
  label: (t: Dict) => string;
  question: (d: PortfolioData, t: Dict) => string;
  helper?: (t: Dict) => string;
  summary: (d: PortfolioData, t: Dict) => string | null;
  isComplete: (d: PortfolioData) => boolean;
  optional: boolean;
  skipLabel?: (t: Dict) => string;
  Body: FC<StepBodyProps>;
}

const submitOnEnter = (onSubmit: () => void) => (e: KeyboardEvent<HTMLInputElement>) => {
  if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
    e.preventDefault();
    onSubmit();
  }
};

const listSummary = (items: string[], t: Dict) => {
  const named = items.filter(Boolean);
  if (named.length === 0) return null;
  const head = named.slice(0, 2).join(', ');
  return named.length > 2 ? t.list.more(head, named.length - 2) : head;
};

/* ---------- Name ---------- */

function NameStep({ onSubmit }: StepBodyProps) {
  const name = usePortfolio((s) => s.profile.name);
  const setProfile = usePortfolio((s) => s.setProfile);
  const t = useT();
  return (
    <Field
      big
      {...t.steps.name.field}
      autoComplete="name"
      autoFocus
      value={name}
      onValue={(v) => setProfile({ name: v })}
      onKeyDown={submitOnEnter(onSubmit)}
    />
  );
}

/* ---------- Role ---------- */

function RoleStep({ onSubmit }: StepBodyProps) {
  const role = usePortfolio((s) => s.profile.role);
  const setProfile = usePortfolio((s) => s.setProfile);
  const t = useT();
  const input = useRef<HTMLInputElement>(null);
  const matches = useMemo(() => {
    const q = role.trim().toLowerCase();
    const list = q ? t.roles.filter((r) => r.toLowerCase().includes(q) && r !== role) : t.roles;
    return list.slice(0, 10);
  }, [role, t]);

  return (
    <>
      <Field
        big
        {...t.steps.role.field}
        autoFocus
        inputRef={input}
        value={role}
        onValue={(v) => setProfile({ role: v })}
        onKeyDown={submitOnEnter(onSubmit)}
      />
      {/* Focus returns to the field so Enter continues right after picking */}
      <Chips items={matches} onPick={(r) => { setProfile({ role: r }); input.current?.focus(); }} label={t.steps.role.suggestions} />
    </>
  );
}

/* ---------- About + photo ---------- */

function AboutStep() {
  const about = usePortfolio((s) => s.profile.about);
  const avatar = usePortfolio((s) => s.profile.avatar);
  const name = usePortfolio((s) => s.profile.name);
  const setProfile = usePortfolio((s) => s.setProfile);
  const t = useT().steps.about;

  const upload = async (file: File | undefined) => {
    if (!file) return;
    try {
      setProfile({ avatar: await resizeImage(file) });
    } catch (err) {
      toast(errorText(err), 'error');
    }
  };

  return (
    <div className="about-step">
      <div className="photo-picker">
        <label className="photo-drop" aria-label={avatar ? t.changePhoto : t.addPhoto}>
          {avatar ? <img src={avatar} alt={name} /> : <ImagePlus size={26} strokeWidth={1.8} />}
          <input type="file" accept="image/*" hidden onChange={(e) => { upload(e.target.files?.[0]); e.target.value = ''; }} />
        </label>
        <div className="photo-text">
          <strong>{avatar ? t.photoDone : t.addPhoto}</strong>
          <span>{avatar ? t.changePhotoHint : t.addPhotoHint}</span>
          {avatar && (
            <button type="button" className="link-btn" onClick={() => setProfile({ avatar: null })}>{t.removePhoto}</button>
          )}
        </div>
      </div>
      <Area
        {...t.bio}
        soft={320}
        autoFocus
        value={about}
        onValue={(v) => setProfile({ about: v })}
      />
    </div>
  );
}

/* ---------- Skills ---------- */

function SkillsStep() {
  const skills = usePortfolio((s) => s.skills);
  const setSkills = usePortfolio((s) => s.setSkills);
  const t = useT().steps.skills;
  const [draft, setDraft] = useState('');
  const input = useRef<HTMLInputElement>(null);

  const add = (raw: string) => {
    const skill = raw.trim().replace(/,$/, '');
    if (!skill) return;
    if (skills.some((s) => s.toLowerCase() === skill.toLowerCase())) {
      setDraft('');
      return;
    }
    setSkills([...skills, skill]);
    setDraft('');
  };

  const suggestions = useMemo(() => {
    const q = draft.trim().toLowerCase();
    return SKILL_SUGGESTIONS
      .filter((s) => !skills.includes(s))
      .filter((s) => !q || s.toLowerCase().includes(q))
      .slice(0, q ? 12 : 20);
  }, [draft, skills]);

  return (
    <>
      <Field
        {...t.field}
        autoFocus
        inputRef={input}
        value={draft}
        onValue={setDraft}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ',') && !e.nativeEvent.isComposing) {
            e.preventDefault();
            add(draft);
          } else if (e.key === 'Backspace' && !draft && skills.length) {
            setSkills(skills.slice(0, -1));
          }
        }}
      />
      {skills.length > 0 && (
        <div className="chips chips-picked" aria-label={t.yours}>
          <AnimatePresence initial={false}>
            {skills.map((s) => (
              <motion.button
                layout
                key={s}
                type="button"
                className="chip chip-picked"
                onClick={() => setSkills(skills.filter((x) => x !== s))}
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.6 }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                aria-label={t.remove(s)}
              >
                {s} <X size={14} strokeWidth={2.5} />
              </motion.button>
            ))}
          </AnimatePresence>
        </div>
      )}
      <Chips items={suggestions} onPick={(s) => { add(s); input.current?.focus(); }} label={t.popular} plus />
    </>
  );
}

/* ---------- Lists: projects, experience, education ---------- */

type ListName = 'projects' | 'experience' | 'education';
type Item = Record<string, string> & { id: string };

interface ListConfig {
  key: ListKey;
  create: () => PortfolioData[ListKey][number];
  title: (item: Item, t: Dict) => string;
  fields: { key: string; area?: boolean; wide?: boolean }[];
}

const LISTS: Record<ListName, ListConfig> = {
  projects: {
    key: 'projects', create: emptyProject,
    title: (x, t) => x.title || t.steps.projects.fresh,
    fields: [{ key: 'title' }, { key: 'link' }, { key: 'tech', wide: true }, { key: 'description', area: true }],
  },
  experience: {
    key: 'experience', create: emptyExperience,
    title: (x, t) => t.steps.experience.at(x.role, x.company) || t.steps.experience.fresh,
    fields: [{ key: 'role' }, { key: 'company' }, { key: 'period', wide: true }, { key: 'description', area: true }],
  },
  education: {
    key: 'education', create: emptyEducation,
    title: (x, t) => x.school || t.steps.education.fresh,
    fields: [{ key: 'school' }, { key: 'degree' }, { key: 'period', wide: true }],
  },
};

function ListStep({ name }: { name: ListName }) {
  const config = LISTS[name];
  const items = usePortfolio((s) => s[config.key]) as unknown as Item[];
  const addItem = usePortfolio((s) => s.addItem);
  const updateItem = usePortfolio((s) => s.updateItem);
  const removeItem = usePortfolio((s) => s.removeItem);
  const t = useT();
  const copy = t.steps[name];
  const [focusId, setFocusId] = useState<string | null>(null);

  const add = () => {
    const item = config.create();
    addItem(config.key, item);
    setFocusId(item.id);
  };

  return (
    <div className="list-step">
      <AnimatePresence initial={false}>
        {items.map((item) => (
          <motion.fieldset
            key={item.id}
            layout
            className="item-card"
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.15 } }}
            transition={{ type: 'spring', stiffness: 420, damping: 34 }}
          >
            <legend className="item-card-title">{config.title(item, t)}</legend>
            <button
              type="button"
              className="icon-btn item-remove"
              onClick={() => removeItem(config.key, item.id)}
              aria-label={t.steps.skills.remove(config.title(item, t))}
            >
              <Trash2 size={16} />
            </button>
            <div className="item-grid">
              {config.fields.map((f, i) => {
                const text = copy.fields[f.key];
                const onValue = (v: string) => updateItem(config.key, item.id, { [f.key]: v });
                return f.area ? (
                  <div key={f.key} className="span-2">
                    <Area {...text} value={item[f.key] ?? ''} onValue={onValue} />
                  </div>
                ) : (
                  <Field key={f.key} className={f.wide ? 'span-2' : ''} {...text}
                    autoFocus={i === 0 && focusId === item.id}
                    value={item[f.key] ?? ''} onValue={onValue} />
                );
              })}
            </div>
          </motion.fieldset>
        ))}
      </AnimatePresence>
      <motion.button layout type="button" className={`add-btn ${items.length ? '' : 'add-btn-first'}`} onClick={add}>
        <Plus size={18} strokeWidth={2.5} /> {copy.add}
      </motion.button>
    </div>
  );
}

/* ---------- Contact ---------- */

function ContactStep() {
  const p = usePortfolio((s) => s.profile);
  const setProfile = usePortfolio((s) => s.setProfile);
  const t = useT().steps.contact;
  return (
    <div className="item-grid">
      <Field {...t.email} type="email" autoComplete="email" autoFocus value={p.email} onValue={(v) => setProfile({ email: v })} />
      <Field {...t.city} value={p.location} onValue={(v) => setProfile({ location: v })} />
      <Field {...t.github} value={p.github} onValue={(v) => setProfile({ github: v })} />
      <Field {...t.linkedin} value={p.linkedin} onValue={(v) => setProfile({ linkedin: v })} />
      <Field {...t.website} value={p.website} onValue={(v) => setProfile({ website: v })} />
      <Field {...t.phone} type="tel" autoComplete="tel" value={p.phone} onValue={(v) => setProfile({ phone: v })} />
    </div>
  );
}

/* ---------- Style ---------- */

function StyleStep() {
  const design = usePortfolio((s) => s.design);
  const setDesign = usePortfolio((s) => s.setDesign);
  const portfolioLang = usePortfolioLang();
  const t = useT();
  const copy = t.steps.style;
  return (
    <div className="style-step">
      <div className="style-group" role="radiogroup" aria-label={copy.template}>
        <span className="field-label">{copy.template}</span>
        <div className="template-cards">
          {TEMPLATES.map(({ id }) => (
            <button key={id} type="button" role="radio" aria-checked={design.template === id}
              className={`template-card ${design.template === id ? 'is-on' : ''}`}
              onClick={() => setDesign({ template: id })}>
              <span className={`thumb thumb-${id}`} aria-hidden="true"><i /><i /><i /><i /></span>
              <strong>{t.templates[id].name}</strong>
              <span>{t.templates[id].blurb}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="style-row">
        <div className="style-group" role="radiogroup" aria-label={copy.colour}>
          <span className="field-label">{copy.colour}</span>
          <div className="swatches">
            {PALETTES.map((p) => (
              <button key={p.id} type="button" role="radio" aria-checked={design.palette === p.id}
                aria-label={t.palettes[p.id]} title={t.palettes[p.id]}
                className={`swatch ${design.palette === p.id ? 'is-on' : ''}`}
                style={{ background: p.accent }} onClick={() => setDesign({ palette: p.id })} />
            ))}
          </div>
        </div>
        <div className="style-group" role="radiogroup" aria-label={copy.mode}>
          <span className="field-label">{copy.mode}</span>
          <div className="segmented">
            <button type="button" role="radio" aria-checked={design.mode === 'light'}
              className={design.mode === 'light' ? 'is-on' : ''} onClick={() => setDesign({ mode: 'light' })}>
              <Sun size={16} /> {t.modes.light}
            </button>
            <button type="button" role="radio" aria-checked={design.mode === 'dark'}
              className={design.mode === 'dark' ? 'is-on' : ''} onClick={() => setDesign({ mode: 'dark' })}>
              <Moon size={16} /> {t.modes.dark}
            </button>
          </div>
        </div>
        <div className="style-group" role="radiogroup" aria-label={copy.portfolioLang}>
          <span className="field-label">{copy.portfolioLang}</span>
          <div className="segmented">
            {LANGS.map((l) => (
              <button key={l.id} type="button" role="radio" aria-checked={portfolioLang === l.id} lang={l.id}
                className={portfolioLang === l.id ? 'is-on' : ''} onClick={() => setDesign({ lang: l.id })}>
                {l.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="style-group" role="radiogroup" aria-label={copy.font}>
        <span className="field-label">{copy.font}</span>
        <div className="font-cards">
          {FONTS.map((f) => (
            <button key={f.id} type="button" role="radio" aria-checked={design.font === f.id}
              className={`font-card ${design.font === f.id ? 'is-on' : ''}`}
              onClick={() => setDesign({ font: f.id })}>
              <span style={{ fontFamily: f.display }}>Aa</span>
              {f.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------- Shared chips ---------- */

function Chips({ items, onPick, label, plus }: { items: string[]; onPick: (v: string) => void; label: string; plus?: boolean }) {
  if (items.length === 0) return null;
  return (
    <div className="chips" aria-label={label}>
      {items.map((item) => (
        <button key={item} type="button" className="chip" onClick={() => onPick(item)}>
          {plus && <Plus size={13} strokeWidth={2.5} />} {item}
        </button>
      ))}
    </div>
  );
}

/* ---------- Registry ---------- */

const ProjectsStep = () => <ListStep name="projects" />;
const ExperienceStep = () => <ListStep name="experience" />;
const EducationStep = () => <ListStep name="education" />;

export const STEP_DEFS: StepDef[] = [
  {
    id: 'name', optional: false,
    label: (t) => t.steps.name.label,
    question: (_, t) => t.steps.name.question,
    summary: (d) => d.profile.name.trim() || null,
    isComplete: (d) => d.profile.name.trim().length > 0,
    Body: NameStep,
  },
  {
    id: 'role', optional: false,
    label: (t) => t.steps.role.label,
    question: (d, t) => t.steps.role.question(firstName(d.profile.name)),
    summary: (d) => d.profile.role.trim() || null,
    isComplete: (d) => d.profile.role.trim().length > 0,
    Body: RoleStep,
  },
  {
    id: 'about', optional: true,
    label: (t) => t.steps.about.label,
    question: (_, t) => t.steps.about.question,
    helper: (t) => t.steps.about.helper,
    summary: (d, t) => {
      const text = d.profile.about.trim();
      if (!text) return d.profile.avatar ? t.steps.about.addedPhoto : null;
      return text.length > 90 ? `${text.slice(0, 90).trimEnd()}…` : text;
    },
    isComplete: (d) => Boolean(d.profile.about.trim() || d.profile.avatar),
    Body: AboutStep,
  },
  {
    id: 'skills', optional: true,
    label: (t) => t.steps.skills.label,
    question: (_, t) => t.steps.skills.question,
    helper: (t) => t.steps.skills.helper,
    summary: (d, t) => listSummary(d.skills, t),
    isComplete: (d) => d.skills.length > 0,
    Body: SkillsStep,
  },
  {
    id: 'projects', optional: true,
    label: (t) => t.steps.projects.label,
    question: (_, t) => t.steps.projects.question,
    helper: (t) => t.steps.projects.helper,
    summary: (d, t) => listSummary(d.projects.map((p) => p.title.trim()), t),
    isComplete: (d) => d.projects.some((p) => p.title.trim()),
    Body: ProjectsStep,
  },
  {
    id: 'experience', optional: true,
    label: (t) => t.steps.experience.label,
    skipLabel: (t) => t.steps.experience.skip,
    question: (_, t) => t.steps.experience.question,
    helper: (t) => t.steps.experience.helper,
    summary: (d, t) => listSummary(d.experience.map((x) => x.company.trim() || x.role.trim()), t),
    isComplete: (d) => d.experience.some((x) => x.role.trim() || x.company.trim()),
    Body: ExperienceStep,
  },
  {
    id: 'education', optional: true,
    label: (t) => t.steps.education.label,
    question: (_, t) => t.steps.education.question,
    helper: (t) => t.steps.education.helper,
    summary: (d, t) => listSummary(d.education.map((x) => x.school.trim()), t),
    isComplete: (d) => d.education.some((x) => x.school.trim() || x.degree.trim()),
    Body: EducationStep,
  },
  {
    id: 'contact', optional: true,
    label: (t) => t.steps.contact.label,
    question: (_, t) => t.steps.contact.question,
    helper: (t) => t.steps.contact.helper,
    summary: (d, t) => {
      const p = d.profile;
      const c = t.steps.contact;
      const parts = [p.email, p.github && 'GitHub', p.linkedin && 'LinkedIn', p.website && c.websiteWord, p.phone && c.phoneWord]
        .filter(Boolean) as string[];
      return parts.length ? parts.join(', ') : null;
    },
    isComplete: (d) => Boolean(d.profile.email || d.profile.github || d.profile.linkedin || d.profile.website || d.profile.phone),
    Body: ContactStep,
  },
  {
    id: 'style', optional: false,
    label: (t) => t.steps.style.label,
    question: (_, t) => t.steps.style.question,
    helper: (t) => t.steps.style.helper,
    summary: (d, t) => `${t.templates[d.design.template].name}, ${t.palettes[d.design.palette]}, ${t.modes[d.design.mode].toLowerCase()}`,
    isComplete: () => true,
    Body: StyleStep,
  },
];
