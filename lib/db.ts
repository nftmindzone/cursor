import Database from "better-sqlite3";
import fs from "fs";
import path from "path";
import type { MovieStatus, TrackedMovie } from "./types";

const DEFAULT_DB_PATH = path.join(process.cwd(), "data", "reellog.db");

declare global {
  // eslint-disable-next-line no-var
  var __reellogDb: Database.Database | undefined;
}

function getDbPath() {
  return process.env.DATABASE_PATH || DEFAULT_DB_PATH;
}

function createConnection() {
  const dbPath = getDbPath();
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const db = new Database(dbPath);
  db.pragma("journal_mode = WAL");
  db.exec(`
    CREATE TABLE IF NOT EXISTS movies (
      tmdb_id INTEGER PRIMARY KEY,
      title TEXT NOT NULL,
      year INTEGER,
      poster_path TEXT,
      overview TEXT,
      status TEXT NOT NULL CHECK (status IN ('want', 'watching', 'watched')),
      rating INTEGER CHECK (rating IS NULL OR (rating BETWEEN 1 AND 10)),
      notes TEXT,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_movies_status ON movies(status);
    CREATE INDEX IF NOT EXISTS idx_movies_updated ON movies(updated_at DESC);
  `);
  return db;
}

export function getDb() {
  if (process.env.NODE_ENV === "production") {
    return createConnection();
  }
  if (!global.__reellogDb) {
    global.__reellogDb = createConnection();
  }
  return global.__reellogDb;
}

export function listMovies(status?: MovieStatus | "all"): TrackedMovie[] {
  const db = getDb();
  if (!status || status === "all") {
    return db
      .prepare("SELECT * FROM movies ORDER BY updated_at DESC")
      .all() as TrackedMovie[];
  }
  return db
    .prepare("SELECT * FROM movies WHERE status = ? ORDER BY updated_at DESC")
    .all(status) as TrackedMovie[];
}

export function getMovie(tmdbId: number): TrackedMovie | undefined {
  const db = getDb();
  return db
    .prepare("SELECT * FROM movies WHERE tmdb_id = ?")
    .get(tmdbId) as TrackedMovie | undefined;
}

export function upsertMovie(input: {
  tmdb_id: number;
  title: string;
  year: number | null;
  poster_path: string | null;
  overview: string | null;
  status: MovieStatus;
  rating?: number | null;
  notes?: string | null;
}): TrackedMovie {
  const db = getDb();
  const existing = getMovie(input.tmdb_id);
  const updatedAt = new Date().toISOString();
  const rating = input.rating !== undefined ? input.rating : (existing?.rating ?? null);
  const notes = input.notes !== undefined ? input.notes : (existing?.notes ?? null);

  db.prepare(
    `INSERT INTO movies (tmdb_id, title, year, poster_path, overview, status, rating, notes, updated_at)
     VALUES (@tmdb_id, @title, @year, @poster_path, @overview, @status, @rating, @notes, @updated_at)
     ON CONFLICT(tmdb_id) DO UPDATE SET
       title = excluded.title,
       year = excluded.year,
       poster_path = excluded.poster_path,
       overview = excluded.overview,
       status = excluded.status,
       rating = excluded.rating,
       notes = excluded.notes,
       updated_at = excluded.updated_at`
  ).run({
    tmdb_id: input.tmdb_id,
    title: input.title,
    year: input.year,
    poster_path: input.poster_path,
    overview: input.overview,
    status: input.status,
    rating,
    notes,
    updated_at: updatedAt,
  });

  return getMovie(input.tmdb_id)!;
}

export function updateTracking(
  tmdbId: number,
  patch: {
    status?: MovieStatus;
    rating?: number | null;
    notes?: string | null;
  }
): TrackedMovie | undefined {
  const existing = getMovie(tmdbId);
  if (!existing) return undefined;

  return upsertMovie({
    tmdb_id: existing.tmdb_id,
    title: existing.title,
    year: existing.year,
    poster_path: existing.poster_path,
    overview: existing.overview,
    status: patch.status ?? existing.status,
    rating: patch.rating !== undefined ? patch.rating : existing.rating,
    notes: patch.notes !== undefined ? patch.notes : existing.notes,
  });
}

export function removeMovie(tmdbId: number) {
  const db = getDb();
  db.prepare("DELETE FROM movies WHERE tmdb_id = ?").run(tmdbId);
}

export function countByStatus(): Record<MovieStatus, number> {
  const db = getDb();
  const rows = db
    .prepare("SELECT status, COUNT(*) as count FROM movies GROUP BY status")
    .all() as { status: MovieStatus; count: number }[];
  const counts: Record<MovieStatus, number> = {
    want: 0,
    watching: 0,
    watched: 0,
  };
  for (const row of rows) {
    counts[row.status] = row.count;
  }
  return counts;
}
