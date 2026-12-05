import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

const nextConfig: NextConfig = {
  // Images are already resized to WebP (by scripts/optimize-images.mjs, or in the
  // browser when uploading from the CMS), so Next's paid image optimizer is off.
  images: { unoptimized: true },
  experimental: {
    // Allow CMS uploads up to ~12 MB through server actions.
    serverActions: { bodySizeLimit: "12mb" },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

// Lets `next dev` use local copies of the D1 database and R2 bucket.
initOpenNextCloudflareForDev();
