import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Trash2 } from "lucide-react";
import { getAdmin } from "@/lib/auth";
import { getDB } from "@/lib/cf";
import { getResource } from "@/lib/resources";
import { PageHeader } from "@/components/admin/page-header";
import { ResourceForm } from "@/components/admin/forms";
import { ActionButton } from "@/components/admin/buttons";
import { deleteItem, saveItem } from "../../actions";

// Handles both /admin/<type>/new and /admin/<type>/<id>.
export default async function EditPage({ params }: { params: Promise<{ resource: string; id: string }> }) {
  if (!(await getAdmin())) notFound();
  const { resource, id: rawId } = await params;
  const r = getResource(resource);
  if (!r) notFound();

  const isNew = rawId === "new";
  const id = isNew ? null : Number(rawId);
  if (!isNew && !Number.isInteger(id)) notFound();

  const db = await getDB();
  let values: Record<string, unknown> = {};
  if (id !== null) {
    const row = await db.prepare(`SELECT * FROM ${r.table} WHERE id = ?`).bind(id).first<Record<string, unknown>>();
    if (!row) notFound();
    values = row;
  } else {
    // Sensible defaults for a new item: published, new works first, everything else last.
    const sql =
      r.key === "works"
        ? `SELECT COALESCE(MIN(sort_order), 1) - 1 AS n FROM ${r.table}`
        : `SELECT COALESCE(MAX(sort_order), 0) + 1 AS n FROM ${r.table}`;
    const pos = await db.prepare(sql).first<{ n: number }>();
    values = { published: 1, sort_order: pos?.n ?? 0 };
  }

  const categories = r.fields.some((f) => f.type === "category")
    ? (await db.prepare("SELECT id, name FROM categories ORDER BY sort_order, id").all<{ id: number; name: string }>()).results
    : [];

  return (
    <div className="max-w-3xl">
      <Link href={`/admin/${r.key}`} className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-muted hover:text-ink">
        <ArrowLeft className="size-4" /> {r.label}
      </Link>
      <PageHeader title={isNew ? `New ${r.singular.toLowerCase()}` : `Edit ${r.singular.toLowerCase()}`}>
        {id !== null && (
          <ActionButton
            action={deleteItem.bind(null, r.key, id)}
            confirm={`Delete this ${r.singular.toLowerCase()}? This can’t be undone.`}
            className="rounded-xl px-4 py-2.5 font-semibold text-tomato hover:bg-tomato/10"
          >
            <Trash2 className="size-4" /> Delete
          </ActionButton>
        )}
      </PageHeader>
      <ResourceForm action={saveItem.bind(null, r.key, id)} fields={r.fields} values={values} categories={categories} />
    </div>
  );
}
