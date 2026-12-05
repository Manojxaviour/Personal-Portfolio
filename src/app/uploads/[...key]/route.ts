import { getEnv } from "@/lib/cf";

// Serves images uploaded from the CMS (stored in the R2 bucket).
export async function GET(_req: Request, ctx: { params: Promise<{ key: string[] }> }) {
  const key = (await ctx.params).key.join("/");
  if (!/^[\w-]+\.(webp|jpg|png|gif)$/.test(key)) return new Response("Not found", { status: 404 });

  const env = await getEnv();
  const obj = await env.MEDIA.get(key);
  if (!obj) return new Response("Not found", { status: 404 });

  const headers = new Headers();
  obj.writeHttpMetadata(headers);
  headers.set("etag", obj.httpEtag);
  headers.set("cache-control", "public, max-age=31536000, immutable");
  headers.set("x-content-type-options", "nosniff");
  return new Response(obj.body, { headers });
}
