import { createClient } from "@/lib/supabase/server";
import type { Note, Notebook, NoteWithTags, Tag } from "@/lib/types";

export async function getNotebooks(): Promise<Notebook[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("notebooks")
    .select("*")
    .order("name", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as Notebook[];
}

export async function getTags(): Promise<Tag[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("tags")
    .select("*")
    .order("name", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as Tag[];
}

export async function getNotes(options?: {
  notebookId?: string | null;
  tagId?: string | null;
}): Promise<NoteWithTags[]> {
  const supabase = await createClient();
  let query = supabase
    .from("notes")
    .select("*, note_tags(tag_id, tags(*))")
    .order("updated_at", { ascending: false });

  if (options?.notebookId === null) {
    query = query.is("notebook_id", null);
  } else if (options?.notebookId) {
    query = query.eq("notebook_id", options.notebookId);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(error.message);
  }

  const notes = (data ?? []).map((row) => {
    const raw = row as Note & {
      note_tags?: { tag_id: string; tags: Tag | Tag[] | null }[];
    };
    const tags: Tag[] = (raw.note_tags ?? [])
      .map((nt) => (Array.isArray(nt.tags) ? nt.tags[0] : nt.tags))
      .filter((tag): tag is Tag => Boolean(tag));

    const { note_tags: unusedNoteTags, ...note } = raw;
    void unusedNoteTags;
    return { ...note, tags };
  });

  if (options?.tagId) {
    return notes.filter((note) => note.tags.some((tag) => tag.id === options.tagId));
  }

  return notes;
}

export async function getNote(id: string): Promise<NoteWithTags | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("notes")
    .select("*, note_tags(tag_id, tags(*))")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (!data) {
    return null;
  }

  const raw = data as Note & {
    note_tags?: { tag_id: string; tags: Tag | Tag[] | null }[];
  };
  const tags: Tag[] = (raw.note_tags ?? [])
    .map((nt) => (Array.isArray(nt.tags) ? nt.tags[0] : nt.tags))
    .filter((tag): tag is Tag => Boolean(tag));

  const { note_tags: unusedNoteTags, ...note } = raw;
  void unusedNoteTags;
  return { ...note, tags };
}
