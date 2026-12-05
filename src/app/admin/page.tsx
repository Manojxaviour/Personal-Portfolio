import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { getAdmin } from "@/lib/auth";
import { getDB } from "@/lib/cf";
import { CYCLE, color } from "@/lib/colors";
import { RESOURCES } from "@/lib/resources";
import { PageHeader } from "@/components/admin/page-header";

export default async function Dashboard() {
  if (!(await getAdmin())) notFound();
  const db = await getDB();
  const counts = await db.batch([
    ...RESOURCES.map((r) => db.prepare(`SELECT COUNT(*) AS n FROM ${r.table}`)),
    db.prepare("SELECT COUNT(*) AS n FROM messages WHERE is_read = 0"),
    db.prepare("SELECT COUNT(*) AS n FROM works WHERE published = 0"),
  ]);
  const name = (await db.prepare("SELECT value FROM settings WHERE key = 'name'").first<{ value: string }>())?.value ?? "";
  const n = (i: number) => (counts[i].results[0] as { n: number }).n;
  const unread = n(RESOURCES.length);
  const drafts = n(RESOURCES.length + 1);

  return (
    <>
      <PageHeader title={`Hello${name ? `, ${name.split(" ")[0]}` : ""} 👋`} description="Everything on your portfolio is editable from here. Changes go live as soon as you save." />

      <div className="mb-8 grid gap-4 md:grid-cols-2">
        <Link href="/admin/messages" className="group rounded-3xl bg-tomato p-6 text-white transition hover:-translate-y-1">
          <p className="font-wide text-5xl font-black">{unread}</p>
          <p className="mt-1 flex items-center gap-1 font-semibold">
            unread message{unread === 1 ? "" : "s"} <ArrowUpRight className="size-4" />
          </p>
        </Link>
        <Link href="/admin/works/new" className="group rounded-3xl bg-ink p-6 text-white transition hover:-translate-y-1">
          <p className="font-wide text-2xl font-black uppercase">+ Add new work</p>
          <p className="mt-2 text-white/70">
            Upload a poster, photo or logo.{drafts > 0 && ` You also have ${drafts} draft work${drafts === 1 ? "" : "s"} waiting to be published.`}
          </p>
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {RESOURCES.map((r, i) => {
          const c = color(CYCLE[i % CYCLE.length]);
          return (
            <Link
              key={r.key}
              href={`/admin/${r.key}`}
              className="rounded-3xl p-6 transition hover:-translate-y-1"
              style={{ background: c.bg, color: c.fg }}
            >
              <p className="font-wide text-4xl font-black">{n(i)}</p>
              <p className="font-wide mt-1 text-lg font-black uppercase">{r.label}</p>
              <p className="mt-1 text-sm opacity-80">{r.description}</p>
            </Link>
          );
        })}
        <Link href="/admin/settings" className="rounded-3xl border-2 border-dashed border-ink/20 p-6 transition hover:-translate-y-1 hover:border-ink">
          <p className="font-wide text-lg font-black uppercase">Site settings</p>
          <p className="mt-1 text-sm text-muted">Hero text and photo, contact details, social links, SEO, email and pixel.</p>
        </Link>
      </div>
    </>
  );
}
