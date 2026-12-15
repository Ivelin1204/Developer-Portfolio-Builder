import { GoogleGenAI } from '@google/genai';
import { handle, type Env, type Generate } from './handler.ts';

/** Cloudflare Worker entry: the AI helper for Portfolio Builder. */
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    // No hidden SDK retries (by default 5 attempts with up to 60 s waits): the handler
    // falls back to the lighter model itself, and each call gets a hard time limit.
    const ai = new GoogleGenAI({
      apiKey: env.GEMINI_API_KEY ?? '',
      httpOptions: { timeout: 20_000, retryOptions: { attempts: 1 } },
    });

    const generate: Generate = async (model, spec) => {
      let response;
      try {
        response = await ai.models.generateContent({
        model,
        contents: spec.user,
        config: {
          systemInstruction: spec.system,
          responseMimeType: 'application/json',
          responseJsonSchema: spec.schema,
          temperature: spec.temperature,
          maxOutputTokens: 1024,
        },
      });
      } catch (err) {
        const name = (err as Error)?.name ?? '';
        // A call that ran out of time is treated like an overloaded model, so the fallback is tried.
        if (name === 'AbortError' || name === 'TimeoutError') throw Object.assign(new Error('Timed out'), { status: 504 });
        throw err;
      }
      const text = response.text;
      console.log(JSON.stringify({ model, finish: response.candidates?.[0]?.finishReason, chars: text?.length ?? 0 }));
      if (!text) throw Object.assign(new Error('Empty reply'), { status: 502 });
      return text;
    };

    try {
      return await handle(request, env, generate);
    } catch (err) {
      console.error(err);
      return new Response(JSON.stringify({ error: 'ai-failed' }), { status: 502, headers: { 'Content-Type': 'application/json' } });
    }
  },
};
