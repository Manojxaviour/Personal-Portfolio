"use server";

import { getDB } from "@/lib/cf";

export type ContactState = { ok: boolean; message: string } | null;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Saves a contact-form message to the database (you read them in /admin/messages). */
export async function sendMessage(_prev: ContactState, form: FormData): Promise<ContactState> {
  // Hidden "website" field: real people leave it empty, spam bots fill it in.
  if (String(form.get("website") ?? "")) return { ok: true, message: "Thanks! Your message is on its way." };

  const name = String(form.get("name") ?? "").trim().slice(0, 120);
  const email = String(form.get("email") ?? "").trim().slice(0, 200);
  const message = String(form.get("message") ?? "").trim().slice(0, 5000);

  if (!name || !email || !message) return { ok: false, message: "Please fill in your name, email and message." };
  if (!EMAIL.test(email)) return { ok: false, message: "That email address doesn’t look right." };

  const db = await getDB();
  await db.prepare("INSERT INTO messages (name, email, message) VALUES (?, ?, ?)").bind(name, email, message).run();
  return { ok: true, message: "Thanks! Your message is on its way — I’ll get back to you soon." };
}
