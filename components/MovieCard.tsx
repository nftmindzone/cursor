import Image from "next/image";
import Link from "next/link";
import { posterUrl } from "@/lib/tmdb";
import type { MovieStatus } from "@/lib/types";
import { STATUS_LABELS } from "@/lib/types";
import { StatusControls } from "./StatusControls";

type Props = {
  id: number;
  title: string;
  year?: number | null;
  posterPath?: string | null;
  overview?: string | null;
  status?: MovieStatus | null;
  rating?: number | null;
  showControls?: boolean;
};

export function MovieCard({
  id,
  title,
  year,
  posterPath,
  overview,
  status,
  rating,
  showControls = true,
}: Props) {
  const src = posterUrl(posterPath);

  return (
    <article className="movie-card">
      <Link href={`/movie/${id}`} className="movie-card-media">
        {src ? (
          <Image
            src={src}
            alt=""
            width={342}
            height={513}
            className="movie-poster"
          />
        ) : (
          <div className="movie-poster-fallback" aria-hidden>
            No poster
          </div>
        )}
        {status ? <span className="poster-status">{STATUS_LABELS[status]}</span> : null}
      </Link>
      <div className="movie-card-body">
        <h3 className="movie-title">
          <Link href={`/movie/${id}`}>{title}</Link>
        </h3>
        <p className="movie-meta">
          {year ? <span>{year}</span> : <span>Year unknown</span>}
          {rating ? <span className="rating-pill">{rating}/10</span> : null}
        </p>
        {overview ? <p className="movie-overview">{overview}</p> : null}
        {showControls ? <StatusControls tmdbId={id} currentStatus={status} compact /> : null}
      </div>
    </article>
  );
}
