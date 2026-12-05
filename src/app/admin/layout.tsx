import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, Gauge, Inbox, Settings2 } from "lucide-react";
import { getAdmin } from "@/lib/auth";
import { getDB } from "@/lib/cf";
import { RESOURCES } from "@/lib/resources";

export const metadata: Metadata = { title: "CMS", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await getAdmin();
  if (!admin) {
    return (
      <main className="grid min-h-screen place-items-center bg-paper p-6">
        <div className="max-w-md rounded-3xl bg-white p-8 text-center shadow">
          <h1 className="font-wide mb-3 text-2xl font-black uppercase">No access</h1>
          <p className="text-muted">
            The CMS is protected by Cloudflare Access. Open <strong>/admin</strong> on your live site and sign in with the email code Cloudflare sends you.
          </p>
        </div>
      </main>
    );
  }

  const db = await getDB();
  const unread = (await db.prepare("SELECT COUNT(*) AS n FROM messages WHERE is_read = 0").first<{ n: number }>())?.n ?? 0;

  const link = "flex items-center gap-3 rounded-xl px-3 py-2.5 font-semibold text-ink/75 transition hover:bg-paper hover:text-ink";
  return (
    <div className="min-h-screen bg-paper lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="border-b border-ink/10 bg-white p-4 lg:sticky lg:top-0 lg:h-screen lg:border-b-0 lg:border-r">
        <Link href="/admin" className="mb-6 flex items-center gap-3 px-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/media/site/logo-1.webp" alt="" className="size-10" />
          <span>
            <span className="font-wide block font-black uppercase leading-none">Studio</span>
            <span className="text-xs text-muted">Portfolio CMS</span>
          </span>
        </Link>
        <nav className="flex gap-1 overflow-x-auto lg:flex-col" aria-label="CMS">
          <Link href="/admin" className={link}>
            <Gauge className="size-4" /> Dashboard
          </Link>
          <Link href="/admin/messages" className={link}>
            <Inbox className="size-4" /> Messages
            {unread > 0 && <span className="ml-auto rounded-full bg-tomato px-2 text-xs text-white">{unread}</span>}
          </Link>
          <Link href="/admin/settings" className={link}>
            <Settings2 className="size-4" /> Site settings
          </Link>
          <p className="hidden px-3 pb-1 pt-5 text-xs font-bold uppercase tracking-wider text-muted lg:block">Content</p>
          {RESOURCES.map((r) => (
            <Link key={r.key} href={`/admin/${r.key}`} className={link}>
              {r.label}
            </Link>
          ))}
          <a href="/" target="_blank" className={`${link} lg:mt-6`}>
            <ExternalLink className="size-4" /> View site
          </a>
        </nav>
        <p className="mt-6 hidden truncate px-3 text-xs text-muted lg:block">Signed in as {admin.email}</p>
      </aside>
      <main className="min-w-0 p-4 sm:p-8 lg:p-10">{children}</main>
    </div>
  );
}
