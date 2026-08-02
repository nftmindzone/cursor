# AGENTS.md

Guidance for AI agents working in this repository.

## Repository status

**TideNote** — Next.js App Router note-taking app with Supabase auth, Postgres persistence, notebooks, markdown notes, tags, and search.

## Cursor Cloud specific instructions

### Services

| Service | Required | Notes |
|---------|----------|-------|
| Next.js (`npm run dev`) | Yes for UI work | Default [http://localhost:3000](http://localhost:3000) |
| Supabase | Yes for auth/data | Needs `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local` |

### Lint / test / build / run

```bash
npm install
cp .env.example .env.local # then set Supabase keys
# Apply supabase/migrations/001_init.sql in the Supabase SQL editor
npm run lint
npm run build
npm run dev
```

### Environment variables

| Variable | Required | Notes |
|----------|----------|-------|
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Supabase anon/public key |

See `.env.example`.

### Gotchas

- Without Supabase env vars, middleware skips auth refresh; `/app` routes still expect a configured client and will error when queried.
- Apply `supabase/migrations/001_init.sql` before testing CRUD — RLS policies are required.
- Do not commit `.env.local`.
