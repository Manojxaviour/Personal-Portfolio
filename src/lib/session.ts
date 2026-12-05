import "server-only";
import { cookies } from "next/headers";
import { getEnv } from "./cf";

// After you sign in with an emailed code, the browser keeps a signed cookie.
// The signature uses SESSION_SECRET (a Worker secret), so nobody can forge one.

export const SESSION_COOKIE = "cms_session";
const SESSION_DAYS = 30;
const enc = new TextEncoder();

async function secret(): Promise<string> {
  const s = String((await getEnv()).SESSION_SECRET ?? "");
  // Refuse to work with a missing or weak secret rather than sign with it.
  return s.length >= 32 ? s : "";
}

export async function hmac(data: string): Promise<string> {
  const key = await secret();
  if (!key) throw new Error("SESSION_SECRET is not set.");
  const k = await crypto.subtle.importKey("raw", enc.encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", k, enc.encode(data)));
  return btoa(String.fromCharCode(...sig)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** Compares two strings without leaking how much of them matched. */
export function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function startSession() {
  const exp = Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000;
  const value = `${exp}.${await hmac(`session.${exp}`)}`;
  (await cookies()).set(SESSION_COOKIE, value, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    expires: new Date(exp),
  });
}

export async function endSession() {
  (await cookies()).delete(SESSION_COOKIE);
}

export async function hasValidSession(): Promise<boolean> {
  if (!(await secret())) return false;
  const raw = (await cookies()).get(SESSION_COOKIE)?.value ?? "";
  const [exp, sig] = raw.split(".");
  if (!exp || !sig || !/^\d+$/.test(exp) || Number(exp) < Date.now()) return false;
  return safeEqual(sig, await hmac(`session.${exp}`));
}
