"use server";

import { redirect } from "next/navigation";
import { getEnv, getDB } from "@/lib/cf";
import { getSettings } from "@/lib/content";
import { endSession, hmac, safeEqual, startSession } from "@/lib/session";

export type LoginState = { step: "send" | "verify"; message?: string; error?: string } | null;

const CODE_MINUTES = 10;
const MAX_ATTEMPTS = 5; // wrong guesses allowed per code
const RESEND_SECONDS = 60;
const MAX_CODES_PER_HOUR = 5;

async function hashCode(code: string) {
  return hmac(`login-code.${code}`);
}

/**
 * Emails a fresh 6-digit code to the site owner. The code always goes to the
 * inbox set up in your EmailJS template, never to an address typed here, so a
 * stranger pressing the button only sends *you* an email.
 */
export async function sendCode(): Promise<LoginState> {
  const env = await getEnv();
  const db = await getDB();
  const now = Date.now();

  const recent = await db
    .prepare("SELECT COUNT(*) AS n, MAX(created_at) AS last FROM login_codes WHERE created_at > ?")
    .bind(now - 60 * 60 * 1000)
    .first<{ n: number; last: number | null }>();
  if (recent?.last && now - recent.last < RESEND_SECONDS * 1000) {
    return { step: "verify", error: "A code was just sent. Check your inbox, or wait a minute to ask for a new one." };
  }
  if ((recent?.n ?? 0) >= MAX_CODES_PER_HOUR) {
    return { step: "send", error: "Too many codes asked for. Try again in an hour." };
  }

  const s = await getSettings();
  const privateKey = String(env.EMAILJS_PRIVATE_KEY ?? "");
  if (!privateKey || !s.emailjs_public_key || !s.emailjs_service_id || !s.emailjs_template_id) {
    console.error("Login: EmailJS is not fully set up (EMAILJS_PRIVATE_KEY secret or EmailJS settings missing).");
    return { step: "send", error: "Email sending isn't set up yet, so no code could be sent." };
  }

  // 6 random digits, 000000–999999.
  const code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1_000_000).padStart(6, "0");

  const res = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      service_id: s.emailjs_service_id,
      template_id: s.emailjs_template_id,
      user_id: s.emailjs_public_key,
      accessToken: privateKey,
      // Same fields the contact form uses, so the existing template works.
      template_params: {
        name: "Portfolio CMS",
        email: s.email || "",
        message: `Your sign-in code is ${code}. It works once and expires in ${CODE_MINUTES} minutes. If you didn't ask for it, ignore this email.`,
      },
    }),
  });
  if (!res.ok) {
    console.error("Login: EmailJS refused the email:", res.status, await res.text().catch(() => ""));
    return { step: "send", error: "The code email couldn't be sent. Try again in a moment." };
  }

  // Only one code is valid at a time.
  await db.batch([
    db.prepare("DELETE FROM login_codes WHERE created_at < ? OR expires_at < ?").bind(now - 60 * 60 * 1000, now),
    db.prepare("UPDATE login_codes SET attempts = ? WHERE expires_at >= ?").bind(MAX_ATTEMPTS, now),
    db
      .prepare("INSERT INTO login_codes (code_hash, expires_at, attempts, created_at) VALUES (?, ?, 0, ?)")
      .bind(await hashCode(code), now + CODE_MINUTES * 60 * 1000, now),
  ]);
  return { step: "verify", message: "Code sent. Check your inbox (and spam folder)." };
}

export async function verifyCode(_prev: LoginState, form: FormData): Promise<LoginState> {
  const code = String(form.get("code") ?? "").replace(/\D/g, "");
  if (code.length !== 6) return { step: "verify", error: "Enter the 6-digit code from the email." };

  const db = await getDB();
  const now = Date.now();
  const row = await db
    .prepare("SELECT id, code_hash, attempts FROM login_codes WHERE expires_at >= ? AND attempts < ? ORDER BY created_at DESC LIMIT 1")
    .bind(now, MAX_ATTEMPTS)
    .first<{ id: number; code_hash: string; attempts: number }>();
  if (!row) return { step: "send", error: "That code has expired. Ask for a new one." };

  if (!safeEqual(row.code_hash, await hashCode(code))) {
    await db.prepare("UPDATE login_codes SET attempts = attempts + 1 WHERE id = ?").bind(row.id).run();
    const left = MAX_ATTEMPTS - row.attempts - 1;
    return left > 0
      ? { step: "verify", error: `That code isn't right. ${left} ${left === 1 ? "try" : "tries"} left.` }
      : { step: "send", error: "Too many wrong tries. Ask for a new code." };
  }

  await db.prepare("DELETE FROM login_codes").run();
  await startSession();
  redirect("/admin");
}

/** Wraps the two steps so one form state drives the page. */
export async function loginAction(prev: LoginState, form: FormData): Promise<LoginState> {
  return form.get("intent") === "send" ? sendCode() : verifyCode(prev, form);
}

export async function signOut() {
  await endSession();
  redirect("/login");
}
