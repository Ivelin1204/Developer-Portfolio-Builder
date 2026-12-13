# Portfolio Builder

Create a clean developer portfolio in your browser, with a live preview as you type.

**[Live demo →](https://ivelin1204.github.io/Developer-Portfolio-Builder/)**

![Portfolio Builder screenshot](assets/screenshot.png)

## Features

- **Live preview.** The portfolio updates as you type.
- **Themes and modes.** Pick from 8 colour themes, light or dark mode, or set a custom accent colour.
- **Three layouts:** Classic, Sidebar and Minimal.
- **Fonts.** Choose System, Poppins, Merriweather or JetBrains Mono.
- **Section order.** Move About, Skills, Projects, Experience, Education and Contact up or down.
- **Autocomplete** for job titles and skills.
- **Profile photo.** Uploads are resized automatically to keep storage small.
- **Private by design.** Everything is saved in your browser's `localStorage`. There is no account, no server and no tracking.

## Tech stack

Plain HTML, CSS and JavaScript, with no frameworks and no build step.

## Getting started

```bash
git clone https://github.com/Ivelin1204/Developer-Portfolio-Builder.git
cd Developer-Portfolio-Builder
```

Then open `index.html` in your browser, or serve the folder locally:

```bash
npx serve .
```

## Project structure

```
├── index.html          # App markup
├── css/
│   └── style.css       # App and portfolio styles
├── js/
│   └── script.js       # State, form bindings and preview rendering
├── assets/
│   ├── favicon.svg
│   └── screenshot.png
└── .github/workflows/
    └── pages.yml       # Deploys to GitHub Pages on every push to main
```

## Deployment

The site deploys to GitHub Pages automatically through GitHub Actions whenever `main` is updated.
