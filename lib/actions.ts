"use server";

import { revalidatePath } from "next/cache";
import { getMovie, removeMovie, updateTracking, upsertMovie } from "./db";
import { getMovieDetails, yearFromDate } from "./tmdb";
import type { MovieStatus } from "./types";

export type ActionResult = { ok: true } | { ok: false; error: string };

export async function addMovieAction(
  tmdbId: number,
  status: MovieStatus = "want"
): Promise<ActionResult> {
  try {
    const details = await getMovieDetails(tmdbId);
    upsertMovie({
      tmdb_id: details.id,
      title: details.title,
      year: yearFromDate(details.release_date),
      poster_path: details.poster_path,
      overview: details.overview,
      status,
    });
    revalidatePath("/");
    revalidatePath("/library");
    revalidatePath(`/movie/${tmdbId}`);
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Failed to add movie",
    };
  }
}

export async function updateStatusAction(
  tmdbId: number,
  status: MovieStatus
): Promise<ActionResult> {
  try {
    const existing = getMovie(tmdbId);
    if (!existing) {
      const details = await getMovieDetails(tmdbId);
      upsertMovie({
        tmdb_id: details.id,
        title: details.title,
        year: yearFromDate(details.release_date),
        poster_path: details.poster_path,
        overview: details.overview,
        status,
      });
    } else {
      updateTracking(tmdbId, { status });
    }
    revalidatePath("/");
    revalidatePath("/library");
    revalidatePath(`/movie/${tmdbId}`);
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Failed to update status",
    };
  }
}

export async function updateRatingAction(
  tmdbId: number,
  rating: number | null
): Promise<ActionResult> {
  try {
    if (rating !== null && (rating < 1 || rating > 10)) {
      return { ok: false, error: "Rating must be between 1 and 10" };
    }
    const existing = getMovie(tmdbId);
    if (!existing) {
      return { ok: false, error: "Add the movie to your library first" };
    }
    updateTracking(tmdbId, { rating });
    revalidatePath("/library");
    revalidatePath(`/movie/${tmdbId}`);
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Failed to update rating",
    };
  }
}

export async function updateNotesAction(
  tmdbId: number,
  notes: string
): Promise<ActionResult> {
  try {
    const existing = getMovie(tmdbId);
    if (!existing) {
      return { ok: false, error: "Add the movie to your library first" };
    }
    updateTracking(tmdbId, { notes: notes.trim() || null });
    revalidatePath("/library");
    revalidatePath(`/movie/${tmdbId}`);
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Failed to save notes",
    };
  }
}

export async function removeMovieAction(tmdbId: number): Promise<ActionResult> {
  try {
    removeMovie(tmdbId);
    revalidatePath("/");
    revalidatePath("/library");
    revalidatePath(`/movie/${tmdbId}`);
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Failed to remove movie",
    };
  }
}
