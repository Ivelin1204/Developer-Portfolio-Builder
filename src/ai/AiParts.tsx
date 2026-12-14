import { AnimatePresence, motion } from 'motion/react';
import { Check, LoaderCircle, Plus, Sparkles } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { useT } from '../i18n';
import { errorText } from '../lib/actions';
import { askAI } from '../lib/ai';
import { usePortfolio } from '../store';
import { toast } from '../ui/feedback';
import { Area, Field } from '../ui/fields';

/* ---------- Shared bits ---------- */

export function AiButton({ onClick, busy, busyLabel, children, small }: {
  onClick: () => void; busy?: boolean; busyLabel?: string; children: ReactNode; small?: boolean;
}) {
  return (
    <button type="button" className={`ai-btn ${small ? 'ai-btn-small' : ''}`} onClick={onClick} disabled={busy} aria-busy={busy}>
      {busy ? <LoaderCircle size={16} className="spin" /> : <Sparkles size={16} />}
      {busy ? busyLabel : children}
    </button>
  );
}

const reveal = {
  initial: { opacity: 0, height: 0 },
  animate: { opacity: 1, height: 'auto' },
  exit: { opacity: 0, height: 0 },
  transition: { type: 'spring' as const, stiffness: 320, damping: 32 },
};

/** Runs an AI call with a busy flag and shows any error as a toast. */
function useAiCall() {
  const [busy, setBusy] = useState(false);
  const run = async <T,>(fn: () => Promise<T>): Promise<T | undefined> => {
    setBusy(true);
    try {
      return await fn();
    } catch (err) {
      toast(errorText(err), 'error');
      return undefined;
    } finally {
      setBusy(false);
    }
  };
  return { busy, run };
}

/* ---------- 1. Bio writer: a few words in, three tones out ---------- */

type Tone = 'formal' | 'warm' | 'short';

export function BioHelper() {
  const role = usePortfolio((s) => s.profile.role);
  const about = usePortfolio((s) => s.profile.about);
  const setProfile = usePortfolio((s) => s.setProfile);
  const t = useT().ai;
  const [open, setOpen] = useState(false);
  const [notes, setNotes] = useState('');
  const [variants, setVariants] = useState<{ tone: Tone; text: string }[]>([]);
  const { busy, run } = useAiCall();

  const write = async () => {
    if (!notes.trim()) return;
    const res = await run(() => askAI<{ variants: { tone: Tone; text: string }[] }>('bio', { notes, role }));
    if (res?.variants?.length) setVariants(res.variants);
  };

  const use = (text: string) => {
    const before = about;
    setProfile({ about: text });
    toast(t.bio.used, 'ok', { label: t.undo, run: () => setProfile({ about: before }) });
  };

  if (!open) return <AiButton onClick={() => setOpen(true)}>{t.bio.open}</AiButton>;

  return (
    <motion.div className="ai-panel" {...reveal}>
      <Field
        label={t.bio.notesLabel}
        placeholder={t.bio.notesPlaceholder}
        value={notes}
        onValue={setNotes}
        autoFocus
        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); write(); } }}
      />
      <div className="ai-row">
        <AiButton onClick={write} busy={busy} busyLabel={t.working}>{variants.length ? t.retry : t.bio.write}</AiButton>
      </div>
      <AnimatePresence initial={false}>
        {variants.length > 0 && (
          <motion.div className="ai-variants" {...reveal}>
            {variants.map((v) => (
              <div key={v.tone} className={`ai-variant ${about === v.text ? 'is-on' : ''}`}>
                <span className="ai-variant-tone">{t.bio.tones[v.tone] ?? v.tone}</span>
                <p>{v.text}</p>
                <button type="button" className="btn btn-small btn-soft" onClick={() => use(v.text)}>
                  {about === v.text ? <Check size={15} /> : null} {t.bio.use}
                </button>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
      <p className="ai-privacy">{t.privacy}</p>
    </motion.div>
  );
}

/* ---------- 2. Achievement helper: questions first, then the wording ---------- */

export function HighlightHelper({ itemId }: { itemId: string }) {
  const role = usePortfolio((s) => s.profile.role);
  const item = usePortfolio((s) => s.projects.find((p) => p.id === itemId));
  const updateItem = usePortfolio((s) => s.updateItem);
  const t = useT().ai;
  const [questions, setQuestions] = useState<string[] | null>(null);
  const [answers, setAnswers] = useState<string[]>([]);
  const { busy, run } = useAiCall();

  if (!item) return null;
  const draft = { title: item.title, description: item.description, where: item.tech };

  const ask = async () => {
    const res = await run(() => askAI<{ questions: string[] }>('highlight-questions', { role, draft }));
    if (res?.questions?.length) {
      setQuestions(res.questions);
      setAnswers(res.questions.map(() => ''));
    }
  };

  const write = async () => {
    const qa = (questions ?? []).map((q, i) => ({ q, a: answers[i] ?? '' }));
    const res = await run(() => askAI<{ title: string; where: string; description: string }>('highlight-write', { role, draft, qa }));
    if (!res?.title) return;
    const before = { title: item.title, tech: item.tech, description: item.description };
    updateItem('projects', itemId, { title: res.title, tech: res.where || item.tech, description: res.description || item.description });
    setQuestions(null);
    toast(t.highlight.done, 'ok', { label: t.undo, run: () => updateItem('projects', itemId, before) });
  };

  if (!questions) {
    return (
      <div className="ai-row span-2">
        <AiButton small onClick={ask} busy={busy} busyLabel={t.thinking}>{t.highlight.open}</AiButton>
      </div>
    );
  }

  return (
    <motion.div className="ai-panel span-2" {...reveal}>
      <p className="ai-intro">{t.highlight.intro}</p>
      {questions.map((q, i) => (
        <Field key={q} label={q} placeholder="" value={answers[i] ?? ''} autoFocus={i === 0}
          onValue={(v) => setAnswers((a) => a.map((x, j) => (j === i ? v : x)))} />
      ))}
      <div className="ai-row">
        <AiButton onClick={write} busy={busy} busyLabel={t.working}>{t.highlight.write}</AiButton>
      </div>
      <p className="ai-privacy">{t.privacy}</p>
    </motion.div>
  );
}

/* ---------- 3. Skill suggestions from everything the person wrote ---------- */

export function SkillSuggest() {
  const t = useT().ai;
  const skills = usePortfolio((s) => s.skills);
  const setSkills = usePortfolio((s) => s.setSkills);
  const [found, setFound] = useState<{ name: string; reason: string }[] | null>(null);
  const { busy, run } = useAiCall();

  const suggest = async () => {
    const s = usePortfolio.getState();
    const res = await run(() => askAI<{ skills: { name: string; reason: string }[] }>('skills', {
      role: s.profile.role,
      about: s.profile.about,
      highlights: s.projects.map((p) => [p.title, p.tech, p.description].filter(Boolean).join(' — ')).filter(Boolean),
      experience: s.experience.map((x) => [x.role, x.company, x.description].filter(Boolean).join(' — ')).filter(Boolean),
      current: s.skills,
    }));
    if (res) setFound(res.skills ?? []);
  };

  const has = (name: string) => skills.some((x) => x.toLowerCase() === name.toLowerCase());
  const fresh = (found ?? []).filter((x) => !has(x.name));
  const add = (names: string[]) => setSkills([...skills, ...names.filter((n) => !has(n))]);

  return (
    <div className="ai-skills">
      <AiButton onClick={suggest} busy={busy} busyLabel={t.thinking}>{t.skills.open}</AiButton>
      <AnimatePresence initial={false}>
        {found && (
          <motion.div className="ai-panel" {...reveal}>
            {fresh.length === 0 ? (
              <p className="ai-intro">{t.skills.none}</p>
            ) : (
              <>
                <div className="ai-row ai-row-between">
                  <span className="field-label">{t.skills.title}</span>
                  <button type="button" className="link-btn" onClick={() => add(fresh.map((x) => x.name))}>{t.skills.addAll}</button>
                </div>
                <ul className="ai-skill-list">
                  {fresh.map((x) => (
                    <li key={x.name}>
                      <button type="button" className="chip chip-ai" onClick={() => add([x.name])}>
                        <Plus size={13} strokeWidth={2.5} /> {x.name}
                      </button>
                      <span className="ai-reason">{x.reason}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
            <p className="ai-privacy">{t.privacy}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ---------- 4. "Polish the text" for any long text field ---------- */

export function PolishButton({ value, onValue, kind }: { value: string; onValue: (v: string) => void; kind: 'bio' | 'description' }) {
  const t = useT().ai;
  const { busy, run } = useAiCall();
  if (value.trim().length < 12) return null;

  const polish = async () => {
    const before = value;
    const res = await run(() => askAI<{ text: string }>('polish', { text: value, kind }));
    if (!res?.text || res.text === before) return;
    onValue(res.text);
    toast(t.polish.done, 'ok', { label: t.undo, run: () => onValue(before) });
  };

  return <AiButton small onClick={polish} busy={busy} busyLabel={t.working}>{t.polish.button}</AiButton>;
}

/** A textarea with the polish button under it (when AI is on). */
export function AreaWithPolish(props: Parameters<typeof Area>[0] & { kind: 'bio' | 'description' }) {
  const { kind, ...rest } = props;
  return (
    <div className="area-polish">
      <Area {...rest} />
      <PolishButton value={rest.value} onValue={rest.onValue} kind={kind} />
    </div>
  );
}
