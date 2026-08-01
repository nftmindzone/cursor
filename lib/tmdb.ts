import type { TmdbMovieDetail, TmdbSearchResult } from "./types";

const TMDB_BASE = "https://api.themoviedb.org/3";
export const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p";

function getCredential() {
  const key = process.env.TMDB_API_KEY;
  if (!key) {
    throw new Error(
      "TMDB_API_KEY is not set. Add it to .env.local (see .env.example)."
    );
  }
  return key;
}

function isBearerToken(credential: string) {
  return credential.startsWith("eyJ");
}

async function tmdbFetch<T>(path: string, params: Record<string, string> = {}): Promise<T> {
  const credential = getCredential();
  const url = new URL(`${TMDB_BASE}${path}`);
  const headers: HeadersInit = {
    Accept: "application/json",
  };

  if (isBearerToken(credential)) {
    headers.Authorization = `Bearer ${credential}`;
  } else {
    url.searchParams.set("api_key", credential);
  }

  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }

  const res = await fetch(url.toString(), {
    headers,
    next: { revalidate: 3600 },
  });

  if (!res.ok) {
    throw new Error(`TMDB request failed (${res.status}) for ${path}`);
  }

  return res.json() as Promise<T>;
}

export function posterUrl(posterPath: string | null | undefined, size: "w342" | "w500" | "w780" = "w342") {
  if (!posterPath) return null;
  return `${TMDB_IMAGE_BASE}/${size}${posterPath}`;
}

export function backdropUrl(backdropPath: string | null | undefined, size: "w780" | "w1280" = "w1280") {
  if (!backdropPath) return null;
  return `${TMDB_IMAGE_BASE}/${size}${backdropPath}`;
}

export function yearFromDate(releaseDate?: string | null) {
  if (!releaseDate || releaseDate.length < 4) return null;
  const year = Number(releaseDate.slice(0, 4));
  return Number.isFinite(year) ? year : null;
}

export async function searchMovies(query: string): Promise<TmdbSearchResult[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const data = await tmdbFetch<{ results: TmdbSearchResult[] }>("/search/movie", {
    query: trimmed,
    include_adult: "false",
    language: "en-US",
  });

  return data.results ?? [];
}

export async function getMovieDetails(id: number): Promise<TmdbMovieDetail> {
  return tmdbFetch<TmdbMovieDetail>(`/movie/${id}`, {
    language: "en-US",
  });
}

export async function getTrendingMovies(): Promise<TmdbSearchResult[]> {
  const data = await tmdbFetch<{ results: TmdbSearchResult[] }>("/trending/movie/week", {
    language: "en-US",
  });
  return data.results ?? [];
}

export function hasTmdbKey() {
  return Boolean(process.env.TMDB_API_KEY);
}
