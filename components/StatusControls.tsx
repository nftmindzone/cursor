"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { addMovieAction, updateStatusAction } from "@/lib/actions";
import type { MovieStatus } from "@/lib/types";
import { STATUS_LABELS } from "@/lib/types";

const STATUSES: MovieStatus[] = ["want", "watching", "watched"];

type Props = {
  tmdbId: number;
  currentStatus?: MovieStatus | null;
  compact?: boolean;
};

export function StatusControls({ tmdbId, currentStatus, compact }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function setStatus(status: MovieStatus) {
    startTransition(async () => {
      const result = currentStatus
        ? await updateStatusAction(tmdbId, status)
        : await addMovieAction(tmdbId, status);
      if (!result.ok) {
        alert(result.error);
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className={`status-controls ${compact ? "is-compact" : ""}`} role="group" aria-label="Watch status">
      {STATUSES.map((status) => {
        const active = currentStatus === status;
        return (
          <button
            key={status}
            type="button"
            className={`status-chip ${active ? "is-active" : ""}`}
            disabled={pending}
            onClick={() => setStatus(status)}
            aria-pressed={active}
          >
            {STATUS_LABELS[status]}
          </button>
        );
      })}
    </div>
  );
}
