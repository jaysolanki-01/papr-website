import { AddForm } from "@/components/admin/add-form";
import { Card, SubmitButton } from "@/components/admin/ui";
import { addAuthor, addCategory, deleteTaxonomy } from "@/lib/admin/actions-misc";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata = { title: "Authors & categories" };

function Row({ table, id, name }: { table: "authors" | "categories"; id: string; name: string }) {
  return (
    <li className="flex items-center justify-between gap-3 py-2.5 text-sm">
      <span>{name}</span>
      <form action={deleteTaxonomy}>
        <input type="hidden" name="table" value={table} />
        <input type="hidden" name="id" value={id} />
        <SubmitButton variant="danger" pendingText="…">Delete</SubmitButton>
      </form>
    </li>
  );
}

export default async function Taxonomy() {
  const { supabase } = await requireAdmin();
  const [authors, categories] = await Promise.all([
    supabase.from("authors").select("id,name").order("name"),
    supabase.from("categories").select("id,name").order("sort_order"),
  ]);
  return (
    <div className="max-w-4xl">
      <h1 className="mb-6 text-2xl font-semibold">Authors & categories</h1>
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <h2 className="font-medium">Authors</h2>
          <ul className="mt-3 divide-y divide-border">{(authors.data ?? []).map((a) => <Row key={a.id} table="authors" id={a.id} name={a.name} />)}</ul>
          {!authors.data?.length && <p className="mt-3 text-sm text-muted">No authors yet.</p>}
          <AddForm action={addAuthor} withBio label="Author" />
        </Card>
        <Card>
          <h2 className="font-medium">Categories</h2>
          <ul className="mt-3 divide-y divide-border">{(categories.data ?? []).map((c) => <Row key={c.id} table="categories" id={c.id} name={c.name} />)}</ul>
          <AddForm action={addCategory} label="Category" />
          <p className="mt-3 text-xs text-muted">Deleting a category leaves its articles uncategorised.</p>
        </Card>
      </div>
    </div>
  );
}
