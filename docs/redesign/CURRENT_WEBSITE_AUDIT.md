# Current Website Audit — shiftcode.org

Audit date: 2026-11-30 · Scope: repository at `main` (commit `e3fb7ad`) **plus uncommitted working-tree changes**, and the live site at https://www.shiftcode.org/.

---

## 0. Urgent issues (fix before any redesign work)

These are independent of the redesign and carry real risk today.

| # | Issue | Evidence | Risk | Action |
|---|---|---|---|---|
| U1 | **Secrets committed to git** | `backend/.env` and `frontend/.env` are tracked (`git ls-files`); `backend/.env` has history back to commit `a0dc789`. Keys include `DB_URL`, `EMAIL_USER`, `EMAIL_PASS`. | Anyone with repo access (or if the repo is/was public) has the MongoDB connection string and the Gmail app password. | Rotate the MongoDB user password and revoke the Gmail app password **now**. Then `git rm --cached` both files. Purge them from history if the repo has ever been public. |
| U2 | **Unauthenticated write endpoints** | `POST /api/v1/{projects/createProject, team/createTeamMember, services/createService, news/createNews, job/createJob, company/createCompany}` have no auth middleware. | Anyone can write records into the production database. | Add auth or remove the routes. The redesign should not depend on them (see §6). |
| U3 | **Open mail relay to inbox** | `POST /api/v1/mail` has no rate limit, captcha or validation. | Spam and abuse of the Gmail account, plus inbox flooding. | Add rate limiting, a honeypot or Turnstile, and validation. |
| U4 | **Working tree is broken** | `App.jsx` calls `useEffect` without importing it. `Hero.jsx`, `Services.jsx` and `Team.jsx` call `AOS.refresh()` without importing `AOS` (`AOS.init` was replaced with a bare object literal). | `npm run build` passes the bundler, but the app throws `ReferenceError` at runtime, so the page is blank. | Do not deploy the current working tree. Revert it or fix the imports. |
| U5 | **Root `.gitignore` contains unresolved merge markers** | `<<<<<<< HEAD … >>>>>>> ali-dev` | Ignore rules behave unpredictably. This is likely how `.env` got committed. | Resolve the markers. |
| U6 | **Domain split .org vs .dev** | `robots.txt`, `sitemap.xml` and `StructuredData.jsx` use `shiftcode.dev`. `index.html` canonical and OG use `shiftcode.org`. The live robots.txt confirms `.dev`. | Search engines receive conflicting canonical signals, and the sitemap host doesn't match. | Pick one canonical domain (`.org` is live) and 301 redirect the other. |

---

## 1. Architecture

```
/                      root package.json (stray: lucide-react, react-icons — duplicates frontend deps)
├── frontend/          Vite 7 + React 19 SPA, Tailwind v4 (@tailwindcss/vite), react-router 7 (one route)
│   ├── public/        fonts (self-hosted woff2), favicons, OG image, robots, sitemap, manifest
│   └── src/
│       ├── pages/Home.jsx            the only page
│       ├── components/               ~25 components + _unused_legacy/ (10 duplicates)
│       ├── assets/assets.js + assests.js (typo duplicate)
│       └── services/                 axios wrappers — not called by any rendered component
└── backend/           Express 5 + Mongoose 8 + Nodemailer (Gmail SMTP), port 3001
    └── models: company, job, news, project, request, service, team
```

- **Hosting:** Cloudflare serves the frontend (`server: cloudflare`, `cf-cache-status: HIT`, `s-maxage=300`). The CORS list also mentions `shiftcode-frontend.onrender.com`. The backend host is not documented. It is probably Render.
- **Rendering:** client-side only. The live HTML is an empty `<div id="root">` plus `/assets/index-*.js`. Crawlers that don't run JS see only `<title>` and meta.
- **Data:** all homepage content is hardcoded in JSX. The backend's projects, team and services APIs are **unused** by the rendered site, and the contact section is a `mailto:` link. The `/mail` endpoint is wired only to `Form.jsx`, which is not rendered.

## 2. Pages & sections (as rendered)

Home only: `Navbar → Hero → ProcessSection → Services → CTASection (quote) → ProjectsSection → Team → FAQ → Footer (contact)`, plus `LoadingScreen`, `TechBackground` (floating code glyphs) and `WhatsAppFloat`.

There are no case-study pages, About, Careers, Blog, Academy or legal/privacy pages.

## 3. Existing content inventory (factual — safe to reuse)

**Projects** (`ProjectsSection.jsx`). Each card links out to the live site. There are no case-study write-ups.
| Project | Stated work | Live URL |
|---|---|---|
| Skincare by Zahraa | Website design + development | skincarebyzahraa.onrender.com |
| Tafseer Compare | Platform for comparing Quranic tafseer sources | tafsir-compare.vercel.app |
| Nova AI Chatbot | AI sales assistant (asset filename suggests n8n) | nova-ai-sales-assistant.vercel.app |
| BostonDinio Coach | SEO, local optimization, performance | bostondiniocoach.com |
| Dedham Airport Taxi & Livery | Website + local SEO | dedhamairporttaxi.com |

**Team** (`Team.jsx`): Mohamad Kassem (Co-Founder, Cybersecurity Specialist & Software Developer), Ali Issa (Co-Founder, UI/UX Designer), Roaa El-Mir (Co-Founder, AI & Software Engineer). Unused photos `Elham-profile.png` and `batoul.jpeg` exist. **Their roles need confirming.**

**Services** (`Services.jsx`): Software Development, UI/UX Design, Cybersecurity, AI Solutions, Hosting & Maintenance, Digital Marketing. The FAQ still lists "localization", which appears nowhere else. This is a content inconsistency.

**Contact:** shiftcode.lb@gmail.com, a WhatsApp number in `WhatsAppFloat.jsx`, LinkedIn (`/company/shiftcodelb`), Instagram (`@shiftcode_`), GitHub (`shiftcode-lb`).

**Not present anywhere:** client testimonials, metrics, certifications, founding year, office address, Academy content. These must come from the team. The redesign must not invent them.

## 4. SEO

| Area | Finding | Severity |
|---|---|---|
| Indexability | CSR-only. Body content is invisible without JS, and Google's rendered indexing is delayed and less reliable. | High |
| Information architecture | One URL. No page can rank for "cybersecurity Lebanon", "AI automation" and similar queries. | High |
| Canonical/domain | .org/.dev mismatch (U6). | High |
| Meta | Title, description, OG and Twitter tags are present and well-formed. | OK |
| Structured data | Organization and WebSite JSON-LD are static (good). Service and FAQPage are injected client-side with the `.dev` URL. | Medium |
| Headings | H1 is "Welcome to ShiftCode", which carries no keyword or value. Several sections use `h3` without a parent `h2`. | Medium |
| Images | Project images are CSS `background-image` with `role="img"`. They are not indexable as images and not lazy-loaded. | Medium |
| Sitemap | Lists one URL on the wrong host. | Medium |

## 5. Performance

Local `dist/` build: JS **287 KB**, CSS **75 KB**, images **≈5.3 MB**.

- `dedham.png` **2.06 MB**, `mak.png` 677 KB, `ali.png` 663 KB, `hero.png` 649 KB. **`hero.png` is not displayed by any rendered component** but is bundled because `assets.js` imports it. The same is true of `bg-image*`, `container4*` and `footer*`.
- No WebP/AVIF, no responsive `srcset`, and no explicit `loading="lazy"` on images.
- `LoadingScreen` **forces a 1.6 s + 0.6 s delay** and hides the page with `opacity-0`. This directly hurts LCP and perceived speed for no functional reason.
- AOS runs with `once: false`, so it re-animates on every scroll pass. The Team section needs `AOS.refresh()` workarounds because of layout shift.
- `TechBackground` animates 26 absolutely-positioned glyphs continuously.
- Three icon libraries are installed (FontAwesome, react-icons, lucide), plus Swiper and react-scroll, but most are unused in rendered code.
- Fonts are self-hosted woff2 and preloaded (good). **Only 400/600 weights are loaded, but the UI uses `font-bold`/`font-extrabold`**, so the browser synthesises faux-bold.

## 6. Accessibility

| Finding | WCAG |
|---|---|
| The Team carousel auto-advances every 5 s with no pause/stop control. | 2.2.2 Pause, Stop, Hide (A) |
| FAQ toggle buttons lack `aria-expanded`/`aria-controls`. Services does this correctly. | 4.1.2 (A) |
| There is no skip link. The fixed header covers anchor targets (`pt-[100px]` offset hack). | 2.4.1 (A) |
| `LoadingScreen` hides content with `role="status"`. Screen readers announce rotating fake status lines. | Best practice |
| Muted text `#93a0bd` on `#060a14` passes AA (about 7:1). Green `#2fd66c` on dark passes. Using `text-light` on `bg-primary` in CTASection **fails** (light on mid-green is about 1.6:1). | 1.4.3 (AA) |
| `prefers-reduced-motion` is handled globally (good), but `html { scroll-behavior: smooth }` is not scoped to it. | 2.3.3 (AAA) |
| Section ID typo `dicover-more`. Nav buttons are `<button>`, not links, so they can't be opened in a new tab and have no URL. | Usability |

## 7. Mobile responsiveness

Mobile responsiveness is reasonably handled. Tailwind breakpoints are used throughout, the mobile nav has a body scroll lock, and `.section-x` uses responsive padding. Some issues remain:
- The hero is `min-h-[92vh]` with the marquee, so on short phones the CTAs can fall below the fold.
- The ProcessSection timeline with mobile left rail works, but the copy is long jargon.
- Team swaps layout height between members, which causes CLS.
- The WhatsApp float overlaps the footer content on small screens.

## 8. Brand & content quality

- **Positioning is generic:** "Modern Web Studio", "Welcome to ShiftCode", "high-impact digital products". Nothing says why ShiftCode over any other studio.
- **The real differentiator is hidden.** The three co-founders cover security, design and AI. That combination is rare in a small studio and the site barely uses it.
- **ProcessSection copy is pseudo-technical filler** ("operational vectors", "data flow matrices", fake terminal output). It reads as AI-generated and undermines credibility with technical buyers.
- **CTASection** labels a slogan as a quote ("— The ShiftCode Team"), which reads as a stand-in for a missing testimonial.
- Visual language (navy and neon green, code glyphs, terminal boxes, glow) is the default "dev studio" template look.
- The copyright is hardcoded to 2025.

## 9. Retain / Improve / Remove / Rebuild

| Decision | Items |
|---|---|
| **Retain** | Navy + green brand identity, moved to the approved palette: Deep Navy `#0B1B33`, Signature Green `#22C55E` (replacing `#2fd66c`), Soft Coral `#F37E7E` micro accent (see DESIGN_SYSTEM.md). The ShiftCode wordmark (needs an SVG version). Real project list and live URLs. Founder team and bios as the base. Self-hosted font approach. Organization JSON-LD. WhatsApp as a contact channel (regionally important). Cloudflare hosting. The services accordion's accessible pattern. |
| **Improve** | Meta and OG copy aligned to the new positioning. Project content turned into real case studies. The team section as a static grid (no auto-carousel). FAQ (add aria, fix content). Image pipeline (AVIF/WebP, srcset). |
| **Remove** | LoadingScreen. TechBackground glyph field. AOS. `_unused_legacy/`. `assests.js`. Unused images (`hero.png`, `bg-image*`, `container4*`, `footer*`, `meta-logo`). FontAwesome, react-icons, Swiper and react-scroll (unless needed). Stray root `package.json`. ProcessSection filler copy. Fake-quote CTA. |
| **Rebuild** | Rendering model (static/SSR, multi-page). Information architecture. Design system. Contact flow (structured discovery form with spam protection). Backend surface (lock down or replace with serverless form handling plus a CMS/MDX). |
