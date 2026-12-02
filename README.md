# Nikah Invitation

One Vercel site can serve many invitations. Guest details (names, dates, venues, maps, music) live in **Supabase**. Arabic verses / duas stay in the HTML.

Share a link with a key:

```
https://faizan-wedd.vercel.app/?key=faizan-ayesha
```

A wrong or missing key shows an **Invitation not found** page. The WhatsApp / social thumbnail is generated per key at `/api/og?key=…`.

## Supabase setup

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor**, paste and run [`supabase/schema.sql`](supabase/schema.sql). That creates the `invitations` table, enables public read RLS, and seeds `faizan-ayesha`.
3. In **Project Settings → API**, copy the Project URL and the `anon` `public` key.

## Vercel env

In the Vercel project → **Settings → Environment Variables**:

| Name | Value |
| --- | --- |
| `SUPABASE_URL` | `https://YOUR_PROJECT.supabase.co` |
| `SUPABASE_ANON_KEY` | anon / publishable key |
| `SUPABASE_SERVICE_ROLE_KEY` | service_role / secret key (server only) |
| `ADMIN_PASSWORD` | password for the Add invitation form |

Redeploy after saving. Locally you can copy `.env.example` to `.env` for `vercel dev`.

## Add invitation (no SQL)

Open **`/admin.html`** on your live site (example: `https://thesheenmoments.vercel.app/admin.html`).

1. Enter the admin password  
2. Fill groom / bride / parents and the two dates  
3. Tap **Save invitation**  
4. Copy the guest link it shows (`/?key=...`)

Venues default to the usual masjid and lawns; change them on the form only if needed.

Install dependencies once: `npm install`.

## Deploying on Vercel

1. Push this repo to GitHub.
2. Import the project in Vercel (**Framework Preset: Other**).
3. Add the two env vars above, then deploy.

`vercel.json` rewrites `/` to `/api/render`, which loads the invite by `?key=` and injects `window.INVITE_CONFIG` plus Open Graph tags.

## Changing invitation details

Prefer **`/admin.html`** for non-technical edits. You can still edit rows in the Supabase Table Editor if needed.

`config.js` is only a **local fallback** when you open `invite.html` without the API.

### Events JSON

`events` is a JSON array (Nikah first, Reception second). Each item can include `venue`, `address`, `lat`, `lng`, `placeId`, dates, times, and optional dress fields — same shape as the old `config.js`.

## Personal links for each guest

Combine key and guest name:

```
https://faizan-wedd.vercel.app/?key=faizan-ayesha&to=Khan%20Family
```

## Share thumbnail

After deploy, test with the [Facebook Sharing Debugger](https://developers.facebook.com/tools/debug/): paste `https://faizan-wedd.vercel.app/?key=faizan-ayesha` and click **Scrape Again**.

## Music

- `music_soft_song` (boolean) — built-in soft piano in the browser.
- `music_file` — e.g. `song.mp3` in the project root.
- `music_youtube` — optional “Our Song” link.

## Project structure

```
invite.html             page markup + duas (HTML template for /api/render)
config.js               local/dev fallback only
api/
  render.js             HTML + OG tags from Supabase by ?key=
  invite.js             JSON for one invite
  og.jsx                dynamic 1200×630 share image
lib/
  supabase.js           Supabase client
  mapInvite.js          DB row → INVITE_CONFIG
supabase/schema.sql     table + seed
assets/                 css, js, images
```

There is no root `index.html` on purpose: Vercel would serve it instead of `/api/render`. Open `invite.html` locally for a quick preview with `config.js`.

## Updating after a CSS/JS change

Bump the `?v=` query on asset links in `invite.html` so browsers fetch the new files.
