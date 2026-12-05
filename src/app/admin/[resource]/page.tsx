import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowDown, ArrowUp, Eye, EyeOff, Pencil, Plus } from "lucide-react";
import { getAdmin } from "@/lib/auth";
import { getDB } from "@/lib/cf";
import { color } from "@/lib/colors";
import { getResource } from "@/lib/resources";
import { Notice, PageHeader } from "@/components/admin/page-header";
import { ActionButton } from "@/components/admin/buttons";
import { moveItem, togglePublished } from "../actions";

type Row = Record<string, string | number | null> & { id: number };

export default async function ListPage({
  params,
  searchParams,
}: {
  params: Promise<{ resource: string }>;
  searchParams: Promise<{ saved?: string; deleted?: string; category?: string }>;
}) {
  if (!(await getAdmin())) notFound();
  const r = getResource((await params).resource);
  if (!r) notFound();
  const sp = await searchParams;
  const db = await getDB();

  const hasCategory = r.fields.some((f) => f.type === "category");
  const hasPublished = r.fields.some((f) => f.name === "published");
  const categories = hasCategory
    ? (await db.prepare("SELECT id, name, color FROM categories ORDER BY sort_order, id").all<{ id: number; name: string; color: string }>()).results
    : [];
  const catFilter = hasCategory && sp.category ? Number(sp.category) : null;

  const rows = (
    catFilter
      ? await db.prepare(`SELECT * FROM ${r.table} WHERE category_id = ? ORDER BY sort_order, id`).bind(catFilter).all<Row>()
      : await db.prepare(`SELECT * FROM ${r.table} ORDER BY sort_order, id`).all<Row>()
  ).results;
  const catById = new Map(categories.map((c) => [c.id, c]));

  return (
    <div className="max-w-5xl">
      <PageHeader title={r.label} description={r.description}>
        <Link
          href={`/admin/${r.key}/new`}
          className="inline-flex items-center gap-2 rounded-xl bg-violet px-5 py-3 font-bold text-white transition hover:bg-ink"
        >
          <Plus className="size-5" /> Add {r.singular.toLowerCase()}
        </Link>
      </PageHeader>

      {sp.saved && <Notice>Saved. Your site is updated.</Notice>}
      {sp.deleted && <Notice>Deleted.</Notice>}

      {hasCategory && categories.length > 0 && (
        <div className="mb-5 flex flex-wrap gap-2 text-sm font-semibold">
          <Link href={`/admin/${r.key}`} className={`rounded-full px-4 py-2 ${!catFilter ? "bg-ink text-white" : "bg-white"}`}>
            All
          </Link>
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/admin/${r.key}?category=${c.id}`}
              className="rounded-full px-4 py-2"
              style={catFilter === c.id ? { background: color(c.color).bg, color: color(c.color).fg } : { background: "white" }}
            >
              {c.name}
            </Link>
          ))}
        </div>
      )}

      {rows.length === 0 ? (
        <p className="rounded-3xl border-2 border-dashed border-ink/15 p-10 text-center text-muted">
          Nothing here yet. Click “Add {r.singular.toLowerCase()}” to create the first one.
        </p>
      ) : (
        <ul className="overflow-hidden rounded-3xl border border-ink/10 bg-white">
          {rows.map((row, i) => {
            const img = r.imageField ? String(row[r.imageField] || (r.imageField === "thumb" ? row.image : "") || "") : "";
            const cat = row.category_id ? catById.get(Number(row.category_id)) : undefined;
            const colorName = typeof row.color === "string" ? row.color : cat?.color;
            return (
              <li key={row.id} className="flex items-center gap-4 border-b border-ink/5 p-3 last:border-0 sm:px-5">
                {img ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={img} alt="" className="size-14 shrink-0 rounded-xl bg-paper object-cover" />
                ) : (
                  <span className="size-14 shrink-0 rounded-xl" style={{ background: color(colorName).bg }} />
                )}
                <div className="min-w-0 flex-1">
                  <Link href={`/admin/${r.key}/${row.id}`} className="block truncate font-bold hover:text-violet">
                    {String(row[r.titleField] ?? "Untitled")}
                  </Link>
                  <p className="flex flex-wrap items-center gap-2 text-sm text-muted">
                    {cat && <span>{cat.name}</span>}
                    {hasPublished && !row.published && <span className="rounded-full bg-sun px-2 text-xs font-bold text-ink">Draft</span>}
                    {row.featured ? <span className="rounded-full bg-violet px-2 text-xs font-bold text-white">Featured</span> : null}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  {!catFilter && (
                    <>
                      <ActionButton action={moveItem.bind(null, r.key, row.id, -1)} title="Move up" className="size-9 rounded-lg hover:bg-paper disabled:opacity-30">
                        <ArrowUp className="size-4" />
                      </ActionButton>
                      <ActionButton action={moveItem.bind(null, r.key, row.id, 1)} title="Move down" className="size-9 rounded-lg hover:bg-paper">
                        <ArrowDown className="size-4" />
                      </ActionButton>
                    </>
                  )}
                  {hasPublished && (
                    <ActionButton
                      action={togglePublished.bind(null, r.key, row.id)}
                      title={row.published ? "Hide from site" : "Publish"}
                      className="size-9 rounded-lg hover:bg-paper"
                    >
                      {row.published ? <Eye className="size-4" /> : <EyeOff className="size-4 text-muted" />}
                    </ActionButton>
                  )}
                  <Link href={`/admin/${r.key}/${row.id}`} className="grid size-9 place-items-center rounded-lg hover:bg-paper" aria-label="Edit">
                    <Pencil className="size-4" />
                  </Link>
                </div>
                <span className="sr-only">Position {i + 1}</span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
