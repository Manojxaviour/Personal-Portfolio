import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// Every page reads fresh content from D1 on each request, so no page cache is needed.
export default defineCloudflareConfig({});
