"use client";

import { useActionState, useEffect, useRef } from "react";
import { ArrowUpRight, Check } from "lucide-react";
import { sendMessage, type ContactState } from "@/app/(site)/actions";

type EmailJs = { send: (s: string, t: string, p: Record<string, string>, o: { publicKey: string }) => Promise<unknown> };

/** Also emails you through EmailJS (as the old site did), when keys are set in the CMS. */
async function notifyByEmail(keys: { publicKey: string; serviceId: string; templateId: string }, data: Record<string, string>) {
  if (!keys.publicKey || !keys.serviceId || !keys.templateId) return;
  const w = window as unknown as { emailjs?: EmailJs };
  if (!w.emailjs) {
    await new Promise<void>((resolve, reject) => {
      const s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js";
      s.onload = () => resolve();
      s.onerror = () => reject();
      document.head.appendChild(s);
    });
  }
  await w.emailjs?.send(keys.serviceId, keys.templateId, data, { publicKey: keys.publicKey });
}

export function ContactForm({ emailjs }: { emailjs: { publicKey: string; serviceId: string; templateId: string } }) {
  const formRef = useRef<HTMLFormElement>(null);
  const lastSent = useRef<Record<string, string> | null>(null);

  const [state, action, pending] = useActionState<ContactState, FormData>(async (prev, fd) => {
    lastSent.current = { name: String(fd.get("name")), email: String(fd.get("email")), message: String(fd.get("message")) };
    return sendMessage(prev, fd);
  }, null);

  useEffect(() => {
    if (state?.ok && lastSent.current) {
      notifyByEmail(emailjs, lastSent.current).catch(() => {});
      lastSent.current = null;
      formRef.current?.reset();
    }
  }, [state, emailjs]);

  const field =
    "w-full rounded-2xl border-2 border-ink/15 bg-white px-5 py-4 text-lg outline-none transition placeholder:text-ink/40 focus:border-ink";

  return (
    <form ref={formRef} action={action} className="flex flex-col gap-3">
      <label className="sr-only" htmlFor="c-name">Your name</label>
      <input id="c-name" name="name" required maxLength={120} placeholder="Your name" autoComplete="name" className={field} />
      <label className="sr-only" htmlFor="c-email">Your email</label>
      <input id="c-email" name="email" type="email" required maxLength={200} placeholder="Your email" autoComplete="email" className={field} />
      <label className="sr-only" htmlFor="c-msg">Your message</label>
      <textarea id="c-msg" name="message" required maxLength={5000} rows={4} placeholder="Tell me about your project" className={field} />
      {/* Spam trap, hidden from people */}
      <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <button
        type="submit"
        disabled={pending}
        className="mt-1 inline-flex items-center justify-center gap-2 rounded-2xl bg-ink px-6 py-4 text-lg font-bold text-white transition hover:bg-violet disabled:opacity-60"
      >
        {pending ? "Sending…" : "Send message"} <ArrowUpRight className="size-5" />
      </button>
      <p role="status" className={`min-h-6 font-semibold ${state?.ok ? "text-ink" : "text-tomato"}`}>
        {state?.ok && <Check className="mr-1 inline size-5 rounded-full bg-mint p-0.5" />}
        {state?.message}
      </p>
    </form>
  );
}
