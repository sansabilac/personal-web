# Ilham Sansabila — Personal Web

Static personal archive, daily log calendar, and browser mini-games built with React, Vite, React Router, and Tailwind CSS.

## Tech Stack

- **React 19** + **React Router 7**
- **Vite 8** + **Tailwind CSS 3**
- **Lucide React** for UI icons
- **Oxlint** for linting

## Scripts

```bash
npm run dev       # Start local dev server
npm run build     # Build production bundle to dist/
npm run preview   # Preview production build
npm run lint      # Run Oxlint checks
```

## Routes

- `/` — Personal archive hero, 6-month dynamic calendar, latest mini-games, editorial sections
- `/arcade` — Full catalog of mini-games and interactive experiments
- `/daily/:slug` (alias `/diary/:slug`) — Dated mini-games (`checker`, `wall-game`, `snake`, `chess`, `minesweeper`)
- `/about` — Scrollable profile with dynamic theme sections
- `/work` — Selected projects and systems summary
- `/shop` — Maintenance placeholder page
- `/notes` — Short update log
- `/privacy` — Static site privacy & browser storage details
- `*` — 404 Not Found page

## Browser Storage

This site has no backend or analytics tracking. Mini-games optionally save your player name, Snake high score, and local arcade leaderboard entries in `localStorage`.

## Deployment

Configured for SPA routing on Vercel via `vercel.json` (all routes rewrite to `/index.html`).
