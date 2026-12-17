# OMEGA / SIGNAL - the house style

This is the visual contract for everything I ship. It was built on the landing page
(`web/src/styles.css` + `web/src/styles-v3.css`) and it is the default for any new interface
unless the project's own `AGENTS.md` says otherwise.

Read this before writing a component. If a design decision is not covered here, it is a bug in
this file - add the rule, do not invent a new language per project.

## 1. The idea

**The interface is an instrument, not a page.** Think oscilloscope, patch bay, terminal readout,
calibrated hardware. It measures and reports; it does not perform.

Consequences that follow from that one sentence:

- Every element is either **the reading** (content) or **the frame** (chrome). Nothing is decoration.
- The chrome is honest: numbers are real, labels name real things, no fake counters, no fake
  screenshots of UI that does not exist.
- Density is a feature. A well-spaced readout beats a large empty hero.
- One accent colour, thin lines, flat surfaces. No glow, no glass, no gradient as ornament.

## 2. Palette

Near-black ground, one vermilion signal, text at three levels of importance.

| Token | Dark | Light | Role |
| --- | --- | --- | --- |
| `--bg` | `#08090b` | `#f4f3ef` | ground |
| `--bg-soft` | `#0b0c10` | `#eceae4` | recessed ground |
| `--surface` | `#121418` | `#ffffff` | plate / card |
| `--surface-2` | `#17191e` | `#f0eee8` | raised plate |
| `--text` | `#f2f2f2` | `#101114` | body |
| `--muted` | `#9a9da7` | `#55585f` | secondary |
| `--faint` | `#7c8089` | `#666a72` | micro labels |
| `--signal` | `#ff4d2e` | `#c8321a` | the accent, once |
| `--line` | `rgba(242,242,242,0.10)` | `rgba(16,17,20,0.13)` | hairline |
| `--line-strong` | `rgba(242,242,242,0.24)` | `rgba(16,17,20,0.30)` | active hairline |
| `--ok` / `--warn` / `--bad` | `#63d29a` / `#d9b45f` / `#ff8080` | `#1f8a54` / `#8a6a18` / `#b33a3a` | status only |

Measured contrast on ground (both themes pass 4.5:1): accent 6.03 / 4.82, faint 5.03 / 4.89,
muted 7.36 / 6.42. `--faint` is a colour for *small mono labels*, not for decoration - keep it
above 4.5:1 or drop it.

Rules:

- The accent marks **state and identity only**: active channel, signal trace, the one number that
  matters. Never a background fill, never a gradient.
- Status colours are semantic. Never use `--ok` as "brand green".
- No new hue enters a project without a measured reason. If a second accent appears, the first one
  stops being an accent.

## 3. Type

**Geist Sans** for prose, **Geist Mono** for anything that is a reading: labels, codes, numbers,
units, frame indices, buttons, nav.

| Zone | Size | Tracking | Case |
| --- | --- | --- | --- |
| Display / hero | `clamp(3rem, 10.4vw, 10.2rem)` | tight, optical | as authored |
| Section title | `clamp(2.1rem, 4.6vw, 4.2rem)` | tight | sentence |
| Body | `0.95-1.1rem`, `line-height 1.6` | normal | sentence |
| Micro label | `0.62-0.72rem` (on an 18px root) | `0.14-0.22em` | UPPERCASE mono |
| Tape / marquee | `0.78rem` | `0.34em` | UPPERCASE mono |

- Micro labels always carry meaning: `FIG. 03`, `CH.04`, `P50`, `TLS/ACME`. If a label would read
  `FEATURES`, delete it.
- Prose is written, not generated. No filler sentence that could be swapped between projects.
- Measure caps at ~52-68 characters (`max-width: 52ch` on long bodies).
- Root is `18px` (`html { font-size: 112.5% }`): a readout for a business owner, not a spec
  sheet for a 20-year-old. Smallest label never goes below ~11px effective.

## 4. Geometry

- **Square corners by default.** `border-radius: 0` on plates, cards, frames, buttons. The only
  circles in the system are status dots and the cursor; the only pill is a deliberate exception.
- **Hairlines, not shadows.** Separation is a 1px `--line` border or a rule. No `box-shadow` for
  depth, no `backdrop-filter` blur.
- Grid gutter `clamp(20px, 5vw, 76px)`, page cap `1440px`, section rhythm `--step: clamp(96px, 13vw, 168px)`.
- Background grids are **drawn from lines**, never a gradient wash:
  `repeating-linear-gradient(to right, var(--line) 0 1px, transparent 1px 44px)`.
- Layout is asymmetric on purpose: a 2/3 + 1/3 split reads as instrument + readout. Perfect
  symmetry looks like a template.

## 5. Motion

Two curves, nothing else:

- `--ease: cubic-bezier(0.22, 0.61, 0.36, 1)` - state changes, 0.25-0.3s.
- `--ease-out: cubic-bezier(0.16, 1, 0.3, 1)` - entrances and transforms, 0.35-0.9s.

Rules:

- Motion answers one of: *what changed*, *where am I*, *what is next*. If it answers none, delete it.
- Hover colour/line changes 0.25s. Panels and frames 0.35s. Reveals up to 0.9s. Nothing longer.
- Never animate a layout property that reflows the page. Transform and opacity, plus colour.
- Scroll-linked movement must be driven by one `rAF` loop reading a single mutable store, not by
  React state per frame.
- `prefers-reduced-motion: reduce` = **static**: canvas draws one frame and stops, film becomes a
  vertical read, no marquee. Not "faster animation" - no animation.
- Text never fades in per letter unless the letters share the same function that draws the graphic.

## 6. Components (the primitives)

| Primitive | Contract |
| --- | --- |
| Bezel | fixed top strip, 58px, holds identity + controls; reports state, never a logo wall |
| Tape | 26px mono marquee of real keywords, pauses on hover and under reduced motion |
| Channel rail | fixed left index of sections, numbers + ticks, label appears on hover only |
| Frame | a bordered plate with `FIG.` code, mono head, body and a spec `<dl>` |
| Plate | when there is no capture, draw the **data path** as numbered rows - never a fake screenshot |
| Lightbox | real captures only, `Escape`/arrows, focus returned to the trigger |

## 7. Content honesty

- **No mock UI.** If a project has no real screenshot, ship a structural diagram or a spec table.
  An instrument does not fake its own readings. This is a hard rule, not a preference.
- Numbers on screen must be true at the moment they are rendered, or explicitly labelled as static.
- Every language version is authored, not machine-translated from the other.
- Placeholder names (`Lorem`, `Project One`, `Your text here`) are never committed.

## 8. The mark

- One flat near-black rounded square, **one accent trace**, registration marks in faint white.
- Readable at 16px. If it needs to be explained, it is wrong.
- Rasterise from SVG (`rsvg-convert -w 32/180/192/512`), plus a full-bleed `maskable` variant that
  keeps the mark inside the central 80% circle. Never hand-edit a PNG.
- No letterform of the owner's name, no purple, no gradient, no bevel.

## 9. Forbidden

- Glassmorphism, frosted panels, glow, neon bloom.
- Decorative gradients, mesh blobs, noise overlays used as "texture".
- shadcn/ui showcase look, rounded-2xl cards, soft drop shadows.
- Autoplay carousels, marquees that cannot be paused, scroll-jacking without an escape.
- Fake screenshots, fake metrics, fake testimonials, fake logos.
- Emoji as icons, icon packs used as bullets.
- "Modern, clean, minimal" as a design rationale - it says nothing.

## 10. Ship checklist

- [ ] Both themes checked, contrast measured not assumed (small labels >= 4.5:1)
- [ ] `prefers-reduced-motion` produces a static, complete page
- [ ] Mobile at 390px: no collision between fixed chrome and moving content, no horizontal scroll
- [ ] Every number and label on screen is true
- [ ] Zero shadows, zero blurs, zero decorative gradients in the diff
- [ ] One accent colour, used for state only
- [ ] Screenshots regenerated in `docs/screenshots/` after any visual change
