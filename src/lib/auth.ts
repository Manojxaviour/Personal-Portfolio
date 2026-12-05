import "server-only";
import { headers } from "next/headers";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { getEnv } from "./cf";

// Cloudflare Access sits in front of /admin and asks for a one-time code sent to
// your email. When you pass, Cloudflare adds a signed token (a JWT) to every
// request. We check that token here, so even a request that somehow skipped
// Access is refused.

const jwksCache = new Map<string, ReturnType<typeof createRemoteJWKSet>>();

export type Admin = { email: string };

export async function getAdmin(): Promise<Admin | null> {
  // `next dev` on your own computer: no Cloudflare Access in front, so allow.
  if (process.env.NODE_ENV === "development") return { email: "local-dev" };

  const env = await getEnv();
  const team = String(env.ACCESS_TEAM_DOMAIN ?? "").replace(/^https?:\/\//, "").replace(/\/$/, "");
  const aud = String(env.ACCESS_AUD ?? "");
  if (!team || !aud) return null; // Not configured yet: refuse everyone.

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
