import { usePortfolio } from '../store';
import type { Lang } from '../types';

/*
 * Client for the AI helper (the Cloudflare Worker in /worker).
 * The address comes from VITE_AI_URL at build time; without it every AI
 * button stays hidden and the app works exactly as before.
 */

const AI_URL = (import.meta.env.VITE_AI_URL as string | undefined)?.replace(/\/$/, '') ?? '';
export const aiEnabled = AI_URL.length > 0;

export type AiTask = 'bio' | 'highlight-questions' | 'highlight-write' | 'skills' | 'polish';

/** The language the portfolio is written in, which is what generated text should match. */
export const contentLang = (): Lang => {
  const s = usePortfolio.getState();
  return s.design.lang === 'auto' ? s.lang : s.design.lang;
};

/**
 * Calls the helper. Throws an Error whose message is a code that i18n.ts translates:
 * ai-busy, ai-offline or ai-failed.
 */
export async function askAI<T>(task: AiTask, input: Record<string, unknown>, lang: Lang = contentLang()): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${AI_URL}/api`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ task, lang, input }),
      signal: AbortSignal.timeout(45_000),
    });
  } catch (err) {
    // A request that ran out of time means the model is overloaded, not that we are offline.
    throw new Error((err as Error)?.name === 'TimeoutError' ? 'ai-busy' : 'ai-offline');
  }
  if (res.status === 429 || res.status === 503) throw new Error('ai-busy');
  if (!res.ok) throw new Error('ai-failed');
  try {
    return (await res.json()) as T;
  } catch {
    throw new Error('ai-failed');
  }
}
