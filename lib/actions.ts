"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Notebook, Tag } from "@/lib/types";

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return { supabase, user };
}

export async function signUp(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || password.length < 6) {
    return { error: "Use a valid email and a password with at least 6 characters." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({ email, password });

  if (error) {
    return { error: error.message };
  }

  redirect("/app");
}

export async function signIn(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "Email and password are required." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    return { error: error.message };
  }

  redirect("/app");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

export async function createNotebook(name: string): Promise<{ error?: string; notebook?: Notebook }> {
  const trimmed = name.trim();
  if (!trimmed) {
    return { error: "Notebook name is required." };
  }

  const { supabase, user } = await requireUser();
  const { data, error } = await supabase
    .from("notebooks")
    .insert({ name: trimmed, user_id: user.id })
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/app");
  return { notebook: data as Notebook };
}

export async function renameNotebook(
  id: string,
  name: string,
): Promise<{ error?: string }> {
  const trimmed = name.trim();
  if (!trimmed) {
    return { error: "Notebook name is required." };
  }

  const { supabase } = await requireUser();
  const { error } = await supabase
    .from("notebooks")
    .update({ name: trimmed, updated_at: new Date().toISOString() })
    .eq("id", id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/app");
  return {};
}

export async function deleteNotebook(id: string): Promise<{ error?: string }> {
  const { supabase } = await requireUser();
  const { error } = await supabase.from("notebooks").delete().eq("id", id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/app");
  return {};
}

export async function createNote(notebookId: string | null): Promise<void> {
  const { supabase, user } = await requireUser();
  const { data, error } = await supabase
    .from("notes")
    .insert({
      user_id: user.id,
      notebook_id: notebookId,
      title: "Untitled",
      body: "",
    })
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/app");
  redirect(`/app/notes/${data.id}`);
}

export async function updateNote(
  id: string,
  fields: { title?: string; body?: string; notebook_id?: string | null },
): Promise<{ error?: string; updated_at?: string }> {
  const { supabase } = await requireUser();
  const payload: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  if (fields.title !== undefined) {
    payload.title = fields.title.trim() || "Untitled";
  }
  if (fields.body !== undefined) {
    payload.body = fields.body;
  }
  if (fields.notebook_id !== undefined) {
    payload.notebook_id = fields.notebook_id;
  }

  const { data, error } = await supabase
    .from("notes")
    .update(payload)
    .eq("id", id)
    .select("updated_at")
    .single();

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/app");
  revalidatePath(`/app/notes/${id}`);
  return { updated_at: data.updated_at as string };
}

export async function deleteNote(id: string): Promise<{ error?: string }> {
  const { supabase } = await requireUser();
  const { error } = await supabase.from("notes").delete().eq("id", id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/app");
  redirect("/app");
}

export async function ensureTag(name: string): Promise<{ error?: string; tag?: Tag }> {
  const trimmed = name.trim().toLowerCase();
  if (!trimmed) {
    return { error: "Tag name is required." };
  }

  const { supabase, user } = await requireUser();
  const { data: existing } = await supabase
    .from("tags")
    .select("*")
    .eq("name", trimmed)
    .maybeSingle();

  if (existing) {
    return { tag: existing as Tag };
  }

  const { data, error } = await supabase
    .from("tags")
    .insert({ name: trimmed, user_id: user.id })
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/app");
  return { tag: data as Tag };
}

export async function addTagToNote(noteId: string, tagName: string): Promise<{ error?: string }> {
  const tagResult = await ensureTag(tagName);
  if (tagResult.error || !tagResult.tag) {
    return { error: tagResult.error ?? "Could not create tag." };
  }

  const { supabase } = await requireUser();
  const { error } = await supabase.from("note_tags").upsert({
    note_id: noteId,
    tag_id: tagResult.tag.id,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/app");
  revalidatePath(`/app/notes/${noteId}`);
  return {};
}

export async function removeTagFromNote(
  noteId: string,
  tagId: string,
): Promise<{ error?: string }> {
  const { supabase } = await requireUser();
  const { error } = await supabase
    .from("note_tags")
    .delete()
    .eq("note_id", noteId)
    .eq("tag_id", tagId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/app");
  revalidatePath(`/app/notes/${noteId}`);
  return {};
}
