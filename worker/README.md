# Portfolio Builder AI helper

A small Cloudflare Worker that lets the site use Google Gemini without exposing the API key.
It does only four jobs, with the instructions kept here on the server:

| Task | What it does |
| --- | --- |
| `bio` | Turns a few words into a bio, in three tones (formal, warm, short) |
| `highlight-questions` / `highlight-write` | Asks 2–3 questions, then writes a concrete achievement from the answers |
| `skills` | Suggests skills based on what the person wrote |
| `polish` | Fixes spelling and smooths the style of a text |

It never invents facts or numbers, answers only the site's own address (`ALLOWED_ORIGINS`) and allows
10 requests per visitor per minute. If `gemini-3.8-flash` is out of quota it falls back to `gemini-3.5-flash-lite`.

## Deploy

```bash
cd worker
npm install
npx wrangler login                      # opens Cloudflare in the browser
npx wrangler secret put GEMINI_API_KEY  # paste the key from Google AI Studio
npx wrangler deploy                     # prints the address, e.g. https://portfolio-builder-ai.<you>.workers.dev
```

Then in the GitHub repo: **Settings → Secrets and variables → Actions → Variables → New repository variable**,
name `AI_URL`, value the address printed by `wrangler deploy`. Re-run the Pages workflow (or push) and the AI buttons appear.

## Develop

```bash
npm test                                         # handler tests with a fake model
echo "GEMINI_API_KEY=your-key" > .dev.vars       # local secret, git-ignored
npx wrangler dev                                 # http://localhost:8787
VITE_AI_URL=http://localhost:8787 npm run dev    # in the repo root
```

Privacy: on Gemini's free tier, Google may use requests to improve its products. The site says that text
sent to the AI helper leaves the browser; everything else stays in localStorage.
