import { AppShell } from "@/components/AppShell";
import { getNotebooks, getNotes, getTags } from "@/lib/data";

type Filter = {
  notebook?: string;
  tag?: string;
};

export async function AppWorkspace({
  children,
  filter,
  activeNoteId,
}: {
  children: React.ReactNode;
  filter?: Filter;
  activeNoteId?: string;
}) {
  const tagId = filter?.tag ?? null;
  let notebookId: string | null | undefined = undefined;

  if (filter?.notebook === "inbox") {
    notebookId = null;
  } else if (filter?.notebook) {
    notebookId = filter.notebook;
  }

  const [notebooks, tags, notes] = await Promise.all([
    getNotebooks(),
    getTags(),
    getNotes({
      notebookId: tagId ? undefined : notebookId,
      tagId,
    }),
  ]);

  return (
    <AppShell
      notebooks={notebooks}
      tags={tags}
      notes={notes}
      activeNoteId={activeNoteId}
      activeNotebookId={notebookId}
      activeTagId={tagId}
    >
      {children}
    </AppShell>
  );
}
