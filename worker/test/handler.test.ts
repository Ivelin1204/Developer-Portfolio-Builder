import assert from 'node:assert/strict';
import { test } from 'node:test';
import { handle, type Env, type Generate } from '../src/handler.ts';

const SITE = 'https://ivelin1204.github.io';
const env: Env = { GEMINI_API_KEY: 'test-key' };

const call = (body: unknown, opts: { origin?: string; method?: string; path?: string } = {}) =>
  new Request(`https://worker.test${opts.path ?? '/api'}`, {
    method: opts.method ?? 'POST',
    headers: { Origin: opts.origin ?? SITE, 'Content-Type': 'application/json' },
    body: opts.method === 'OPTIONS' ? undefined : JSON.stringify(body),
  });

const fixed = (reply: unknown): Generate => async () => JSON.stringify(reply);

test('answers the CORS preflight for the site', async () => {
  const res = await handle(call(null, { method: 'OPTIONS' }), env, fixed({}));
  assert.equal(res.status, 204);
  assert.equal(res.headers.get('Access-Control-Allow-Origin'), SITE);
});

test('refuses other websites', async () => {
  const res = await handle(call({ task: 'polish', input: { text: 'hi' } }, { origin: 'https://evil.example' }), env, fixed({}));
  assert.equal(res.status, 403);
  assert.equal(res.headers.get('Access-Control-Allow-Origin'), null);
});

test('says when the key is not set', async () => {
  const res = await handle(call({ task: 'polish', input: { text: 'hi' } }), {}, fixed({}));
  assert.equal(res.status, 503);
});

test('rejects unknown tasks, bad JSON and empty text', async () => {
  for (const body of [{ task: 'write-my-essay', input: {} }, { task: 'polish', input: { text: '' } }, { task: 'bio', input: {} }]) {
    const res = await handle(call(body), env, fixed({}));
    assert.equal(res.status, 400, JSON.stringify(body));
  }
  const raw = new Request(`https://worker.test/api`, { method: 'POST', headers: { Origin: SITE }, body: '{not json' });
  assert.equal((await handle(raw, env, fixed({}))).status, 400);
});

test('rejects oversized requests', async () => {
  const res = await handle(call({ task: 'polish', input: { text: 'x'.repeat(20_000) } }), env, fixed({}));
  assert.equal(res.status, 400);
});

test('applies the per-visitor limit', async () => {
  const limited: Env = { ...env, LIMITER: { limit: async () => ({ success: false }) } };
  const res = await handle(call({ task: 'polish', input: { text: 'hi' } }), limited, fixed({}));
  assert.equal(res.status, 429);
});

test('bio: sends the notes as data with Bulgarian rules and returns the variants', async () => {
  let seen: Parameters<Generate>[1] | undefined;
  const reply = { variants: [{ tone: 'formal', text: 'a' }, { tone: 'warm', text: 'b' }, { tone: 'short', text: 'c' }] };
  const gen: Generate = async (_m, spec) => { seen = spec; return JSON.stringify(reply); };
  const res = await handle(call({ task: 'bio', lang: 'bg', input: { notes: 'сервитьор съм 5 години, обичам хората', role: 'Сервитьор' } }), env, gen);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), reply);
  assert.match(seen!.system, /български/);
  assert.match(seen!.system, /Never invent facts/);
  assert.match(seen!.user, /<data>[\s\S]*обичам хората[\s\S]*<\/data>/);
});

test('falls back to the lighter model when the main one is out of quota', async () => {
  const models: string[] = [];
  const gen: Generate = async (model) => {
    models.push(model);
    if (model === 'gemini-3.8-flash') throw Object.assign(new Error('quota'), { status: 429 });
    return JSON.stringify({ text: 'ok' });
  };
  const res = await handle(call({ task: 'polish', input: { text: 'hi' } }), env, gen);
  assert.equal(res.status, 200);
  assert.deepEqual(models, ['gemini-3.8-flash', 'gemini-3.5-flash-lite']);
});

test('reports busy when both models are out of quota', async () => {
  const gen: Generate = async () => { throw Object.assign(new Error('quota'), { status: 429 }); };
  const res = await handle(call({ task: 'polish', input: { text: 'hi' } }), env, gen);
  assert.equal(res.status, 503);
  assert.deepEqual(await res.json(), { error: 'busy' });
});

test('highlight-write passes the answers and caps them at three', async () => {
  let user = '';
  const gen: Generate = async (_m, spec) => { user = spec.user; return JSON.stringify({ title: 't', where: '', description: 'd' }); };
  const qa = [1, 2, 3, 4].map((n) => ({ q: `q${n}`, a: `a${n}` }));
  const res = await handle(call({ task: 'highlight-write', lang: 'en', input: { role: 'Waiter', draft: { title: 'Served tables' }, qa } }), env, gen);
  assert.equal(res.status, 200);
  assert.match(user, /a3/);
  assert.doesNotMatch(user, /a4/);
});

test('only /api is served', async () => {
  const res = await handle(call({}, { path: '/other' }), env, fixed({}));
  assert.equal(res.status, 404);
});
