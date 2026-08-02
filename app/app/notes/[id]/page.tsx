import { notFound } from "next/navigation";
import { NoteEditor } from "@/components/NoteEditor";
import { AppWorkspace } from "@/app/app/workspace";
import { getNote, getNotebooks } from "@/lib/data";

type Params = Promise<{ id: string }>;
type SearchParams = Promise<{
  notebook?: string;
  tag?: string;
}>;

export default async function NotePage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const { id } = await params;
  const filter = await searchParams;
  const [note, notebooks] = await Promise.all([getNote(id), getNotebooks()]);

  if (!note) {
    notFound();
  }

  return (
    <AppWorkspace filter={filter} activeNoteId={note.id}>
      <NoteEditor note={note} notebooks={notebooks} />
    </AppWorkspace>
  );
}
