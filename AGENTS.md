# AGENTS.md

Guidance for AI agents working in this repository.

## Repository status

**ReelLog** — Next.js App Router movie tracker with TMDB search and SQLite persistence.

## Cursor Cloud specific instructions

### Services

| Service | Required | Notes |
|---------|----------|-------|
| Next.js (`npm run dev`) | Yes for UI work | Default [http://localhost:3000](http://localhost:3000) |
| TMDB API | Yes for search/detail | Needs `TMDB_API_KEY` in `.env.local` |
| SQLite | Automatic | File created at `data/reellog.db` on first write |

### Lint / test / build / run

```bash
npm install
cp .env.example .env.local   # then set TMDB_API_KEY
npm run lint
npm run build
npm run dev
```

### Environment variables

| Variable | Required | Notes |
|----------|----------|-------|
| `TMDB_API_KEY` | Yes for catalog | v3 API key or v4 Read Access Token JWT from themoviedb.org |
| `DATABASE_PATH` | No | Defaults to `./data/reellog.db` |

See `.env.example`.

### Gotchas

- `better-sqlite3` is a native module; it is listed in `serverExternalPackages` in `next.config.ts`.
- Without `TMDB_API_KEY`, the home page shows a warning and search/trending are disabled; library pages still work for already-tracked rows.
- Do not commit `.env.local` or `data/*.db`.
