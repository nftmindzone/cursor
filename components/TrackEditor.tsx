"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { removeMovieAction, updateNotesAction, updateRatingAction } from "@/lib/actions";

type Props = {
  tmdbId: number;
  rating: number | null;
  notes: string | null;
};

export function TrackEditor({ tmdbId, rating, notes }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [localNotes, setLocalNotes] = useState(notes ?? "");
  const [message, setMessage] = useState<string | null>(null);

  function saveRating(value: number | null) {
    startTransition(async () => {
      const result = await updateRatingAction(tmdbId, value);
      setMessage(result.ok ? "Rating saved" : result.error);
      if (result.ok) router.refresh();
    });
  }

  function saveNotes() {
    startTransition(async () => {
      const result = await updateNotesAction(tmdbId, localNotes);
      setMessage(result.ok ? "Notes saved" : result.error);
      if (result.ok) router.refresh();
    });
  }

  function remove() {
    if (!confirm("Remove this movie from your library?")) return;
    startTransition(async () => {
      const result = await removeMovieAction(tmdbId);
      if (!result.ok) {
        setMessage(result.error);
        return;
      }
      router.push("/library");
      router.refresh();
    });
  }

  return (
    <div className="track-editor">
      <div className="field">
        <label htmlFor="rating">Your rating</label>
        <div className="rating-row">
          <select
            id="rating"
            value={rating ?? ""}
            disabled={pending}
            onChange={(e) => {
              const next = e.target.value === "" ? null : Number(e.target.value);
              saveRating(next);
            }}
          >
            <option value="">Unrated</option>
            {Array.from({ length: 10 }, (_, i) => 10 - i).map((n) => (
              <option key={n} value={n}>
                {n}/10
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="field">
        <label htmlFor="notes">Notes</label>
        <textarea
          id="notes"
          rows={4}
          value={localNotes}
          disabled={pending}
          onChange={(e) => setLocalNotes(e.target.value)}
          placeholder="Thoughts, spoilers, who you watched it with…"
        />
        <button type="button" className="btn btn-secondary" disabled={pending} onClick={saveNotes}>
          Save notes
        </button>
      </div>

      <button type="button" className="btn btn-danger" disabled={pending} onClick={remove}>
        Remove from library
      </button>

      {message ? <p className="form-message" role="status">{message}</p> : null}
    </div>
  );
}
