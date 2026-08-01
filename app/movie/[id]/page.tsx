import Image from "next/image";
import { notFound } from "next/navigation";
import { StatusControls } from "@/components/StatusControls";
import { TrackEditor } from "@/components/TrackEditor";
import { getMovie } from "@/lib/db";
import { getMovieDetails, hasTmdbKey, posterUrl, yearFromDate } from "@/lib/tmdb";
import { STATUS_LABELS } from "@/lib/types";

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const tmdbId = Number(id);
  if (!Number.isFinite(tmdbId)) return { title: "Movie" };

  const tracked = getMovie(tmdbId);
  if (tracked) return { title: tracked.title };

  if (!hasTmdbKey()) return { title: "Movie" };

  try {
    const details = await getMovieDetails(tmdbId);
    return { title: details.title };
  } catch {
    return { title: "Movie" };
  }
}

export default async function MoviePage({ params }: Props) {
  const { id } = await params;
  const tmdbId = Number(id);
  if (!Number.isFinite(tmdbId)) notFound();

  const tracked = getMovie(tmdbId);
  let title = tracked?.title;
  let year = tracked?.year ?? null;
  let overview = tracked?.overview ?? null;
  let posterPath = tracked?.poster_path ?? null;
  let runtime: number | null = null;
  let genres: string[] = [];
  let fetchError: string | null = null;

  if (hasTmdbKey()) {
    try {
      const details = await getMovieDetails(tmdbId);
      title = details.title;
      year = yearFromDate(details.release_date);
      overview = details.overview;
      posterPath = details.poster_path;
      runtime = details.runtime;
      genres = details.genres?.map((g) => g.name) ?? [];
    } catch (err) {
      if (!tracked) {
        fetchError = err instanceof Error ? err.message : "Movie not found";
      }
    }
  } else if (!tracked) {
    fetchError = "TMDB_API_KEY is required to load movie details.";
  }

  if (!title) {
    if (fetchError) {
      return (
        <div className="page">
          <p className="banner-warn" style={{ marginTop: "2rem" }}>
            {fetchError}
          </p>
        </div>
      );
    }
    notFound();
  }

  const src = posterUrl(posterPath, "w500");
  const metaBits = [
    year ? String(year) : null,
    runtime ? `${runtime} min` : null,
    tracked ? STATUS_LABELS[tracked.status] : null,
  ].filter(Boolean);

  return (
    <div className="page">
      <article className="detail">
        <div className="detail-poster">
          {src ? (
            <Image src={src} alt="" width={500} height={750} priority />
          ) : (
            <div className="movie-poster-fallback">No poster</div>
          )}
        </div>

        <div className="detail-copy">
          <h1>{title}</h1>
          <p className="detail-meta">
            {metaBits.join(" · ")}
            {genres.length ? ` · ${genres.slice(0, 3).join(", ")}` : ""}
          </p>
          {overview ? <p className="detail-overview">{overview}</p> : null}

          <StatusControls tmdbId={tmdbId} currentStatus={tracked?.status} />

          {tracked ? (
            <div className="panel">
              <h2>Your log</h2>
              <TrackEditor
                tmdbId={tmdbId}
                rating={tracked.rating}
                notes={tracked.notes}
              />
            </div>
          ) : (
            <div className="panel">
              <h2>Not in your library yet</h2>
              <p style={{ margin: 0, color: "var(--muted)" }}>
                Pick a status above to start tracking this title.
              </p>
            </div>
          )}
        </div>
      </article>
    </div>
  );
}
