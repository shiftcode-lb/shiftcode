# Design System — "Diff"

The system is named after the brand idea: **change made visible**. It must work for two experiences (Technologies is dark-first, Academy is light-first) from one set of tokens.

Principles:
1. **Type does the heavy lifting.** Imagery comes from real work only.
2. **Colour is a signal, not decoration.** Green means *added / live / go*. If everything is green, nothing is.
3. **Whitespace is structure.** Use generous, consistent rhythm instead of boxes and cards.
4. **Motion explains change.** Animate only to show something shifting state.
5. **Accessible by default:** WCAG 2.2 AA minimum, reduced-motion parity and keyboard-complete.

Things this system deliberately avoids: gradient meshes, glassmorphism, neon glow, floating code glyphs, robot/brain imagery, three-card rows repeated down the page, fake terminals.

---

## 1. Colour

### Brand colours (exact — approved)
| Role | Token | Hex | Use |
|---|---|---|---|
| **Primary** | `--navy` | **`#0B1B33`** | Deep Navy. Technologies background ("ink" theme), primary text on light surfaces, text on green and coral. |
| **Secondary / signature** | `--green` | **`#22C55E`** | Signature Green. Primary action, "added / live" in the diff motif, active states, focus ring on navy. |
| **Micro accent** | `--coral` | **`#F37E7E`** | Soft Coral. "Removed" in the diff motif, small markers (eyebrow dots, programme tags, progress ticks), and error indicators. **Micro only:** never a large fill or background. |
| Neutral | `--white` | `#FFFFFF` | Primary text on navy; card/input surface on off-white. |
| Neutral | `--offwhite` | `#F5F7FA` | Soft off-white ("paper" theme background: editorial sections, case-study body, Academy). A cool off-white chosen to sit with the navy. |

### Derived support tones (tints/shades of the brand colours — not new brand colours)
These exist only for contrast, hairlines and surfaces. Each one is derived from a brand colour.

| Token | Hex | Derived from | Use |
|---|---|---|---|
| `--navy-800` | `#132744` | navy, lighter | Raised surface on navy |
| `--navy-700` | `#1C3152` | navy, lighter | Hover surface on navy |
| `--navy-600` | `#243A5E` | navy, lighter | Hairlines / rules on navy |
| `--navy-300` | `#9AA8BF` | navy, tint | Secondary text on navy (≈ 7.2:1) |
| `--navy-500` | `#556275` | navy, desaturated | Secondary text on off-white (≈ 5.7:1) |
| `--offwhite-200` | `#E3E8EF` | off-white, darker | Hairlines / rules on off-white |
| `--green-text` | `#15803D` | green, shade | **Green text or icons on white/off-white.** `#22C55E` is only 2.3:1 there, which fails AA. |
| `--coral-text` | `#B93F3F` | coral, shade | Coral-meaning text or icons on light (e.g., an error message). `#F37E7E` is only 2.6:1 on white. |

### Usage rules
1. **Proportion (guide):** navy or off-white ≈ 85–90% · white ≈ 5–10% · green ≤ 5% · coral ≤ 1%. If green is everywhere it stops meaning "go". If coral is more than a detail it stops being micro.
2. **Buttons:** primary = green fill with **navy** text (7.6:1). White text on green fails (2.3:1), so never use it.
3. **On navy:** green and coral are both safe for text and icons (7.6:1 and 6.7:1).
4. **On light:** use `--green-text` / `--coral-text` for any text or meaningful icon. Use the exact `#22C55E` / `#F37E7E` there only as fills carrying navy text, or as decoration next to a text label. Coral is never the only signal of an error on light surfaces (WCAG 1.4.1 / 1.4.11).
5. **No gradients between brand colours.** Use flat colour only.

**Focus ring:** 2px `--green` + 2px offset on navy; 2px `--navy` + 2px offset on off-white/white.

**Contrast (computed, WCAG 2.x):**

| Pair | Ratio | Text AA? |
|---|---|---|
| white on navy | 17.4:1 | ✅ |
| off-white on navy | ≈ 16:1 | ✅ |
| green on navy | 7.6:1 | ✅ |
| navy on green (button) | 7.6:1 | ✅ |
| coral on navy | 6.7:1 | ✅ |
| navy on coral | 6.7:1 | ✅ |
| navy-300 on navy | ≈ 7.2:1 | ✅ |
| navy on off-white | ≈ 16:1 | ✅ |
| navy-500 on off-white | ≈ 5.7:1 | ✅ |
| green-text on white | ≈ 5.0:1 | ✅ |
| coral-text on white | ≈ 5.5:1 | ✅ |
| **green on white** | **2.3:1** | ❌ (fill/decoration only) |
| **coral on white** | **2.6:1** | ❌ (fill/decoration only) |
| **white on green** | **2.3:1** | ❌ |

### Themes
```
[data-theme="ink"]      bg navy     · fg white · secondary navy-300 · accent green · micro coral    (Technologies default)
[data-theme="paper"]    bg offwhite · fg navy  · secondary navy-500 · accent green-text / green fills · micro coral-text   (editorial, case-study body)
[data-theme="academy"]  bg offwhite · fg navy  · accent green (CTA fill, navy text) · coral micro-markers more visible (programme tags, progress)
```
**How the Academy reads as different with no extra colour:** a light-first surface, the serif accent used more, warmer copy, and coral micro-markers as its recognisable detail. The CTA stays green, so both experiences share one action colour.

---

## 2. Typography

The current Space Grotesk + Plus Jakarta pairing is very common on template "dev studio" sites. The proposal replaces it with:

| Role | Typeface | Licence | Why |
|---|---|---|---|
| **Display & UI** | **Switzer** (Indian Type Foundry / Fontshare) | Free for commercial use (Fontshare ITF FFL — confirm before launch) | Neutral-sharp grotesk with tight display cuts. Distinctive without being quirky. Variable weight. |
| **Editorial accent** | **Instrument Serif** (Google Fonts, OFL) | OFL | For single words or phrases inside headlines, pull-quotes and the Academy. Adds a human counterpoint to engineering precision. |
| **Mono / system** | **JetBrains Mono** (retained, OFL) | OFL | Labels, metadata, diff gutters, code. Already self-hosted. |
| **Arabic (phase 2)** | **IBM Plex Sans Arabic** (OFL) | OFL | Pairs well with grotesks, with a full weight range. |

*Premium upgrade path (if budget allows):* PP Neue Montreal + PP Editorial New (Pangram Pangram).

**Load only what's used:** Switzer variable (one file), Instrument Serif Regular + Italic, JetBrains Mono 400/500. Self-host as woff2, preload display only, `font-display: swap`, and use size-adjusted fallbacks to avoid CLS. **Do not synthesise bold**, because the current site does.

### Scale (fluid, 1.25 → 1.333)
| Token | Size (clamp) | Line height | Tracking | Use |
|---|---|---|---|---|
| `display-xl` | `clamp(3.5rem, 9vw, 9rem)` | 0.92 | -0.04em | Hero only |
| `display-l` | `clamp(2.75rem, 6vw, 6rem)` | 0.95 | -0.035em | Section openers |
| `h1` | `clamp(2.25rem, 4vw, 4rem)` | 1.0 | -0.03em | Page titles |
| `h2` | `clamp(1.75rem, 3vw, 2.75rem)` | 1.08 | -0.02em | — |
| `h3` | `1.5rem` | 1.2 | -0.01em | — |
| `body-l` | `1.25rem` | 1.5 | 0 | Lead paragraphs |
| `body` | `1.0625rem` | 1.6 | 0 | — |
| `small` | `0.875rem` | 1.5 | 0 | — |
| `label` | `0.75rem` mono, uppercase | 1.3 | +0.08em | Metadata, eyebrows |

Measure: body ≤ 68ch. Headlines are set in sentence case. Serif accents are used at most once per headline.

---

## 3. Layout & spacing

- **Grid:** 12 columns, 24px gutters (16px mobile), max content width 1440px, page margins `clamp(20px, 5vw, 96px)`.
- **Editorial offsets:** headlines often start at column 1, body at columns 5–11. Asymmetry is intentional.
- **Spacing scale (px):** 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 · 128 · 192.
- **Section rhythm:** 128–192px between major sections on desktop, 80–96px on mobile.
- **Rules over boxes:** use 1px hairlines (`navy-600` / `offwhite-200`) to separate content and avoid card containers where possible.
- **Radius:** 0 for structural elements. 6px for inputs and buttons. 12px for media frames. This avoids the "everything is a rounded card" look.

## 4. Imagery

- **Real work only:** product screens in neutral frames (no fake device mockups with reflections). Use full-page captures for scroll-scrubbed views.
- **People:** consistent portrait treatment. Same background tone, natural light, shoulders-up. The current team photos need re-shooting or consistent retouching.
- **Diagrams:** architecture, automation flows and threat models are drawn in the system's own line language (1.5px strokes, mono labels). These replace stock illustration.
- **No** stock photos, AI-generated people, robots or glowing brains.
- **Format:** AVIF + WebP fallback, responsive `srcset`, explicit width and height, lazy below the fold.

## 5. Iconography

One set: **Lucide** (already installed) at 1.5px stroke, sized 16/20/24. Remove FontAwesome and react-icons.

## 6. Motion

| Token | Value | Use |
|---|---|---|
| `--ease-out` | `cubic-bezier(0.22, 1, 0.36, 1)` | Entrances, reveals |
| `--ease-in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` | State changes, theme shifts |
| `--dur-1` | 120ms | Hover, press |
| `--dur-2` | 240ms | Small reveals, toggles |
| `--dur-3` | 480ms | Section transitions |
| `--dur-4` | 900ms | Signature moments only (hero diff, theme shift) |

**Rules**
1. Animate `transform` and `opacity` only (plus `clip-path` for wipes).
2. Reveals run **once**. No re-animating on scroll back.
3. Never delay content readability for animation. Text is readable at frame 0 or within 240ms.
4. **Signature motions** (the only "big" ones):
   - *The Diff*: text strike → collapse → type-in.
   - *Theme shift*: a section wipes from ink to paper (Technologies → Academy) along the grid.
   - *Scroll-scrub*: case study screens advance with scroll, with pinning limited to one per page.
5. `prefers-reduced-motion: reduce` shows the final state with no pinning, no scrubbing and no smooth scroll.

## 7. Components (inventory)

| Component | Notes |
|---|---|
| `SiteHeader` | Transparent over hero, solid on scroll. Five links + CTA. Mobile full-screen sheet with focus trap. |
| `Button` | Variants: `primary` (green fill + navy text, both experiences), `secondary` (outline), `text` (arrow link). Sizes M/L. Always `<a>` when navigating. |
| `DiffHeadline` | Signature hero component. Final text is the real DOM text. |
| `Eyebrow` | Mono label, optional version marker (`v1 → v2`). |
| `WorkFeature` | Large product frame + meta rail; hover shows a muted loop. |
| `WorkIndexRow` | Editorial list row: number · name · capabilities · year · arrow. |
| `MetaRail` | Key–value pairs in mono labels. Used in case studies and Lab. |
| `CapabilityMap` | Interactive node graph of 6 capabilities ↔ work ↔ Lab. Keyboard navigable, list fallback. |
| `DemoFrame` | Consistent wrapper for Lab demos: title, status (`experiment`), limits, "how it works" disclosure. |
| `ProcessStep` | Numbered step with real artefact image. |
| `PersonCard` | Portrait, name, role, two links. No carousel. |
| `Accordion` | ARIA-compliant (`aria-expanded`, `aria-controls`). |
| `DiscoveryStepper` | Multi-step form with progress, save-in-session, validation and error summary. |
| `Field` set | Input, textarea, select, chip-select, range bands. Visible labels always. |
| `Callout` | Security note / experiment note / info. |
| `Footer` | Sitemap, contact, language, legal. |
| `ThemeSection` | Wraps content with `data-theme` and handles the wipe transition. |

## 8. Accessibility checklist (definition of done)

- AA contrast on every text/background pair (automated with axe + manual check of the signal colours).
- Every interactive demo has a keyboard path and a non-animated, text-only result.
- Skip link. Landmark regions. One H1 per page. Logical heading order.
- No auto-advancing content. Anything that moves for more than 5s can be paused.
- Forms: labels, inline and summary errors, `autocomplete` attributes, and no CAPTCHA puzzles (Turnstile runs invisibly).
- Respect `prefers-reduced-motion`, `prefers-color-scheme` (Academy only), and 200% zoom.
- RTL-ready: logical properties (`margin-inline-start`, etc.).
