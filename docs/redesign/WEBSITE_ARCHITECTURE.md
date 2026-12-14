# Website Architecture

## 1. Sitemap

```
shiftcode.org
│
├── /                              Home (Technologies)
├── /work                          Selected work index
│   └── /work/[slug]               Case study (5 at launch: zahraa, tafseer-compare, nova, bostondinio, dedham)
├── /capabilities                  Overview
│   ├── /capabilities/ai-systems           AI & intelligent systems
│   ├── /capabilities/software-engineering Custom software engineering
│   ├── /capabilities/security             Cybersecurity
│   ├── /capabilities/design               UI/UX & digital product design
│   ├── /capabilities/automation           Business automation
│   └── /capabilities/growth               Digital growth (SEO, performance, analytics)
├── /solutions                     Business solutions by problem (replaces "industries" until there's depth per vertical)
│   └── /solutions/[slug]
├── /lab                           ShiftCode Intelligence Lab
│   └── /lab/[slug]                Individual experiment / tool
├── /studio                        Company story, team, how we work
├── /careers
│   └── /careers/[slug]
├── /insights
│   └── /insights/[slug]
├── /start                         Project Discovery (guided brief)
├── /academy                       Academy home   ── themed sub-experience ──
│   ├── /academy/programs
│   │   └── /academy/programs/[slug]
│   ├── /academy/instructors
│   ├── /academy/faq
│   └── /academy/apply             Application / waitlist
├── /privacy  /terms  /security.txt (well-known)  /responsible-disclosure
└── /ar/…                          Phase 2+ Arabic (RTL), mirrored routes
```

**Top navigation (Technologies):** Work · Capabilities · Lab · Studio · Academy ↗ · [Start a project]
**Top navigation (Academy):** Programs · Instructors · FAQ · ShiftCode ↗ · [Apply]
**Footer (both):** full sitemap, contact (email, WhatsApp, LinkedIn, Instagram, GitHub), careers, insights, legal, language switch.

### Why "Solutions" instead of "Industries"
ShiftCode's current work spans beauty/wellness, religious-studies research, sales automation, coaching and transport. That is five verticals with one project each. An "Industries" page would imply sector depth that doesn't exist yet. **Solutions organised by problem** are honest and map to buyer intent:

| Solution (draft) | Linked capability | Linked real work |
|---|---|---|
| Turn enquiries into booked customers | Automation, AI | Nova AI |
| Get found by local customers | Growth | BostonDinio, Dedham |
| Launch a credible brand website fast | Design, Engineering | Skincare by Zahraa, Dedham |
| Make complex knowledge navigable | Engineering, Design | Tafseer Compare |
| Find your security gaps before attackers do | Security | Lab: security check (no client work cited until available) |

An "Industries" page can be added once there are two or more case studies per sector.

---

## 2. Homepage section plan (recommended concept — see HOMEPAGE_CONCEPTS.md)

| # | Section | Purpose | Content source | Interaction |
|---|---|---|---|---|
| 1 | **Signature hero** | State the shift; prove craft in five seconds | New copy | "Diff" headline that rewrites itself (see §4) |
| 2 | **Selected work** | Proof first | 3–5 real projects | Large product frames; scroll-scrubbed screens; hover preview |
| 3 | **Capabilities** | What we do, as one connected system | 6 capabilities | Interactive "system map": hover a capability to light up related work and Lab items |
| 4 | **Security, built in** | Differentiator | Security practice | Live security-headers check (Lab tool) |
| 5 | **Intelligence Lab teaser** | Show curiosity and depth | Lab entries | 2–3 live mini-demos |
| 6 | **Solutions** | Translate capabilities into business outcomes | Solutions table above | Problem selector → solution summary |
| 7 | **Studio & team** | Trust: who you'll work with | Founders | Static grid; real portraits; links |
| 8 | **Academy bridge** | Second audience; credibility | Academy | Theme-shift transition into a light panel |
| 9 | **Insights** (hide until ≥3 posts) | Expertise | Articles | — |
| 10 | **Project Discovery CTA** | Convert | — | Inline start of the guided brief |

Careers appears in the footer and the Studio page. It gets no homepage section until roles are open.

---

## 3. Key page templates

### Case study `/work/[slug]`
1. **Title + outcome headline.** The outcome must be factual (e.g., "A booking-ready website and local search presence for an airport taxi service").
2. **Meta rail:** client · sector · capabilities · year · team (named) · live link.
3. **The before:** client situation in their words (approved).
4. **The shift:** approach, with real artefacts (wireframes, architecture diagram, automation flow, threat model summary).
5. **Built:** product walkthrough (scroll-scrubbed screens or short muted video loops).
6. **Security & quality notes:** what was hardened and how it was tested.
7. **Outcome:** qualitative by default; metrics **only** with client-approved data.
8. **Next shift** → next case study + Discovery CTA.

### Capability `/capabilities/[slug]`
Problem framing → what we do (deliverables) → how we work (steps with real artefacts) → related work → related Lab item → FAQ (real questions) → Discovery CTA prefilled with this capability.

### Lab entry `/lab/[slug]`
What it is → try it (live component) → how it works (architecture and limits, written honestly) → security considerations → "use this in your business" CTA.

### Project Discovery `/start`
A multi-step guided brief: Goal → Capability(s) → Current state → Timeline → Budget band (optional ranges) → Contact. An optional AI-assist step turns a free-text description into a structured brief that the user can edit before sending. WhatsApp fast lane is always visible. On submit, the user sees what happens next and a realistic reply window (team to confirm).

---

## 4. Interactive demonstrations (proof of capability)

Every demo must be **real** (it actually works), **safe** (sandboxed, rate-limited, no storage of personal data without consent) and **honest** (labelled as an experiment, with limits stated).

| Demo | Proves | How it works | Risk controls |
|---|---|---|---|
| **1. Security headers & TLS check** | Security | Visitor enters a domain. A serverless function performs **passive** checks only: public HTTP response headers, TLS config and `security.txt` presence. Result: a plain-language report with a "get a full assessment" CTA. | Passive GETs only, no scanning or probing. Rate limit per IP. Domain allow-format validation. Terms note: "only check sites you own or manage." |
| **2. Discovery Brief Assistant** | AI + UX | The visitor describes a project in their own words. An LLM (Claude) returns a structured, editable brief (goals, scope, open questions, suggested capabilities). It doubles as the contact form. | Strict output schema. No retention without submit. Token and cost cap. Fallback to the manual form. Prompt-injection hardening, since security is the brand. |
| **3. Prompt-injection playground** | AI security | A sandboxed assistant guards a harmless "secret". Visitors try to extract it. Each level adds a defence, with an explanation of each. | No tools, no real data. Fixed secret. Per-session rate limits. Educational framing. |
| **4. Automation flow simulator** | Automation | Pick a trigger (WhatsApp message, form, email) and watch an animated workflow route it (classify → CRM → reply → notify) with simulated data. Mirrors the Nova pattern. | Fully client-side, simulated data clearly labelled. |
| **5. Design token playground** | Design engineering | Tweak 3–4 tokens (accent, radius, density, type scale) and watch a mini component set re-theme live. | Client-side only. |
| **6. Performance snapshot** (optional) | Growth | Wraps Google PageSpeed Insights API for a URL; shows Core Web Vitals plainly. | API key server-side, rate limited. |

**Launch set:** 1, 2 and 4. Add 3 and 5 in the Lab after launch.

### Signature hero interaction — "The Diff"
The H1 is rendered like a code diff that rewrites itself:

```
- Manual follow-ups. Exposed systems. Confusing interfaces.
+ Intelligent systems, designed well and built to hold.
```

Removed words strike through in Soft Coral (`#F37E7E`) and collapse. Added words type in with a Signature Green (`#22C55E`) gutter mark (`+`), on Deep Navy (`#0B1B33`). The cursor position on desktop (or a tap on mobile) cycles through real "shifts" drawn from the capabilities. It is pure DOM and CSS, with no WebGL needed. It is accessible (the final sentence is the real H1 text in the DOM, and the animation is decorative). Under `prefers-reduced-motion` it shows the final state only.

---

## 5. Conversion strategy

1. **One primary action everywhere:** *Start a project* → `/start`. Secondary: WhatsApp (regional preference, low friction).
2. **Context-aware CTAs:** CTAs on capability, solution and case-study pages prefill the Discovery form (e.g., `?capability=security&ref=dedham`).
3. **Proof before ask:** each page places real work or a working demo above the CTA.
4. **Demo-to-lead bridges:** the security check result offers a full assessment, and the Brief Assistant output *is* the lead.
5. **Low-commitment option:** "Book a 20-minute call" via Cal.com (self-hostable) once the team commits to availability.
6. **Measurement:** privacy-friendly analytics (Plausible or Umami) with events for: discovery step completion, demo use, WhatsApp click, Academy apply. No invented baselines. Set targets after 30 days of data.
7. **Lead routing:** Discovery submissions go to email + a simple CRM/sheet, auto-acknowledge the sender, and include the source page and demo used.

---

## 6. Technical architecture (recommended)

| Layer | Recommendation | Why |
|---|---|---|
| Framework | **Next.js (App Router), static-first** with server routes for forms and demos | Fixes the CSR SEO problem. Per-page metadata. Keeps the team's React skills. Edge or serverless functions suit the demos. *Alternative:* Astro + React islands, which is lighter but makes demos and API routes slightly more work. |
| Styling | Tailwind v4 with the new token set (CSS variables) | Already in use. Tokens are defined in DESIGN_SYSTEM.md. |
| Content | **MDX in repo** (case studies, capabilities, Lab, insights, Academy) at launch; consider a headless CMS (Sanity/Payload) when non-developers publish weekly | Versioned and reviewable, with zero infrastructure. Retires the unauthenticated Mongo write API. |
| Motion | CSS + Motion (framer-motion) for UI. GSAP ScrollTrigger only for case-study scroll scenes. Lenis smooth scroll **off by default** (accessibility). | Purposeful and scoped. Lazy-loaded per page. |
| 3D/WebGL | None at launch. Reconsider for one Lab piece only. | Performance and focus. |
| Forms | Server action/route → validation (zod) → Cloudflare Turnstile → email (Resend or existing SMTP) + store | Replaces the open Gmail relay. |
| AI demos | Claude API via server route; strict schemas; rate limiting (Upstash / Cloudflare KV) | Cost and abuse control. |
| Hosting | Cloudflare Pages/Workers (already in use) or Vercel | Continuity. |
| i18n | Route-based (`/ar`), logical CSS properties from day one | RTL readiness without retrofit. |
| Observability | Plausible/Umami + Sentry (errors) | Lightweight. |
| Backend (existing Express/Mongo) | Freeze, secure (U1–U3) and retire once forms move server-side. Keep the Jobs model idea for Careers via MDX. | Reduces attack surface. |
