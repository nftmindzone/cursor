"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import {
  BookOpen,
  Inbox,
  LogOut,
  Menu,
  Plus,
  Search,
  Tag as TagIcon,
  X,
} from "lucide-react";
import {
  createNotebook,
  createNote,
  deleteNotebook,
  renameNotebook,
  signOut,
} from "@/lib/actions";
import type { NoteWithTags, Notebook, Tag } from "@/lib/types";

type Props = {
  notebooks: Notebook[];
  tags: Tag[];
  notes: NoteWithTags[];
  activeNoteId?: string;
  activeNotebookId?: string | null;
  activeTagId?: string | null;
};

export function AppShell({
  notebooks,
  tags,
  notes,
  activeNoteId,
  activeNotebookId,
  activeTagId,
  children,
}: Props & { children: React.ReactNode }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  const filteredNotes = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return notes;
    return notes.filter(
      (note) =>
        note.title.toLowerCase().includes(q) || note.body.toLowerCase().includes(q),
    );
  }, [notes, query]);

  function notebookHref(id: string | null) {
    if (id === null) return "/app?notebook=inbox";
    return `/app?notebook=${id}`;
  }

  function tagHref(id: string) {
    return `/app?tag=${id}`;
  }

  return (
    <div className="flex min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      {sidebarOpen ? (
        <button
          type="button"
          aria-label="Close sidebar"
          className="fixed inset-0 z-30 bg-[rgba(18,20,26,0.28)] md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      ) : null}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[17.5rem] flex-col border-r border-[var(--line)] bg-[var(--surface)] transition-transform duration-300 md:static md:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-[var(--line)] px-4 py-4">
          <Link href="/app" className="brand text-2xl">
            TideNote
          </Link>
          <button
            type="button"
            className="rounded-md p-1.5 text-[var(--muted)] md:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        </div>

        <div className="border-b border-[var(--line)] px-3 py-3">
          <label className="relative block">
            <Search
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"
            />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search notes"
              className="w-full rounded-md border border-[var(--line)] bg-white py-2 pl-9 pr-3 text-sm outline-none transition focus:border-[var(--accent)]"
            />
          </label>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-4">
          <div className="mb-2 flex items-center justify-between px-1">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--muted)]">
              Notebooks
            </p>
            <button
              type="button"
              disabled={pending}
              className="rounded-md p-1 text-[var(--muted)] transition hover:bg-[var(--accent-soft)] hover:text-[var(--accent)]"
              aria-label="New notebook"
              onClick={() => {
                const name = window.prompt("Notebook name");
                if (!name) return;
                startTransition(async () => {
                  const result = await createNotebook(name);
                  if (result.error) {
                    window.alert(result.error);
                    return;
                  }
                  if (result.notebook) {
                    router.push(notebookHref(result.notebook.id));
                    router.refresh();
                  }
                });
              }}
            >
              <Plus size={16} />
            </button>
          </div>

          <nav className="space-y-1">
            <Link
              href="/app"
              aria-current={activeNotebookId === undefined && !activeTagId ? "page" : undefined}
              className={`flex items-center gap-2 rounded-md px-2.5 py-2 text-sm transition ${
                activeNotebookId === undefined && !activeTagId
                  ? "bg-[var(--accent-soft)] font-medium text-[var(--accent)]"
                  : "text-[var(--ink)] hover:bg-white"
              }`}
              onClick={() => setSidebarOpen(false)}
            >
              <BookOpen size={15} />
              All notes
            </Link>
            <Link
              href={notebookHref(null)}
              aria-current={activeNotebookId === null ? "page" : undefined}
              className={`flex items-center gap-2 rounded-md px-2.5 py-2 text-sm transition ${
                activeNotebookId === null
                  ? "bg-[var(--accent-soft)] font-medium text-[var(--accent)]"
                  : "text-[var(--ink)] hover:bg-white"
              }`}
              onClick={() => setSidebarOpen(false)}
            >
              <Inbox size={15} />
              Inbox
            </Link>
            {notebooks.map((notebook) => (
              <div key={notebook.id} className="group flex items-center gap-1">
                <Link
                  href={notebookHref(notebook.id)}
                  aria-current={activeNotebookId === notebook.id ? "page" : undefined}
                  className={`flex min-w-0 flex-1 items-center gap-2 rounded-md px-2.5 py-2 text-sm transition ${
                    activeNotebookId === notebook.id
                      ? "bg-[var(--accent-soft)] font-medium text-[var(--accent)]"
                      : "text-[var(--ink)] hover:bg-white"
                  }`}
                  onClick={() => setSidebarOpen(false)}
                >
                  <BookOpen size={15} className="shrink-0" />
                  <span className="truncate">{notebook.name}</span>
                </Link>
                <button
                  type="button"
                  className="hidden rounded-md px-1.5 py-1 text-xs text-[var(--muted)] group-hover:inline-flex hover:text-[var(--ink)]"
                  onClick={() => {
                    const name = window.prompt("Rename notebook", notebook.name);
                    if (!name || name === notebook.name) return;
                    startTransition(async () => {
                      const result = await renameNotebook(notebook.id, name);
                      if (result.error) window.alert(result.error);
                      else router.refresh();
                    });
                  }}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="hidden rounded-md px-1.5 py-1 text-xs text-[var(--warn)] group-hover:inline-flex"
                  onClick={() => {
                    if (!window.confirm(`Delete notebook “${notebook.name}”?`)) return;
                    startTransition(async () => {
                      const result = await deleteNotebook(notebook.id);
                      if (result.error) window.alert(result.error);
                      else {
                        router.push("/app");
                        router.refresh();
                      }
                    });
                  }}
                >
                  Del
                </button>
              </div>
            ))}
          </nav>

          {tags.length > 0 ? (
            <div className="mt-6">
              <p className="mb-2 px-1 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--muted)]">
                Tags
              </p>
              <nav className="space-y-1">
                {tags.map((tag) => (
                  <Link
                    key={tag.id}
                    href={tagHref(tag.id)}
                    aria-current={activeTagId === tag.id ? "page" : undefined}
                    className={`flex items-center gap-2 rounded-md px-2.5 py-2 text-sm transition ${
                      activeTagId === tag.id
                        ? "bg-[var(--accent-soft)] font-medium text-[var(--accent)]"
                        : "text-[var(--ink)] hover:bg-white"
                    }`}
                    onClick={() => setSidebarOpen(false)}
                  >
                    <TagIcon size={15} />
                    <span className="truncate">{tag.name}</span>
                  </Link>
                ))}
              </nav>
            </div>
          ) : null}

          <div className="mt-6">
            <p className="mb-2 px-1 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--muted)]">
              Notes
            </p>
            <ul className="space-y-1">
              {filteredNotes.length === 0 ? (
                <li className="px-2.5 py-3 text-sm text-[var(--muted)]">No notes yet.</li>
              ) : (
                filteredNotes.map((note, index) => (
                  <li
                    key={note.id}
                    className="slide-in"
                    style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
                  >
                    <Link
                      href={`/app/notes/${note.id}`}
                      aria-current={activeNoteId === note.id ? "page" : undefined}
                      className={`block rounded-md px-2.5 py-2 transition ${
                        activeNoteId === note.id
                          ? "bg-white shadow-sm ring-1 ring-[var(--line)]"
                          : "hover:bg-white"
                      }`}
                      onClick={() => setSidebarOpen(false)}
                    >
                      <p className="truncate text-sm font-medium">{note.title || "Untitled"}</p>
                      <p className="mt-0.5 truncate text-xs text-[var(--muted)]">
                        {note.body.trim() || "Empty note"}
                      </p>
                    </Link>
                  </li>
                ))
              )}
            </ul>
          </div>
        </div>

        <div className="border-t border-[var(--line)] p-3">
          <button
            type="button"
            disabled={pending}
            className="mb-2 flex w-full items-center justify-center gap-2 rounded-md bg-[var(--accent)] px-3 py-2.5 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-60"
            onClick={() => {
              startTransition(async () => {
                await createNote(
                  activeNotebookId === undefined ? null : activeNotebookId ?? null,
                );
              });
            }}
          >
            <Plus size={16} />
            New note
          </button>
          <form action={signOut}>
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-md px-3 py-2 text-sm text-[var(--muted)] transition hover:bg-white hover:text-[var(--ink)]"
            >
              <LogOut size={15} />
              Log out
            </button>
          </form>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-3 border-b border-[var(--line)] bg-[var(--surface)] px-4 py-3 md:hidden">
          <button
            type="button"
            className="rounded-md border border-[var(--line)] p-2 text-[var(--ink)]"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open sidebar"
          >
            <Menu size={18} />
          </button>
          <p className="brand text-xl">TideNote</p>
        </div>
        <main className="page-enter min-h-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
