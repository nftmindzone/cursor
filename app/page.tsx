import { MovieCard } from "@/components/MovieCard";
import { SearchForm } from "@/components/SearchForm";
import { getMovie } from "@/lib/db";
import { getTrendingMovies, hasTmdbKey, searchMovies, yearFromDate } from "@/lib/tmdb";

type Props = {
  searchParams: Promise<{ q?: string }>;
};

export default async function HomePage({ searchParams }: Props) {
  const { q } = await searchParams;
  const query = q?.trim() ?? "";
  const keyReady = hasTmdbKey();

  let results: Awaited<ReturnType<typeof searchMovies>> = [];
  let trending: Awaited<ReturnType<typeof getTrendingMovies>> = [];
  let error: string | null = null;

  if (keyReady) {
    try {
      if (query) {
        results = await searchMovies(query);
      } else {
        trending = (await getTrendingMovies()).slice(0, 12);
      }
    } catch (err) {
      error = err instanceof Error ? err.message : "Could not reach TMDB";
    }
  }

  const movies = query ? results : trending;

  return (
    <div className="page">
      <section className="hero">
        <h1 className="hero-brand">ReelLog</h1>
        <p className="hero-line">
          Search the catalog, save what matters, and keep your watch status honest.
        </p>
        <SearchForm defaultQuery={query} autofocus />
        {!keyReady ? (
          <p className="banner-warn">
            Add a <code>TMDB_API_KEY</code> to <code>.env.local</code> to enable search.
            Copy from <code>.env.example</code>.
          </p>
        ) : null}
        {error ? <p className="banner-warn">{error}</p> : null}
      </section>

      {keyReady ? (
        <section className="section">
          <div className="section-head">
            <div>
              <h2>{query ? `Results for “${query}”` : "Trending this week"}</h2>
              <p>
                {query
                  ? `${movies.length} title${movies.length === 1 ? "" : "s"} found`
                  : "Add anything that catches your eye"}
              </p>
            </div>
          </div>

          {movies.length === 0 ? (
            <div className="empty-state">
              {query ? "No movies matched that search." : "No trending titles available."}
            </div>
          ) : (
            <div className="movie-grid">
              {movies.map((movie) => {
                const tracked = getMovie(movie.id);
                return (
                  <MovieCard
                    key={movie.id}
                    id={movie.id}
                    title={movie.title}
                    year={yearFromDate(movie.release_date)}
                    posterPath={movie.poster_path}
                    status={tracked?.status}
                    rating={tracked?.rating}
                  />
                );
              })}
            </div>
          )}
        </section>
      ) : null}
    </div>
  );
}
