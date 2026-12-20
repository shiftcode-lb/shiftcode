# ShiftCode — website

The ShiftCode website (Concept 3, "The System"). Strategy and design docs live in [`../docs/redesign/`](../docs/redesign/).
The API is the Express app in [`../backend`](../backend).

## Stack
- Next.js 16 (App Router), exported as a **fully static site** (`output: "export"` in `next.config.ts`). The build fails if a page needs request-time rendering.
- Tailwind CSS v4. Design tokens are in `src/app/globals.css`, mirroring `docs/redesign/DESIGN_SYSTEM.md`.
- Fonts: Switzer (self-hosted, Fontshare ITF licence: confirm before launch), Instrument Serif, JetBrains Mono.
- Content: typed modules in `src/content/` (only verified facts; see the comments for what's still needed).

## Run
```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static site in dist/
npm start          # serve dist/ locally
```

## Deploy (Render static site, behind Cloudflare)
| Setting           | Value                              |
| ----------------- | ---------------------------------- |
| Root directory    | `frontend`                         |
| Build command     | `npm install && npm run build`     |
| Publish directory | `dist`                             |
| Node              | 22 (`.node-version`; needs ≥ 20.9) |

`npm run build` = `next build` + `scripts/postbuild-static.mjs`, which writes `page/index.html` copies
(so clean URLs work on any static host) and flat copies of nested prefetch segment files (works around a
Next 16.4 naming mismatch that otherwise makes some prefetches 404).

### Environment
- `VITE_API_URL`: the existing backend, e.g. `https://shiftcode.onrender.com/api/v1` (kept from the previous
  Vite site; `NEXT_PUBLIC_API_URL` overrides it). It is built into the JavaScript at build time, so change it, then rebuild.

### Rollback
The previous Vite site is at git tag `pre-nextjs-frontend`. Revert the migration commit, or deploy that tag.

## Project Discovery form
`src/components/discovery-form.tsx` validates on the client (`src/lib/discovery-options.ts`), drops honeypot
submissions, and posts `{ name, email, message }` to the backend's `POST {VITE_API_URL}/mail` (the same endpoint
the old contact form used). The backend's CORS list must include the site's origin (it allows
`https://www.shiftcode.org` and `https://shiftcode.org`). If the request fails, the form offers email and WhatsApp
instead, so no lead is silently lost.

## Images
next/image runs without an image server. `npm run optimize-images` turns the originals in `assets-src/{work,team}`
into WebP sizes in `public/`, and `src/lib/image-loader.ts` picks the right size for each screen.

## Before launch
- Rotate the credentials in the git-tracked `backend/.env` / `frontend/.env` history (MongoDB, Gmail app password).
- Spam protection on the backend `/mail` endpoint (rate limit and/or Cloudflare Turnstile).
- Replace the low-resolution Skincare by Zahraa capture (423 px wide) and re-shoot team portraits consistently.
- Fill the content marked "INPUT NEEDED" in `src/content/*` and `src/app/academy/page.tsx`.
