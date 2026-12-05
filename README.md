# Manoj Xaviour: Portfolio

A colorful portfolio with a built-in CMS. It uses Next.js and runs on Cloudflare Workers, with D1 for content, Workers KV for uploads and an emailed one-time code for the admin login.

```powershell
npm install
npm run db:migrate:local
npm run dev
```

- Site: http://localhost:3000
- CMS: http://localhost:3000/admin

For deploying and locking the CMS, see **[SETUP.md](SETUP.md)**.

## Where things live

- `src/app/(site)`: the public page
- `src/components/site`: the page sections (hero, work gallery, services…)
- `src/app/admin`: the CMS
- `src/lib/resources.ts`: the content types and fields the CMS edits
- `migrations/`: database tables and the content carried over from the old site
- `legacy/`: the old static HTML site
