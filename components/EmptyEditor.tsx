import { createNote } from "@/lib/actions";

export function EmptyEditor({ notebookId }: { notebookId?: string | null }) {
  const targetNotebook =
    notebookId === undefined ? null : notebookId;

  return (
    <div className="flex h-full min-h-[60vh] flex-col items-center justify-center px-6 text-center">
      <p className="brand text-3xl text-[var(--ink)]">Your page is clear</p>
      <p className="mt-3 max-w-sm text-sm text-[var(--muted)]">
        Pick a note from the sidebar, or start a fresh one and let TideNote keep up as you type.
      </p>
      <form className="mt-8" action={createNote.bind(null, targetNotebook)}>
        <button
          type="submit"
          className="rounded-md bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white transition hover:brightness-110"
        >
          New note
        </button>
      </form>
    </div>
  );
}
