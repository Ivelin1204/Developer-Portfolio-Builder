import { AnimatePresence, motion } from 'motion/react';
import { ImagePlus, Moon, Plus, Sun, Trash2, X } from 'lucide-react';
import { useMemo, useRef, useState, type FC, type KeyboardEvent } from 'react';
import { FONTS, PALETTES, ROLE_SUGGESTIONS, SKILL_SUGGESTIONS, TEMPLATES } from '../data/options';
import { emptyEducation, emptyExperience, emptyProject, firstName } from '../lib/data';
import { resizeImage } from '../lib/files';
import { usePortfolio } from '../store';
import type { ListKey, PortfolioData } from '../types';
import { toast } from '../ui/feedback';
import { Area, Field } from '../ui/fields';
import { STEPS, type StepId } from './registry';

export interface StepBodyProps { onSubmit: () => void }

export interface StepDef {
  id: StepId;
  label: string;
  question: (d: PortfolioData) => string;
  helper?: string;
  summary: (d: PortfolioData) => string | null;
  isComplete: (d: PortfolioData) => boolean;
  optional: boolean;
  skipLabel?: string;
  Body: FC<StepBodyProps>;
}

const submitOnEnter = (onSubmit: () => void) => (e: KeyboardEvent<HTMLInputElement>) => {
  if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
    e.preventDefault();
    onSubmit();
  }
};

const listSummary = (items: string[], noun: string) => {
  const named = items.filter(Boolean);
  if (named.length === 0) return null;
  const head = named.slice(0, 2).join(', ');
  return named.length > 2 ? `${head} and ${named.length - 2} more` : head || `${named.length} ${noun}`;
};

/* ---------- Name ---------- */

function NameStep({ onSubmit }: StepBodyProps) {
  const name = usePortfolio((s) => s.profile.name);
  const setProfile = usePortfolio((s) => s.setProfile);
  return (
    <Field
      big
      label="Your full name"
      placeholder="Jane Doe"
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
  const input = useRef<HTMLInputElement>(null);
  const matches = useMemo(() => {
    const q = role.trim().toLowerCase();
    const list = q ? ROLE_SUGGESTIONS.filter((r) => r.toLowerCase().includes(q) && r !== role) : ROLE_SUGGESTIONS;
    return list.slice(0, 10);
  }, [role]);

  return (
    <>
      <Field
        big
        label="Your role or job title"
        placeholder="Full-Stack Developer"
        autoFocus
        inputRef={input}
        value={role}
        onValue={(v) => setProfile({ role: v })}
        onKeyDown={submitOnEnter(onSubmit)}
      />
      {/* Focus returns to the field so Enter continues right after picking */}
      <Chips items={matches} onPick={(r) => { setProfile({ role: r }); input.current?.focus(); }} label="Suggested roles" />
    </>
  );
}

/* ---------- About + photo ---------- */

function AboutStep() {
  const about = usePortfolio((s) => s.profile.about);
  const avatar = usePortfolio((s) => s.profile.avatar);
  const name = usePortfolio((s) => s.profile.name);
  const setProfile = usePortfolio((s) => s.setProfile);

  const upload = async (file: File | undefined) => {
    if (!file) return;
    try {
      setProfile({ avatar: await resizeImage(file) });
    } catch (err) {
      toast((err as Error).message, 'error');
    }
  };

  return (
    <div className="about-step">
      <div className="photo-picker">
        <label className="photo-drop" aria-label={avatar ? 'Change photo' : 'Add a photo'}>
          {avatar ? <img src={avatar} alt={name} /> : <ImagePlus size={26} strokeWidth={1.8} />}
          <input type="file" accept="image/*" hidden onChange={(e) => { upload(e.target.files?.[0]); e.target.value = ''; }} />
        </label>
        <div className="photo-text">
          <strong>{avatar ? 'Looking sharp' : 'Add a photo'}</strong>
          <span>{avatar ? 'Click the photo to change it.' : 'Optional. A clear headshot works best.'}</span>
          {avatar && (
            <button type="button" className="link-btn" onClick={() => setProfile({ avatar: null })}>Remove photo</button>
          )}
        </div>
      </div>
      <Area
        label="A short bio"
        placeholder="I build fast, accessible web apps and care about the details people notice."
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
        label="Add a skill"
        placeholder="Type and press Enter"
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
        <div className="chips chips-picked" aria-label="Your skills">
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
                aria-label={`Remove ${s}`}
              >
                {s} <X size={14} strokeWidth={2.5} />
              </motion.button>
            ))}
          </AnimatePresence>
        </div>
      )}
      <Chips items={suggestions} onPick={(s) => { add(s); input.current?.focus(); }} label="Popular skills" plus />
    </>
  );
}

/* ---------- Lists: projects, experience, education ---------- */

interface ListConfig {
  key: ListKey;
  noun: string;
  addLabel: string;
  create: () => PortfolioData[ListKey][number];
  title: (item: Record<string, string>) => string;
  fields: { key: string; label: string; placeholder: string; area?: boolean; wide?: boolean }[];
}

const LISTS: Record<'projects' | 'experience' | 'education', ListConfig> = {
  projects: {
    key: 'projects', noun: 'project', addLabel: 'Add a project', create: emptyProject,
    title: (x) => x.title || 'New project',
    fields: [
      { key: 'title', label: 'Name', placeholder: 'Task Manager' },
      { key: 'link', label: 'Link', placeholder: 'github.com/you/project' },
      { key: 'tech', label: 'Built with', placeholder: 'React, TypeScript, Supabase', wide: true },
      { key: 'description', label: 'What it does', placeholder: 'A shared task board with drag and drop and due dates.', area: true },
    ],
  },
  experience: {
    key: 'experience', noun: 'job', addLabel: 'Add a job', create: emptyExperience,
    title: (x) => [x.role, x.company].filter(Boolean).join(' at ') || 'New job',
    fields: [
      { key: 'role', label: 'Role', placeholder: 'Frontend Developer' },
      { key: 'company', label: 'Company', placeholder: 'Acme Inc.' },
      { key: 'period', label: 'When', placeholder: '2023 – now', wide: true },
      { key: 'description', label: 'What you did', placeholder: 'Built the customer dashboard and the design system.', area: true },
    ],
  },
  education: {
    key: 'education', noun: 'school', addLabel: 'Add a school or course', create: emptyEducation,
    title: (x) => x.school || 'New school',
    fields: [
      { key: 'school', label: 'School or course', placeholder: 'Sofia University' },
      { key: 'degree', label: 'Degree', placeholder: 'B.Sc. Computer Science' },
      { key: 'period', label: 'When', placeholder: '2019 – 2023', wide: true },
    ],
  },
};

function ListStep({ config }: { config: ListConfig }) {
  const items = usePortfolio((s) => s[config.key]) as unknown as (Record<string, string> & { id: string })[];
  const addItem = usePortfolio((s) => s.addItem);
  const updateItem = usePortfolio((s) => s.updateItem);
  const removeItem = usePortfolio((s) => s.removeItem);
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
            <legend className="item-card-title">{config.title(item)}</legend>
            <button
              type="button"
              className="icon-btn item-remove"
              onClick={() => removeItem(config.key, item.id)}
              aria-label={`Remove ${config.title(item)}`}
            >
              <Trash2 size={16} />
            </button>
            <div className="item-grid">
              {config.fields.map((f, i) =>
                f.area ? (
                  <div key={f.key} className="span-2">
                    <Area label={f.label} placeholder={f.placeholder} value={item[f.key] ?? ''}
                      onValue={(v) => updateItem(config.key, item.id, { [f.key]: v })} />
                  </div>
                ) : (
                  <Field key={f.key} className={f.wide ? 'span-2' : ''} label={f.label} placeholder={f.placeholder}
                    autoFocus={i === 0 && focusId === item.id}
                    value={item[f.key] ?? ''} onValue={(v) => updateItem(config.key, item.id, { [f.key]: v })} />
                ),
              )}
            </div>
          </motion.fieldset>
        ))}
      </AnimatePresence>
      <motion.button layout type="button" className={`add-btn ${items.length ? '' : 'add-btn-first'}`} onClick={add}>
        <Plus size={18} strokeWidth={2.5} /> {config.addLabel}
      </motion.button>
    </div>
  );
}

/* ---------- Contact ---------- */

function ContactStep() {
  const p = usePortfolio((s) => s.profile);
  const setProfile = usePortfolio((s) => s.setProfile);
  return (
    <div className="item-grid">
      <Field label="Email" type="email" placeholder="jane@example.com" autoComplete="email" autoFocus
        value={p.email} onValue={(v) => setProfile({ email: v })} />
      <Field label="City" placeholder="Sofia, Bulgaria" value={p.location} onValue={(v) => setProfile({ location: v })} />
      <Field label="GitHub" placeholder="github.com/janedoe" value={p.github} onValue={(v) => setProfile({ github: v })} />
      <Field label="LinkedIn" placeholder="linkedin.com/in/janedoe" value={p.linkedin} onValue={(v) => setProfile({ linkedin: v })} />
      <Field label="Website" placeholder="janedoe.dev" value={p.website} onValue={(v) => setProfile({ website: v })} />
      <Field label="Phone" type="tel" placeholder="+359 88 123 4567" autoComplete="tel"
        value={p.phone} onValue={(v) => setProfile({ phone: v })} />
    </div>
  );
}

/* ---------- Style ---------- */

function StyleStep() {
  const design = usePortfolio((s) => s.design);
  const setDesign = usePortfolio((s) => s.setDesign);
  return (
    <div className="style-step">
      <div className="style-group" role="radiogroup" aria-label="Template">
        <span className="field-label">Template</span>
        <div className="template-cards">
          {TEMPLATES.map((t) => (
            <button key={t.id} type="button" role="radio" aria-checked={design.template === t.id}
              className={`template-card ${design.template === t.id ? 'is-on' : ''}`}
              onClick={() => setDesign({ template: t.id })}>
              <span className={`thumb thumb-${t.id}`} aria-hidden="true"><i /><i /><i /><i /></span>
              <strong>{t.name}</strong>
              <span>{t.blurb}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="style-row">
        <div className="style-group" role="radiogroup" aria-label="Colour">
          <span className="field-label">Colour</span>
          <div className="swatches">
            {PALETTES.map((p) => (
              <button key={p.id} type="button" role="radio" aria-checked={design.palette === p.id}
                aria-label={p.name} title={p.name}
                className={`swatch ${design.palette === p.id ? 'is-on' : ''}`}
                style={{ background: p.accent }} onClick={() => setDesign({ palette: p.id })} />
            ))}
          </div>
        </div>
        <div className="style-group" role="radiogroup" aria-label="Mode">
          <span className="field-label">Mode</span>
          <div className="segmented">
            <button type="button" role="radio" aria-checked={design.mode === 'light'}
              className={design.mode === 'light' ? 'is-on' : ''} onClick={() => setDesign({ mode: 'light' })}>
              <Sun size={16} /> Light
            </button>
            <button type="button" role="radio" aria-checked={design.mode === 'dark'}
              className={design.mode === 'dark' ? 'is-on' : ''} onClick={() => setDesign({ mode: 'dark' })}>
              <Moon size={16} /> Dark
            </button>
          </div>
        </div>
      </div>

      <div className="style-group" role="radiogroup" aria-label="Font">
        <span className="field-label">Font</span>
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

const label = (id: StepId) => STEPS.find((s) => s.id === id)!.label;

export const STEP_DEFS: StepDef[] = [
  {
    id: 'name', label: label('name'), optional: false,
    question: () => "Hi there. What's your name?",
    summary: (d) => d.profile.name.trim() || null,
    isComplete: (d) => d.profile.name.trim().length > 0,
    Body: NameStep,
  },
  {
    id: 'role', label: label('role'), optional: false,
    question: (d) => (firstName(d.profile.name) ? `Nice to meet you, ${firstName(d.profile.name)}. What do you do?` : 'What do you do?'),
    summary: (d) => d.profile.role.trim() || null,
    isComplete: (d) => d.profile.role.trim().length > 0,
    Body: RoleStep,
  },
  {
    id: 'about', label: label('about'), optional: true,
    question: () => 'Tell people what you are about.',
    helper: 'Two or three sentences on what you build and what you care about.',
    summary: (d) => {
      const t = d.profile.about.trim();
      if (!t) return d.profile.avatar ? 'Added a photo' : null;
      return t.length > 90 ? `${t.slice(0, 90).trimEnd()}…` : t;
    },
    isComplete: (d) => Boolean(d.profile.about.trim() || d.profile.avatar),
    Body: AboutStep,
  },
  {
    id: 'skills', label: label('skills'), optional: true,
    question: () => 'Which tools do you work with?',
    helper: 'Pick from the list or type your own.',
    summary: (d) => (d.skills.length ? listSummary(d.skills, 'skills') : null),
    isComplete: (d) => d.skills.length > 0,
    Body: SkillsStep,
  },
  {
    id: 'projects', label: label('projects'), optional: true,
    question: () => 'Show off a few things you built.',
    helper: 'Two or three strong projects beat ten small ones.',
    summary: (d) => listSummary(d.projects.map((p) => p.title.trim()), 'projects'),
    isComplete: (d) => d.projects.some((p) => p.title.trim()),
    Body: () => <ListStep config={LISTS.projects} />,
  },
  {
    id: 'experience', label: label('experience'), optional: true, skipLabel: "I'm just starting out",
    question: () => 'Where have you worked?',
    helper: 'Jobs, internships and freelance work all count.',
    summary: (d) => listSummary(d.experience.map((x) => x.company.trim() || x.role.trim()), 'jobs'),
    isComplete: (d) => d.experience.some((x) => x.role.trim() || x.company.trim()),
    Body: () => <ListStep config={LISTS.experience} />,
  },
  {
    id: 'education', label: label('education'), optional: true,
    question: () => 'Where did you study?',
    helper: 'Schools, universities, bootcamps or online courses.',
    summary: (d) => listSummary(d.education.map((x) => x.school.trim()), 'schools'),
    isComplete: (d) => d.education.some((x) => x.school.trim() || x.degree.trim()),
    Body: () => <ListStep config={LISTS.education} />,
  },
  {
    id: 'contact', label: label('contact'), optional: true,
    question: () => 'How can people reach you?',
    helper: 'Fill in only what you want to be public.',
    summary: (d) => {
      const p = d.profile;
      const parts = [p.email, p.github && 'GitHub', p.linkedin && 'LinkedIn', p.website && 'website', p.phone && 'phone']
        .filter(Boolean) as string[];
      return parts.length ? parts.join(', ') : null;
    },
    isComplete: (d) => Boolean(d.profile.email || d.profile.github || d.profile.linkedin || d.profile.website || d.profile.phone),
    Body: ContactStep,
  },
  {
    id: 'style', label: label('style'), optional: false,
    question: () => 'Last one. Pick a look.',
    helper: 'You can change this any time.',
    summary: (d) => {
      const t = TEMPLATES.find((x) => x.id === d.design.template)?.name;
      const p = PALETTES.find((x) => x.id === d.design.palette)?.name;
      return `${t}, ${p}, ${d.design.mode}`;
    },
    isComplete: () => true,
    Body: StyleStep,
  },
];
