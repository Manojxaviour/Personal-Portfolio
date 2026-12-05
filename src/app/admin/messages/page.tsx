import { notFound } from "next/navigation";
import { Mail, MailOpen, Reply, Trash2 } from "lucide-react";
import { getAdmin } from "@/lib/auth";
import { getDB } from "@/lib/cf";
import type { Message } from "@/lib/content";
import { PageHeader } from "@/components/admin/page-header";
import { ActionButton } from "@/components/admin/buttons";
import { deleteMessage, markMessage } from "../actions";

export default async function MessagesPage() {
  if (!(await getAdmin())) notFound();
  const db = await getDB();
  const { results } = await db.prepare("SELECT * FROM messages ORDER BY created_at DESC, id DESC").all<Message>();

  return (
    <div className="max-w-4xl">
      <PageHeader title="Messages" description="Everything sent through the contact form on your site." />
      {results.length === 0 ? (
        <p className="rounded-3xl border-2 border-dashed border-ink/15 p-10 text-center text-muted">No messages yet.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {results.map((m) => (
            <li key={m.id} className={`rounded-3xl border p-6 ${m.is_read ? "border-ink/10 bg-white/60" : "border-violet/40 bg-white shadow-sm"}`}>
              <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-bold">
                    {!m.is_read && <span className="mr-2 inline-block size-2.5 rounded-full bg-violet align-middle" />}
                    {m.name}
                  </p>
                  <a href={`mailto:${m.email}`} className="text-sm text-violet underline">
                    {m.email}
                  </a>
                </div>
                <time className="text-sm text-muted">{new Date(m.created_at + "Z").toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</time>
              </div>
              <p className="whitespace-pre-wrap leading-relaxed">{m.message}</p>
              <div className="mt-4 flex flex-wrap gap-2 text-sm font-semibold">
                <a
                  href={`mailto:${m.email}?subject=${encodeURIComponent("Re: your message")}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-white hover:bg-violet"
                >
                  <Reply className="size-4" /> Reply
                </a>
                <ActionButton action={markMessage.bind(null, m.id, !m.is_read)} className="rounded-full border border-ink/15 px-4 py-2 hover:bg-paper">
                  {m.is_read ? <Mail className="size-4" /> : <MailOpen className="size-4" />}
                  {m.is_read ? "Mark unread" : "Mark read"}
                </ActionButton>
                <ActionButton
                  action={deleteMessage.bind(null, m.id)}
                  confirm="Delete this message? This can’t be undone."
                  className="rounded-full px-4 py-2 text-tomato hover:bg-tomato/10"
                >
                  <Trash2 className="size-4" /> Delete
                </ActionButton>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
