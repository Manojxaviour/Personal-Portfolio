import { getEnv } from "@/lib/cf";

// Serves images uploaded from the CMS (stored in Workers KV).
export async function GET(_req: Request, ctx: { params: Promise<{ key: string[] }> }) {
  const key = (await ctx.params).key.join("/");
  if (!/^[\w-]+\.(webp|jpg|png|gif)$/.test(key)) return new Response("Not found", { status: 404 });

  const env = await getEnv();
  const { value, metadata } = await env.MEDIA.getWithMetadata<{ contentType?: string }>(key, "stream");
  if (!value) return new Response("Not found", { status: 404 });

  return new Response(value, {
    headers: {
      "content-type": metadata?.contentType ?? "application/octet-stream",
      // Every upload gets a new random name, so browsers can keep it forever.
      "cache-control": "public, max-age=31536000, immutable",
      "x-content-type-options": "nosniff",
    },
  });
}
