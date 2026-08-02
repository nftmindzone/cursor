# TideNote

A calm coastal-studio note app built with Next.js App Router and Supabase.

## Features

- Email/password auth (Supabase Auth)
- Notebooks, markdown notes, tags
- Debounced autosave
- Client-side search within the current list
- Row Level Security on all tables

## Setup

```bash
npm install
cp .env.example .env.local
```

Fill in:

| Variable | Notes |
|----------|-------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon/public key |

In the Supabase SQL editor, run:

```bash
supabase/migrations/001_init.sql
```

Enable Email auth in Supabase → Authentication → Providers.

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

```bash
npm run lint
npm run build
npm run dev
```
