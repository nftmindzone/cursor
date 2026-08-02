"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2, X } from "lucide-react";
import {
  addTagToNote,
  deleteNote,
  removeTagFromNote,
  updateNote,
} from "@/lib/actions";
import type { NoteWithTags, Notebook } from "@/lib/types";

type SaveState = "idle" | "saving" | "saved" | "error";

export function NoteEditor({
  note,
  notebooks,
}: {
  note: NoteWithTags;
  notebooks: Notebook[];
}) {
  const router = useRouter();
  const [title, setTitle] = useState(note.title);
  const [body, setBody] = useState(note.body);
  const [notebookId, setNotebookId] = useState<string | null>(note.notebook_id);
  const [tags, setTags] = useState(note.tags);
  const [tagDraft, setTagDraft] = useState("");
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [pending, startTransition] = useTransition();
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latest = useRef({ title, body, notebookId });

  useEffect(() => {
    setTitle(note.title);
    setBody(note.body);
    setNotebookId(note.notebook_id);
    setTags(note.tags);
    latest.current = {
      title: note.title,
      body: note.body,
      notebookId: note.notebook_id,
    };
  }, [note.id, note.title, note.body, note.notebook_id, note.tags]);

  useEffect(() => {
    latest.current = { title, body, notebookId };
  }, [title, body, notebookId]);

  function scheduleSave(next: {
    title?: string;
    body?: string;
    notebook_id?: string | null;
  }) {
    if (saveTimer.current) {
      clearTimeout(saveTimer.current);
    }
    setSaveState("saving");
    saveTimer.current = setTimeout(async () => {
      const result = await updateNote(note.id, next);
      if (result.error) {
        setSaveState("error");
        return;
      }
      setSaveState("saved");
      router.refresh();
    }, 600);
  }

  useEffect(() => {
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, []);

  return (
    <div className="mx-auto flex h-full w-full max-w-3xl flex-col px-5 py-6 md:px-10 md:py-8">
      <div className="mb-4 flex flex-wrap items-center gap-3 text-sm text-[var(--muted)]">
        <label className="flex items-center gap-2">
          <span className="sr-only">Notebook</span>
          <select
            value={notebookId ?? ""}
            onChange={(e) => {
              const value = e.target.value || null;
              setNotebookId(value);
              scheduleSave({ notebook_id: value });
            }}
            className="rounded-md border border-[var(--line)] bg-white px-2.5 py-1.5 text-sm text-[var(--ink)] outline-none focus:border-[var(--accent)]"
          >
            <option value="">Inbox</option>
            {notebooks.map((notebook) => (
              <option key={notebook.id} value={notebook.id}>
                {notebook.name}
              </option>
            ))}
          </select>
        </label>

        <span className="status-fade min-w-[4.5rem]" key={saveState} aria-live="polite">
          {saveState === "saving"
            ? "Saving…"
            : saveState === "saved"
              ? "Saved"
              : saveState === "error"
                ? "Save failed"
                : ""}
        </span>

        <button
          type="button"
          disabled={pending}
          className="ml-auto inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-[var(--warn)] transition hover:bg-[rgba(196,92,38,0.08)] disabled:opacity-60"
          onClick={() => {
            if (!window.confirm("Delete this note permanently?")) return;
            startTransition(async () => {
              await deleteNote(note.id);
            });
          }}
        >
          <Trash2 size={15} />
          Delete
        </button>
      </div>

      <input
        value={title}
        onChange={(e) => {
          const value = e.target.value;
          setTitle(value);
          scheduleSave({ title: value, body: latest.current.body });
        }}
        placeholder="Untitled"
        aria-label="Note title"
        className="brand w-full border-0 bg-transparent text-4xl leading-tight text-[var(--ink)] outline-none placeholder:text-[var(--line)] md:text-5xl"
      />

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {tags.map((tag) => (
          <span
            key={tag.id}
            className="inline-flex items-center gap-1 rounded-md bg-[var(--accent-soft)] px-2 py-1 text-xs font-medium text-[var(--accent)]"
          >
            {tag.name}
            <button
              type="button"
              aria-label={`Remove tag ${tag.name}`}
              className="rounded-sm p-0.5 hover:bg-white"
              onClick={() => {
                startTransition(async () => {
                  const result = await removeTagFromNote(note.id, tag.id);
                  if (result.error) {
                    window.alert(result.error);
                    return;
                  }
                  setTags((current) => current.filter((t) => t.id !== tag.id));
                  router.refresh();
                });
              }}
            >
              <X size={12} />
            </button>
          </span>
        ))}
        <form
          className="inline-flex"
          onSubmit={(e) => {
            e.preventDefault();
            const value = tagDraft.trim();
            if (!value) return;
            startTransition(async () => {
              const result = await addTagToNote(note.id, value);
              if (result.error) {
                window.alert(result.error);
                return;
              }
              setTagDraft("");
              router.refresh();
            });
          }}
        >
          <input
            value={tagDraft}
            onChange={(e) => setTagDraft(e.target.value)}
            placeholder="Add tag"
            aria-label="Add tag"
            className="w-28 rounded-md border border-dashed border-[var(--line)] bg-transparent px-2 py-1 text-xs outline-none focus:border-[var(--accent)]"
          />
        </form>
      </div>

      <textarea
        value={body}
        onChange={(e) => {
          const value = e.target.value;
          setBody(value);
          scheduleSave({ title: latest.current.title, body: value });
        }}
        placeholder="Write in markdown…"
        aria-label="Note body"
        className="mt-6 min-h-[55vh] w-full flex-1 resize-none border-0 bg-transparent text-base leading-7 text-[var(--ink)] outline-none placeholder:text-[var(--muted)]"
      />
    </div>
  );
}
