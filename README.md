# Portfolio Builder

Answer nine questions and watch your portfolio and CV build themselves next to them. It works for any job, from waiter and courier to nurse, electrician or developer.

**[Open the app →](https://ivelin1204.github.io/Developer-Portfolio-Builder/)**

![Portfolio Builder start screen](docs/screenshot.png)

## How it works

The builder is a short conversation. Each answer lands on the live preview as a new block, and you can click any earlier answer to change it.

![The builder: questions on the left, live portfolio on the right](docs/builder.png)

1. Name, then your field and role
2. A short bio and an optional photo
3. Skills, suggested for your field or typed in
4. Projects, work samples or achievements (depending on your field), then experience and education
5. Contact links
6. A look: template, colour, light or dark mode, and font

## Features

- **Any profession:** 12 fields and about 140 roles (restaurants and hotels, delivery and transport, retail, health, trades, beauty, education, office, design, tech and more). Skills, examples and wording adapt to the field: a developer lists projects, a designer shows work, a waiter or courier lists achievements
- **Live preview** that assembles block by block as you answer
- **Three templates:** Bento (colourful grid), Editorial (huge type) and Minimal
- **Five colour palettes**, light and dark mode, and four font pairings
- **PDF CV:** the same answers as a clean one-page A4 CV
- **Import and export:** save your answers as JSON and continue on another device
- **English and Bulgarian:** switch the app with EN / БГ; Bulgarian browsers start in Bulgarian. The portfolio and CV follow the app language, or you can set them to a different one in the last step
- **Private:** everything stays in your browser's `localStorage`, with no account and no server
- **Works on phones**, with a full-screen preview
- Data from the previous version of the app is carried over automatically

![The CV view](docs/cv.png)

## AI helper (optional)

With the AI helper switched on, the builder can write a bio from a few words (in three tones), turn everyday tasks into concrete achievements by asking a couple of questions, suggest skills from what you wrote, and polish any text. It runs through a small Cloudflare Worker that keeps the Gemini API key secret; see [`worker/README.md`](worker/README.md). Without it, the site works exactly the same, just without the AI buttons.

## Tech stack

- [React 19](https://react.dev) + TypeScript, built with [Vite](https://vite.dev)
- [Motion](https://motion.dev) for layout and spring animations
- [Zustand](https://zustand.docs.pmnd.rs) for state, saved to `localStorage`
- Self-hosted fonts via [Fontsource](https://fontsource.org): Syne, Manrope, Outfit, Fraunces, Space Grotesk and Space Mono, with Unbounded covering Cyrillic
- [Lucide](https://lucide.dev) icons

## Run locally

```bash
git clone https://github.com/Ivelin1204/Developer-Portfolio-Builder.git
cd Developer-Portfolio-Builder
npm install
npm run dev
```

Other scripts:

```bash
npm run build     # type-check and build to dist/
npm run preview   # serve the production build
npm run lint      # lint with oxlint
```

## Project structure

```
src/
├── App.tsx               # Screens: welcome, builder, done
├── store.ts              # State, persistence and migration from v2
├── types.ts
├── i18n.ts              # English and Bulgarian texts
├── data/professions.ts   # Fields, roles, skills and examples in English and Bulgarian
├── data/options.ts       # Palettes, fonts, templates
├── steps/                # The nine questions and their inputs
├── builder/              # Conversation, live preview stage, done screen, menu
├── portfolio/            # The three portfolio templates
├── cv/                   # A4 CV, preview and print styles
├── welcome/              # Start screen with the animated demo
├── lib/                  # Data helpers, file import/export, image resizing, fonts
└── ui/                   # Fields, dialogs, toasts, logo
```

## Deployment

Every push to `main` builds the app and deploys it to GitHub Pages through GitHub Actions (`.github/workflows/pages.yml`).
