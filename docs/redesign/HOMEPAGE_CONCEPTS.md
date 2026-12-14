# Homepage Concepts

Three significantly different directions. All three use the same truthful content (five real projects, three founders, six capabilities, Academy) and the same brand idea (*The Shift*). They differ in **posture**: how ShiftCode presents itself and what a visitor does first.

---

## Concept 1 — "The Ledger" (Premium editorial agency)

**Posture:** a considered studio that publishes its thinking. Calm, confident, typographic.
**Feels like:** a well-designed print annual, translated to the web.
**Default theme:** paper (light), with ink sections for work.

### Structure
```
┌─────────────────────────────────────────────────────────────┐
│ ShiftCode            Work  Capabilities  Lab  Studio  Academy │
│                                                               │
│  Software that thinks.                                        │
│  Systems that *hold*.            ← Instrument Serif italic    │
│                                                               │
│  ─────────────────────────────────────────────────────────── │
│  A security-native studio for AI, software and design.        │
│  [City INPUT] · est. [INPUT]      [Start a project →]         │
├─────────────────────────────────────────────────────────────┤
│  INDEX OF WORK                                                │
│  01  Dedham Airport Taxi     Web · Local SEO         ——   →   │
│  02  Nova                    AI · Automation         ——   →   │
│  03  Tafseer Compare         Platform · Research     ——   →   │
│  04  Skincare by Zahraa      Brand site              ——   →   │
│  05  BostonDinio Coach       SEO · Performance       ——   →   │
│      (hovering a row floats a product frame beside the cursor)│
├─────────────────────────────────────────────────────────────┤
│  "We build it, we secure it, we explain it."  — essay intro   │
│  Six capabilities as a long-form numbered list, 2 cols        │
├─────────────────────────────────────────────────────────────┤
│  The studio: three founders, full-bleed portraits, bios       │
│  Academy: off-white spread, coral markers — "Learn the shift."│
│  Insights: latest 3 essays (only once they exist)             │
│  Start a project — oversized type link                        │
└─────────────────────────────────────────────────────────────┘
```

**Signature interaction:** the *index of work*. A typographic list where hovering reveals a floating product frame, and clicking expands into the case study with a shared-element transition.
**Motion:** minimal. Line reveals, image fades and the hover frame.
**Strengths:** timeless and fast. Makes five projects look curated rather than few. Very strong for case-study storytelling.
**Risks:** under-sells the AI and engineering depth. Could read like a design agency. Interactivity proof is lower.
**Build effort:** Low–Medium.

---

## Concept 2 — "The Console" (AI-first interactive engineering studio)

**Posture:** the website *is* the demo. The visitor interacts with ShiftCode's capability before reading about it.
**Feels like:** a precision instrument: dark, quiet and responsive.
**Default theme:** ink (dark).

### Structure
```
┌─────────────────────────────────────────────────────────────┐
│ ShiftCode                                  [Start a project] │
│                                                               │
│      What do you want to shift?                               │
│      ┌───────────────────────────────────────────────────┐   │
│      │ e.g. "We answer 200 WhatsApp enquiries by hand"  ⏎│   │
│      └───────────────────────────────────────────────────┘   │
│      [ automate support ] [ secure our app ] [ new product ]  │
│                                                               │
│  ─ response panel (streams in) ──────────────────────────────│
│  - Manual replies to every WhatsApp enquiry                   │
│  + Classifier routes enquiries; AI drafts replies; human      │
│  +   approves; CRM updated automatically                      │
│  Related: Nova (case study) · Automation · Lab: Flow simulator│
│  [Turn this into a project brief →]                           │
├─────────────────────────────────────────────────────────────┤
│  THE LAB — 3 live instruments in a row-less, full-width rail  │
│  Security check · Prompt-injection playground · Flow simulator│
├─────────────────────────────────────────────────────────────┤
│  Capability map (interactive node graph)                      │
│  Work (compact) · Founders · Academy · Footer                 │
└─────────────────────────────────────────────────────────────┘
```

**Signature interaction:** the *Shift prompt*. The visitor's own problem is answered as a diff (current state → proposed system) and linked to real work and capabilities. Answers are **grounded only in ShiftCode's own content** (retrieval over the site's MDX) and labelled as a starting point, not a quote.
**Motion:** streaming text, node-graph highlights, instrument micro-interactions.
**Strengths:** highly distinctive. Proves AI competence instantly, generates qualified leads with context, and is memorable and shareable.
**Risks:** the experience depends on an LLM (cost, latency, uptime, hallucination). It is a gimmick if the answers are shallow. Visitors who just want to see work must scroll past a tool. It is harder to make fully accessible. The site's first impression relies on a demo working perfectly.
**Build effort:** High.

---

## Concept 3 — "The System" (Hybrid product-focused technology company) ★ Recommended

**Posture:** ShiftCode presents its work the way great product companies present products. It is precise, visual and modular, with interactive proof placed where it earns attention.
**Feels like:** a product launch page for a studio. Real screens and real systems, explained clearly.
**Default theme:** navy (`#0B1B33`), with off-white sections for editorial passages and an off-white Academy panel with coral micro-markers.

### Structure
```
┌─────────────────────────────────────────────────────────────┐
│ ShiftCode     Work  Capabilities  Lab  Studio  Academy  [Start]│
│                                                               │
│  - Manual work. Exposed systems. Confusing products.          │
│  + Intelligent systems,                                       │
│  + designed well and built to hold.      ← THE DIFF (H1)      │
│                                                               │
│  Security-native AI, software and design studio.              │
│  [Start a project]   [See the work ↓]                         │
│                                                               │
│  ┌──────────── live product frame ─────────────────────────┐ │
│  │  cycles real screens: Dedham → Nova → Tafseer (muted)   │ │
│  └─────────────────────────────────────────────────────────┘ │
├─────────────────────────────────────────────────────────────┤
│  SELECTED WORK                                                │
│  Feature 1 (pinned scroll-scrub: screens advance with scroll) │
│  Feature 2 · Feature 3   then  → Index of all work            │
├─────────────────────────────────────────────────────────────┤
│  CAPABILITIES — "one system, six disciplines"                 │
│  Interactive capability map ↔ list. Select AI → related work  │
│  and Lab items light up.                                      │
├─────────────────────────────────────────────────────────────┤
│  SECURITY, BUILT IN  (paper section)                          │
│  Short manifesto + live Security Headers Check                │
├─────────────────────────────────────────────────────────────┤
│  INTELLIGENCE LAB — 2 instruments: Flow simulator, Brief AI   │
├─────────────────────────────────────────────────────────────┤
│  SOLUTIONS — "What are you trying to fix?" problem selector   │
├─────────────────────────────────────────────────────────────┤
│  STUDIO — the three founders, how we work (4 real steps)      │
├──────────── theme wipe → navy to off-white ─────────────────┤
│  ACADEMY — "Learn the shift." Programs teaser → /academy      │
├─────────────────────────────────────────────────────────────┤
│  START A PROJECT — inline step 1 of Discovery + WhatsApp      │
│  Footer                                                       │
└─────────────────────────────────────────────────────────────┘
```

**Signature interaction:** *The Diff* hero, plus a hero product frame showing real client screens (with permission). It is followed by scroll-scrubbed case-study features.
**Motion:** purposeful and scoped. One pinned scene per page, a once-only reveal, the theme wipe into Academy, and interactive demos in their own frames.
**Strengths:**
- Real work comes first, so five projects get product-grade presentation that makes them look deliberate.
- Interactive proof (security check, flow simulator, Brief AI) is placed in context, so it supports the story instead of gating it.
- The site still works perfectly if a demo is down.
- Scales naturally as work, Lab entries and Academy programmes grow.
- Takes the editorial typography of Concept 1 for case studies and the instrument quality of Concept 2 for the Lab.

**Risks:** it needs good screen captures and permission from each client. It is the most design-system-dependent concept, so it must be executed with restraint or it drifts into "generic SaaS".
**Build effort:** Medium–High.

---

## Comparison

| Criterion | 1 · Ledger | 2 · Console | 3 · System ★ |
|---|---|---|---|
| Distinctiveness vs. references | Medium | **Very high** | High |
| Proves AI and engineering depth | Low | **Very high** | High |
| Makes limited portfolio look strong | **High** | Low | **High** |
| Lead quality / conversion | Medium | High (if the AI works) | **High** |
| SEO & performance | **Very high** | Medium | High |
| Accessibility risk | Low | High | Low–Medium |
| Operating cost / fragility | **Very low** | High | Low |
| Build effort | Low–Med | High | Med–High |
| Fits a small team long-term | **Yes** | Hard | Yes |

## Recommendation

**Build Concept 3 ("The System") as the site.**
- Use Concept 1's editorial typography and index-of-work list inside **case studies** and **Insights**.
- Put Concept 2's "What do you want to shift?" prompt inside **Project Discovery** as the Brief Assistant, where it creates leads, rather than in the hero, where it would create risk.

This gives ShiftCode a distinctive first impression, honest proof, and a site that stays fast and reliable while the portfolio and Lab grow.
