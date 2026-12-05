<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Project notes

- Deploy target is Cloudflare Workers via `@opennextjs/cloudflare`. **Next.js is pinned to 16.4.6**: 16.5.0 builds but every request 500s under OpenNext 1.20.19 (`Dynamic require of functions-config-manifest.json`). Verify with `npm run preview` before upgrading.
- `cacheComponents` is intentionally off; pages use `dynamic = "force-dynamic"` and read D1 on every request.
- Admin auth = emailed one-time code + HMAC-signed session cookie (`src/app/login`, `src/lib/session.ts`; secrets `SESSION_SECRET`, `EMAILJS_PRIVATE_KEY`), with an optional Cloudflare Access JWT check, both in `src/lib/auth.ts`. Every admin page and server action must call `getAdmin()`/`requireAdmin()`.
- CMS forms/actions are generated from `src/lib/resources.ts`.
