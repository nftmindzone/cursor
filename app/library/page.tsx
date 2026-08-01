import Link from "next/link";
import { MovieCard } from "@/components/MovieCard";
import { countByStatus, listMovies } from "@/lib/db";
import type { MovieStatus } from "@/lib/types";
import { STATUS_LABELS } from "@/lib/types";

type Props = {
  searchParams: Promise<{ status?: string }>;
};

const FILTERS = ["all", "want", "watching", "watched"] as const;

export const metadata = {
  title: "Library",
};

export default async function LibraryPage({ searchParams }: Props) {
  const { status: raw } = await searchParams;
  const status = (FILTERS.includes(raw as (typeof FILTERS)[number])
    ? raw
    : "all") as (typeof FILTERS)[number];

  const movies = listMovies(status === "all" ? "all" : (status as MovieStatus));
  const counts = countByStatus();
  const total = counts.want + counts.watching + counts.watched;

  return (
    <div className="page">
      <section className="section" style={{ paddingTop: "2.5rem" }}>
        <div className="section-head">
          <div>
            <h2>Library</h2>
            <p>
              {total === 0
                ? "Nothing tracked yet — search and add your first film."
                : `${total} film${total === 1 ? "" : "s"} in your log`}
            </p>
          </div>
          <div className="filter-row" role="tablist" aria-label="Filter by status">
            {FILTERS.map((filter) => {
              const count =
                filter === "all"
                  ? total
                  : counts[filter as MovieStatus];
              const href = filter === "all" ? "/library" : `/library?status=${filter}`;
              const label = filter === "all" ? "All" : STATUS_LABELS[filter as MovieStatus];
              return (
                <Link
                  key={filter}
                  href={href}
                  className={`filter-chip ${status === filter ? "is-active" : ""}`}
                  role="tab"
                  aria-selected={status === filter}
                >
                  {label}
                  <span className="filter-count">{count}</span>
                </Link>
              );
            })}
          </div>
        </div>

        {movies.length === 0 ? (
          <div className="empty-state">
            {status === "all" ? (
              <>
                Your library is empty. <Link href="/">Search for a movie</Link> to start tracking.
              </>
            ) : (
              <>No films marked “{STATUS_LABELS[status as MovieStatus]}”.</>
            )}
          </div>
        ) : (
          <div className="movie-grid">
            {movies.map((movie) => (
              <MovieCard
                key={movie.tmdb_id}
                id={movie.tmdb_id}
                title={movie.title}
                year={movie.year}
                posterPath={movie.poster_path}
                status={movie.status}
                rating={movie.rating}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
