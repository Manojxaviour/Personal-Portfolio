# Portfolio: setup, CMS and deploy guide

Your portfolio is a **Next.js** app that runs on **Cloudflare Workers**.

| Piece | What it does |
| --- | --- |
| **D1** (Cloudflare's database) | Stores all text and content: hero, skills, services, works, clients, testimonials, settings, contact messages. |
| **R2** (Cloudflare's file storage) | Stores images you upload from the CMS. |
| **Cloudflare Access** | Guards `/admin`. Only your email can get in, using a one-time code. |
| `public/media/` | The images from your old site, already resized to WebP. |
| `legacy/` | Your old HTML site, kept for reference. |

---

## 1. Run it on your computer

You need Node.js 20+ (you have 24).

```powershell
npm install
npm run db:migrate:local
npm run dev
```

- Site: http://localhost:3000
- CMS: http://localhost:3000/admin (on your computer there is no login)

`db:migrate:local` creates a local copy of the database with all your old content. You only need to run it once, and again whenever a new file appears in `migrations/`.

> Local and live are separate. Edits you make in the local CMS stay on your computer. Edits on the live site's CMS go live.

---

## 2. Deploy to Cloudflare (first time)

Run these from the project folder.

**a. Log in to Cloudflare.** A browser window opens; approve it.

```powershell
npx wrangler login
```

**b. Create the database.** Copy the `database_id` it prints.

```powershell
npx wrangler d1 create portfolio-db
```

Open `wrangler.jsonc` and replace `REPLACE_WITH_YOUR_D1_DATABASE_ID` with that id.

**c. Create the image bucket.**

```powershell
npx wrangler r2 bucket create portfolio-media
```

If Cloudflare says R2 isn't enabled yet, open **R2 Object Storage** in the dashboard once and accept the free plan, then run the command again.

**d. Put your content into the live database.**

```powershell
npm run db:migrate:remote
```

**e. Build and deploy.**

```powershell
npm run deploy
```

It prints your live address, something like `https://manoj-portfolio.<your-subdomain>.workers.dev`. 🎉

---

## 3. Lock the CMS with Cloudflare Access

Until this is done, the live `/admin` shows **No access** to everyone (including you). That's intentional.

1. In the Cloudflare dashboard, open **Zero Trust**. The first time, it asks you to pick a **team name** (for example `manoj`) and the **Free** plan. Your team domain will be `manoj.cloudflareaccess.com`.
2. Go to **Access → Applications → Add an application → Self-hosted**.
3. **Application name:** `Portfolio CMS`.
4. **Public hostname / destination:**
   - Domain: `manoj-portfolio.<your-subdomain>.workers.dev` (your live address, without `https://`)
   - Path: `admin`
   - If it lets you add a second destination, add the same hostname with path `admin/*` too.
5. **Policy:** Action **Allow**, include **Emails** → `your Gmail address`. Save.
6. Open the application again → **Edit** → copy the **Application Audience (AUD) Tag**.
7. In `wrangler.jsonc`, fill in:
   ```jsonc
   "ACCESS_TEAM_DOMAIN": "manoj.cloudflareaccess.com",
   "ACCESS_AUD": "the long AUD tag you copied"
   ```
8. Deploy again:

   ```powershell
   npm run deploy
   ```

Now open `https://…workers.dev/admin`. Cloudflare asks for your email, sends you a code, and lets you in.

**Don't** use the one-click "Protect this Worker behind Access" toggle on the Worker's page. That locks the *whole* site, not just `/admin`.

Two layers keep the CMS safe: Cloudflare blocks anyone who isn't you, and the app itself checks Cloudflare's signed login token on every CMS page and every save. If the token is missing or fake, it refuses.

---

## 4. Using the CMS

| Section | What you edit |
| --- | --- |
| **Site settings** | Name, roles, intro text, hero photo, scrolling banner words, contact text, email, social links, page title and description, EmailJS keys, Meta Pixel ID |
| **Works** | Gallery pieces: upload an image, title, category, description, link. Untick **Published** to hide one. **Featured** puts it first. |
| **Categories** | The filter buttons (Graphic Design, Photography, Logos…) and their colors |
| **Skills / Services / Clients / Testimonials** | The cards in each section. Pick a color and icon for each. |
| **Messages** | Everything people send through the contact form |

Tips:
- Uploaded photos are shrunk and converted to WebP in your browser before upload, so big camera photos are fine.
- Use the ↑ ↓ arrows to reorder items. New works appear at the top.
- A section with nothing in it simply disappears from the site. Testimonials shows up as soon as you publish one.
- 10 images from your old folder that weren't on the old site (sunsets, certificate, LinkedIn banner…) are already in **Works** as **Drafts**. Publish the ones you like.
- Contact messages are always saved under **Messages**. If the EmailJS keys are filled in (they are, copied from your old site), you also get an email, just as before.

---

## 5. Updating the site later

After changing code:

```powershell
npm run deploy
```

If a change adds a new file in `migrations/`:

```powershell
npm run db:migrate:remote
```

## Notes for future changes

- **Next.js is pinned to 16.4.6.** Next 16.5.0 doesn't work yet with the Cloudflare adapter (`@opennextjs/cloudflare` 1.20.19). The build passes, but every page fails with a 500 error. Upgrade only when the adapter supports it, and run `npm run preview` before deploying.
- `npm run preview` builds the real Cloudflare version and runs it locally at http://localhost:8787.
- `scripts/optimize-images.mjs` is how the old images were converted. You don't need it again.
- To add a new field to a content type, add a column in a new `migrations/000X_*.sql` file and one line in `src/lib/resources.ts`. The CMS form updates itself.
