# Implementation Roadmap

Assumes the recommended **Concept 3 ("The System")**, Next.js static-first, MDX content and the "Diff" design system. Durations are effort estimates for a small team (1 designer + 1–2 developers, part-time on client work). They are not commitments. Adjust after Phase 0.

---

## Phase 0 — Stabilise & secure (now, ~1–2 days) — *independent of redesign*
| Task | Owner |
|---|---|
| Rotate MongoDB credentials and Gmail app password; untrack `.env` files; resolve `.gitignore` merge markers; purge history if the repo was ever public | Dev (security lead) |
| Fix or revert the broken working tree (`useEffect`/`AOS` imports) before any deploy | Dev |
| Lock or remove unauthenticated `POST /create*` routes; rate-limit `/mail` | Dev |
| Decide canonical domain (.org); 301 the other; fix robots, sitemap and JSON-LD URLs | Dev |
| Remove the 2.2s LoadingScreen delay (quick LCP win on the current site) | Dev |

**Exit:** no secrets in the repo, the live site is unchanged visually, and domain signals are consistent.

## Phase 1 — Content & permissions (1–2 weeks, runs parallel to Phase 2)
This phase is often the critical path. The site cannot be better than its content.
- **Client permissions:** confirm each of the 5 clients agrees to a full case study (and to the use of their screens and name). Collect any data they're willing to share. **No metrics without approval.**
- **Case-study interviews:** a 30-minute call per project, covering the before state, decisions, what was built and outcomes in their words. Request a testimonial if they're willing.
- **Artefacts:** gather wireframes, Figma files, architecture or flow diagrams, and full-page screen captures.
- **Company facts:** founding year, location, legal name, certifications, team roster (confirm Elham and Batoul), portraits.
- **Academy:** programmes, format (online or in-person), duration, instructors, pricing model, intake dates, prerequisites, and what graduates can do (honest).
- **Careers:** hiring status; how-we-work values.
- **Copy:** final positioning line (choose from BRAND_STRATEGY §2), capability pages and solution pages.

**Exit:** content doc per page; claims register fully resolved.

## Phase 2 — Design (2–3 weeks)
1. Visual exploration: 2–3 hero and type studies within Concept 3 → pick one.
2. Design system in Figma: tokens, type, grid, core components (DESIGN_SYSTEM.md).
3. Key screens (desktop + mobile): Home, Case study, Capability, Lab entry, Discovery, Academy home, Programme.
4. Motion prototypes: Diff hero, scroll-scrub feature, theme wipe.
5. Usability check with 3–5 target users (a founder, an ops lead, a student) on Home → Case study → Discovery.

**Exit:** approved designs + prototype; tokens exported.

## Phase 3 — Foundation build (2 weeks)
- New Next.js app (new directory or branch; the current site stays live until cut-over).
- Tokens → Tailwind v4 theme. Font loading. Base layout. Header and footer. Theme switching (`tech`/`paper`/`academy`).
- MDX content collections + typed schemas (work, capabilities, solutions, lab, insights, academy, careers).
- Image pipeline (AVIF/WebP, srcset). SEO (per-page metadata, JSON-LD: Organization, WebSite, Service, BreadcrumbList, Course for Academy, JobPosting for Careers). Sitemap and robots.
- Accessibility and performance CI: axe and Lighthouse CI budgets (LCP < 2.5s, CLS < 0.1, INP < 200ms on mid-tier mobile).

## Phase 4 — Pages (3–4 weeks)
Order chosen by conversion value:
1. Home (without demos, using static fallbacks in their slots)
2. Case studies ×5 + Work index
3. Project Discovery (manual stepper, Turnstile, email + store, auto-ack)
4. Capabilities ×6, Solutions
5. Studio, Careers, legal (privacy, terms, responsible disclosure, `security.txt`)
6. Academy home, programmes, apply/waitlist

## Phase 5 — Interactive demos (2–3 weeks, can overlap Phase 4)
1. **Automation flow simulator** (client-side, lowest risk) → Home + Lab
2. **Security headers check** (serverless, passive, rate-limited) → Security section + Lab
3. **Discovery Brief Assistant** (Claude API, schema-bound, capped) → `/start`
4. *Post-launch:* prompt-injection playground, design token playground

Each demo needs a threat model, rate limits, a cost cap, a fallback state and an accessibility review before release. Security is the brand, so the demos will be probed.

## Phase 6 — Launch (1 week)
- Content QA, cross-browser and device testing, screen-reader pass (NVDA + VoiceOver).
- 301 map from old anchors (`/#projects` → `/work`, etc.) and from `.dev`.
- Analytics events (Plausible/Umami), Search Console + Bing Webmaster, sitemap submit.
- Cut-over on Cloudflare; monitor errors (Sentry) and form deliverability for 72h.
- Retire the Express/Mongo backend after forms are verified.

## Phase 7 — After launch (ongoing)
- Arabic (`/ar`, RTL), prioritised if regional leads justify it.
- Insights cadence: publish only what the team can sustain (e.g., 1 post a month). Hide the section until 3 posts exist.
- New Lab entries quarterly; new case studies as projects complete.
- Review analytics at 30/60/90 days; then set conversion targets from real baselines.

---

## Indicative timeline

```
Week   1   2   3   4   5   6   7   8   9  10  11  12
P0     █
P1     ███████
P2         ███████████
P3                     ███████
P4                             ███████████████
P5                                 ███████████
P6                                             ████
```
About 10–12 weeks to launch for a part-time small team. Content readiness (Phase 1) is the most likely source of slippage.

## Decisions needed from you to proceed

1. **Concept:** approve Concept 3 (or choose 1 or 2).
2. **Headline:** pick a positioning line (BRAND_STRATEGY §2).
3. **Framework:** Next.js (recommended) vs. Astro.
4. **Academy:** confirm it exists today or is launching, and who owns its content.
5. **Phase 0:** approve the security fixes, which should happen before anything else.
6. **Typeface licence:** Switzer (free) vs. a premium pairing.
