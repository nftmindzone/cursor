import { EmptyEditor } from "@/components/EmptyEditor";
import { AppWorkspace } from "@/app/app/workspace";

type SearchParams = Promise<{
  notebook?: string;
  tag?: string;
}>;

export default async function AppHomePage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const filter = await searchParams;
  let notebookId: string | null | undefined = undefined;
  if (filter.notebook === "inbox") notebookId = null;
  else if (filter.notebook) notebookId = filter.notebook;

  return (
    <AppWorkspace filter={filter}>
      <EmptyEditor notebookId={notebookId} />
    </AppWorkspace>
  );
}
