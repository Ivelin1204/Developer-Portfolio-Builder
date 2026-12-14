import { GoogleGenAI } from '@google/genai';
import { handle, type Env, type Generate } from './handler.ts';

/** Cloudflare Worker entry: the AI helper for Portfolio Builder. */
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const ai = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY ?? '' });

    const generate: Generate = async (model, spec) => {
      const response = await ai.models.generateContent({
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
      const text = response.text;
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
