import * as prompts from './prompts.ts';
import type { Lang, TaskSpec } from './prompts.ts';

/*
 * Request handling, kept free of Cloudflare and Google imports so it can be tested
 * with a fake model. index.ts wires in the real Gemini client.
 */

export interface Env {
  GEMINI_API_KEY?: string;
  /** Comma-separated list, e.g. "https://ivelin1204.github.io,http://localhost:5173" */
  ALLOWED_ORIGINS?: string;
  GEMINI_MODEL?: string;
  GEMINI_FALLBACK_MODEL?: string;
  LIMITER?: { limit(options: { key: string }): Promise<{ success: boolean }> };
}

/** Calls the model and returns its raw JSON text. Throws { status } on API errors. */
export type Generate = (model: string, spec: TaskSpec) => Promise<string>;

const DEFAULT_ORIGINS = 'https://ivelin1204.github.io,http://localhost:5173,http://localhost:4173';
const MAX_BODY = 12_000;
const MAX_TEXT = 1_500;

type Task = 'bio' | 'highlight-questions' | 'highlight-write' | 'skills' | 'polish';

class BadRequest extends Error {}

const str = (v: unknown, max = MAX_TEXT): string => {
  if (v === undefined || v === null) return '';
  if (typeof v !== 'string') throw new BadRequest('Expected text');
  return v.trim().slice(0, max);
};
const strList = (v: unknown, maxItems = 20): string[] =>
  (Array.isArray(v) ? v : []).slice(0, maxItems).map((x) => str(x, 300)).filter(Boolean);

/** Validates the input for a task and builds its prompt. */
function buildSpec(task: Task, lang: Lang, input: Record<string, unknown>): TaskSpec {
  const draft = (d: unknown) => {
    const o = (d && typeof d === 'object' ? d : {}) as Record<string, unknown>;
    return { title: str(o.title, 200), description: str(o.description, 600), where: str(o.where, 200) };
  };
  switch (task) {
    case 'bio': {
      const notes = str(input.notes);
      if (!notes) throw new BadRequest('Notes are empty');
      return prompts.bio(lang, { notes, role: str(input.role, 120) });
    }
    case 'highlight-questions':
      return prompts.highlightQuestions(lang, { role: str(input.role, 120), draft: draft(input.draft) });
    case 'highlight-write': {
      const qa = (Array.isArray(input.qa) ? input.qa : []).slice(0, 3).map((x) => {
        const o = (x && typeof x === 'object' ? x : {}) as Record<string, unknown>;
        return { q: str(o.q, 300), a: str(o.a, 400) };
      });
      return prompts.highlightWrite(lang, { role: str(input.role, 120), draft: draft(input.draft), qa });
    }
    case 'skills':
      return prompts.skills(lang, {
        role: str(input.role, 120),
        about: str(input.about),
        highlights: strList(input.highlights),
        experience: strList(input.experience),
        current: strList(input.current, 60),
      });
    case 'polish': {
      const text = str(input.text);
      if (!text) throw new BadRequest('Text is empty');
      const kind = input.kind === 'bio' || input.kind === 'title' ? input.kind : 'description';
      return prompts.polish(lang, { text, kind });
    }
  }
}

const TASKS: Task[] = ['bio', 'highlight-questions', 'highlight-write', 'skills', 'polish'];

function corsHeaders(origin: string | null, env: Env): Record<string, string> {
  const allowed = (env.ALLOWED_ORIGINS || DEFAULT_ORIGINS).split(',').map((s) => s.trim());
  const headers: Record<string, string> = {
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
  if (origin && allowed.includes(origin)) headers['Access-Control-Allow-Origin'] = origin;
  return headers;
}

const json = (body: unknown, status: number, headers: Record<string, string>) =>
  new Response(JSON.stringify(body), { status, headers: { ...headers, 'Content-Type': 'application/json' } });

export async function handle(request: Request, env: Env, generate: Generate): Promise<Response> {
  const origin = request.headers.get('Origin');
  const cors = corsHeaders(origin, env);

  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
  if (request.method !== 'POST' || new URL(request.url).pathname !== '/api') {
    return json({ error: 'not-found' }, 404, cors);
  }
  // Only the site itself may call this; other sites get no CORS header and are refused here too.
  if (!cors['Access-Control-Allow-Origin']) return json({ error: 'forbidden' }, 403, cors);
  if (!env.GEMINI_API_KEY) return json({ error: 'not-configured' }, 503, cors);

  if (env.LIMITER) {
    const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown';
    const { success } = await env.LIMITER.limit({ key: ip });
    if (!success) return json({ error: 'rate-limited' }, 429, cors);
  }

  let spec: TaskSpec;
  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY) throw new BadRequest('Too long');
    const body = JSON.parse(raw) as { task?: unknown; lang?: unknown; input?: unknown };
    const task = body.task as Task;
    if (!TASKS.includes(task)) throw new BadRequest('Unknown task');
    const lang: Lang = body.lang === 'bg' ? 'bg' : 'en';
    const input = (body.input && typeof body.input === 'object' ? body.input : {}) as Record<string, unknown>;
    spec = buildSpec(task, lang, input);
  } catch (err) {
    if (err instanceof BadRequest || err instanceof SyntaxError) return json({ error: 'bad-request' }, 400, cors);
    throw err;
  }

  // Try the main model, then the lighter one if the first is out of quota or unavailable.
  const models = [env.GEMINI_MODEL || 'gemini-3.8-flash', env.GEMINI_FALLBACK_MODEL || 'gemini-3.5-flash-lite'];
  let lastStatus = 502;
  for (const model of models) {
    try {
      const text = await generate(model, spec);
      return json(JSON.parse(text), 200, cors);
    } catch (err) {
      const status = (err as { status?: number }).status ?? 0;
      console.error(JSON.stringify({ model, status, error: String((err as Error)?.message ?? err).slice(0, 300) }));
      lastStatus = status === 429 ? 429 : 502;
      if (![404, 429, 500, 503, 504].includes(status)) break; // e.g. a bad reply: another model will not help
    }
  }
  return json({ error: lastStatus === 429 ? 'busy' : 'ai-failed' }, lastStatus === 429 ? 503 : 502, cors);
}
