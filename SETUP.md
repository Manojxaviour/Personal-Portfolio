# Portfolio: setup, CMS and deploy guide

Your portfolio is a **Next.js** app that runs on **Cloudflare Workers**.

| Piece | What it does |
| --- | --- |
| **D1** (Cloudflare's database) | Stores all text and content: hero, skills, services, works, clients, testimonials, settings, contact messages. |
| **Workers KV** (Cloudflare's key-value storage, free with no card) | Stores images you upload from the CMS. |
| **Built-in login** (`/login`) | Guards `/admin`. A one-time code is emailed to you through EmailJS. |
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

Open `wrangler.jsonc` and put that id in `database_id`. (Already done for your account.)

**c. Create the image storage.**

```powershell
npx wrangler kv namespace create MEDIA
```

Put the id it prints in `kv_namespaces` in `wrangler.jsonc`. (Already done for your account.)

**d. Put your content into the live database.**

```powershell
npm run db:migrate:remote
```

**e. Build and deploy.**

```powershell
npm run deploy
```

It prints your live address, something like `https://me.<your-subdomain>.workers.dev` (the Worker is named `me` in `wrangler.jsonc`). 🎉

---

## 3. Signing in to the CMS

Open `https://…workers.dev/admin` (or `/login`) and press **Email me a code**. A 6-digit code arrives in your inbox through EmailJS. Type it in and you stay signed in for 30 days on that browser. **Sign out** is at the bottom of the CMS menu.

How it stays safe:

- The code always goes to the inbox set in your EmailJS template, never to an address someone types, so strangers can't get one.
- A code works once, expires after 10 minutes and allows 5 wrong guesses. At most one code per minute and 5 per hour can be sent.
- Your sign-in is a cookie signed with `SESSION_SECRET`, a secret stored only in Cloudflare. Every CMS page and every save checks it.

### One-time setup: let the site send the code email

The server sends the email through EmailJS's API, which needs your EmailJS **private key**:

1. Sign in at [emailjs.com](https://dashboard.emailjs.com) → **Account** → **Security**.
2. Turn on **Allow EmailJS API for non-browser applications** and save.
3. On the same page, copy your **Private Key**.
4. In this folder, run the command below and paste the key when it asks (the key is stored in Cloudflare, not in your code):

   ```powershell
   npx wrangler secret put EMAILJS_PRIVATE_KEY
   ```

The change applies right away; no redeploy needed.

### Secrets the site uses

| Secret | What it is | How to change it |
| --- | --- | --- |
| `SESSION_SECRET` | Signs your sign-in cookie. Already set. | Run `npx wrangler secret put SESSION_SECRET` with a new long random value. This signs everyone out. |
| `EMAILJS_PRIVATE_KEY` | Lets the server send the code email. | See above. |

For local testing with `npm run preview`, put both in a `.dev.vars` file (it's git-ignored). `npm run dev` skips the login entirely.

### Optional: Cloudflare Access instead

If you later set up Cloudflare Zero Trust (it may ask for a card even on the Free plan), you can also put Access in front of `/admin`: add a **Self-hosted** application for your workers.dev hostname with path `admin`, allow your email, then put the team domain and **AUD tag** into `ACCESS_TEAM_DOMAIN` and `ACCESS_AUD` in `wrangler.jsonc` and deploy. The site accepts either sign-in.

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
