export type MovieStatus = "want" | "watching" | "watched";

export type TrackedMovie = {
  tmdb_id: number;
  title: string;
  year: number | null;
  poster_path: string | null;
  overview: string | null;
  status: MovieStatus;
  rating: number | null;
  notes: string | null;
  updated_at: string;
};

export type TmdbSearchResult = {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  release_date: string;
  vote_average: number;
};

export type TmdbMovieDetail = TmdbSearchResult & {
  runtime: number | null;
  genres: { id: number; name: string }[];
  backdrop_path: string | null;
  tagline: string | null;
};

export const STATUS_LABELS: Record<MovieStatus, string> = {
  want: "Want to watch",
  watching: "Watching",
  watched: "Watched",
};
