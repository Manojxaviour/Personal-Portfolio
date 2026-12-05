import "server-only";
import { headers } from "next/headers";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { getEnv } from "./cf";
import { hasValidSession } from "./session";

// Two ways to be signed in to the CMS:
// 1. The built-in login (/login): a 6-digit code is emailed to you, and a signed
//    cookie keeps you signed in. See src/lib/session.ts and src/app/login.
// 2. Cloudflare Access (optional, if you set it up later): Cloudflare adds a
//    signed token (a JWT) to every request, which we verify here.

const jwksCache = new Map<string, ReturnType<typeof createRemoteJWKSet>>();

export type Admin = { email: string };

export async function getAdmin(): Promise<Admin | null> {
  // `next dev` on your own computer: no Cloudflare Access in front, so allow.
  if (process.env.NODE_ENV === "development") return { email: "local-dev" };

  if (await hasValidSession()) return { email: "owner" };

  const env = await getEnv();
  const team = String(env.ACCESS_TEAM_DOMAIN ?? "").replace(/^https?:\/\//, "").replace(/\/$/, "");
  const aud = String(env.ACCESS_AUD ?? "");
  if (!team || !aud) return null; // Access not set up: only the login above works.

  const token = (await headers()).get("cf-access-jwt-assertion");
  if (!token) return null;

  let jwks = jwksCache.get(team);
  if (!jwks) {
    jwks = createRemoteJWKSet(new URL(`https://${team}/cdn-cgi/access/certs`));
    jwksCache.set(team, jwks);
  }
  try {
    const { payload } = await jwtVerify(token, jwks, { issuer: `https://${team}`, audience: aud });
    return { email: String(payload.email ?? "") };
  } catch {
    return null;
  }
}

export class UnauthorizedError extends Error {
  constructor() {
    super("Not signed in to the CMS.");
  }
}

/** Call at the top of every admin page and server action. */
export async function requireAdmin(): Promise<Admin> {
  const admin = await getAdmin();
  if (!admin) throw new UnauthorizedError();
  return admin;
}
