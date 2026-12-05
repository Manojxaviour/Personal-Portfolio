import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";

/** The Cloudflare bindings: DB (D1 database), MEDIA (KV namespace for uploads) and vars. */
export async function getEnv(): Promise<CloudflareEnv> {
  const { env } = await getCloudflareContext({ async: true });
  return env;
}

export async function getDB(): Promise<D1Database> {
  return (await getEnv()).DB;
}
