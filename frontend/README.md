# ShiftCode — website v2

The redesigned site (Concept 3, "The System"). Strategy and design docs live in [`../docs/redesign/`](../docs/redesign/).
The current production site (`../frontend`, `../backend`) is untouched and stays live until cut-over.

## Stack
- Next.js 16 (App Router, Cache Components). The root layout sets `ensureStatic = "navigation"`, so **every page must prerender**. The build fails if something adds request-time rendering.
- Tailwind CSS v4. Design tokens are in `src/app/globals.css`, mirroring `docs/redesign/DESIGN_SYSTEM.md`.
- Fonts: Switzer (self-hosted, Fontshare ITF licence — confirm before launch), Instrument Serif, JetBrains Mono.
- Content: typed modules in `src/content/` (only verified facts — see the comments for what's still needed).

## Run
```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

## Project Discovery form
`POST /api/discovery` validates (zod), drops honeypot submissions, rate-limits per IP, and emails the brief.
Without SMTP settings it returns `503` and the form offers email/WhatsApp, so no lead is silently lost.

`.env.local` (never commit):
```
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_USER=...
SMTP_PASS=...            # a NEW app password — the old one was committed to git and must be revoked
DISCOVERY_TO=...
DISCOVERY_FROM=...       # optional
```

## Before launch
- Cloudflare Turnstile on the discovery form; shared rate-limit store (KV/Upstash).
- Replace the low-resolution Skincare by Zahraa capture (423 px wide) and re-shoot team portraits consistently.
- Fill the content marked "INPUT NEEDED" in `src/content/*` and `src/app/academy/page.tsx`.
- 301 redirects from the old anchors and from shiftcode.dev.
