# ReelLog

Personal movie tracker built with Next.js. Search The Movie Database (TMDB), save titles, and mark them **Want to watch**, **Watching**, or **Watched** — with optional ratings and notes.

## Features

- TMDB search and weekly trending
- Local SQLite library (no account required)
- Status, 1–10 rating, and freeform notes per film
- Responsive UI with poster grids

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create a free API key at [themoviedb.org](https://www.themoviedb.org/settings/api), then copy env vars:

```bash
cp .env.example .env.local
```

Edit `.env.local` and set `TMDB_API_KEY` to your TMDB **API Key** or **Read Access Token**.

3. Start the dev server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Development server (Turbopack) |
| `npm run build` | Production build |
| `npm start` | Serve production build |
| `npm run lint` | ESLint |

## Data

Movies are stored in SQLite at `./data/reellog.db` by default (override with `DATABASE_PATH`). The `data/` directory is gitignored.
