# Landing - Implementation Plan (react-router CSR)

**Goal**: Extend the existing single-page editorial experience with CV, Services, Project photos, Case study routes, Drag-swipe gallery, and enhanced 3D scene — without breaking the "monolith/signal" design language.

---

## Phase 0 — Foundation & Assets (pre-work)

### Files to create / verify
- [ ] `web/public/work/omegaproxy/` — 3-5 real screenshots (EdgeProxy dashboard, tunnel diagram, CLI)
- [ ] `web/public/work/discordauth/` — 3-5 real screenshots (Discord auth flow, in-game UI, config)
- [ ] `web/public/work/adminmc/` — 3-5 real screenshots (RBAC panel, audit log, commands)
- [ ] `web/public/work/omegamc/` — 3-5 real screenshots (Velocity proxy, Geyser cross-play, panel)

**Required from you**: Drop real PNG/WebP files into these folders. Naming: `hero.webp`, `gallery-1.webp`, `gallery-2.webp`, `gallery-3.webp`, `gallery-4.webp`. I'll use `hero.webp` as the case hero and the rest for the drag gallery.

---

## Phase 1 — Data Layer Extensions (`web/src/content.ts`)

### Add to `content.ts`:
1. **CV/Resume data** (bilingual):
   - Identity (name, title, location, age)
   - Education (if any formal)
   - Experience timeline: array of `{ year, role, org, description, stack }`
   - Stack badges (Go, Node.js, Next.js 15, React, TS, Java, Docker, Linux)
   - Fact counters (years, projects, deployments, uptime %)

2. **Services + Pricing data** (from `profile.json` services array, already exists — just need to expose via `content.ts` with localized labels):
   - 4-5 service tiers with price, term, what's included
   - Engagement terms (fixed price, 50% upfront, 3 days revisions, mobile included)

3. **Extended Project type** — add `images: string[]` field pointing to `/work/<id>/` assets

4. **Case study content** per project (for `/work/:id` pages):
   - Problem → Approach → Result narrative (bilingual)
   - 3-5 gallery images with alt text
   - Metrics (response time, uptime, users, lines of code, etc.)
   - Links (repo, live demo, docs)

---

## Phase 2 — Routing Setup (`web/src/`)

### New files:
- `web/src/router.tsx` — react-router v7 setup with lazy-loaded routes
- `web/src/routes/` directory with:
  - `CasePage.tsx` — dynamic case study page (`/work/:id`)
  - `NotFound.tsx` — 404 fallback

### Modify:
- `web/src/main.tsx` — wrap `<App />` in `<BrowserRouter>`
- `web/scripts/prerender.mjs` — add case page routes to static generation list
- `web/src/App.tsx` — keep as the landing page (`/`), remove any hash routing assumptions

### Routes:
```
/                    → App (current landing)
/work/:id            → CasePage (EdgeProxy, DiscordAuth, AdminMC, OmegaMC)
*                    → NotFound
```

---

## Phase 3 — CV Section (between About & Contact)

### New component: `web/src/components/CV.tsx`
- Semantic `<section id="cv">` with `data-reveal` stagger
- Timeline layout: vertical line + cards appearing on scroll (IntersectionObserver stagger)
- Each card: year badge, role/org, description, stack chips
- Stack cloud: inline mono chips (same style as `.case-stack`)
- Fact row: 4 counters (years coding, projects shipped, servers managed, uptime target)
- Respects `prefers-reduced-motion` → instant reveal
- Dark/light theme via existing tokens

### Modify `web/src/App.tsx`:
- Import `CV` component
- Insert between `<section id="about">` and `<section id="contact">`
- Add to `nav` array in `content.ts` (index `05`, contact becomes `06`)

---

## Phase 4 — Services + Pricing Section (near About)

### New component: `web/src/components/Services.tsx`
- Semantic `<section id="services">` with `data-reveal`
- 4 cards in grid (2×2 desktop, 1×4 mobile)
- Each card: name, price ($X), term, description, **what's included** list (3-4 items)
- No "contact for price" — all prices visible
- Engagement terms as footnote (from `profile.json`)
- Hover: subtle border accent, translateY(-2px) — same feel as `.system-node:hover`
- Respects reduced motion

### Placement: After `engineering` section, before `about` (or after `about` — your call)

---

## Phase 5 — Project Photos in Work Section

### Modify `web/src/App.tsx` → `CasePlot` area:
- Keep SVG plot on left/right (alternating)
- Add photo preview beside plot: `<picture>` with `hero.webp` as fallback
- Hover on case card:
  - Card: `transform: translateY(-2px)` + border accent
  - Photo: `transform: scale(1.02)` within clipped frame (overflow: hidden)
- Click photo → opens lightbox (Phase 7)

### Modify `web/src/content.ts`:
- Add `images` array to each project pointing to `/work/<id>/hero.webp` etc.

---

## Phase 6 — Case Study Pages (`/work/:id`)

### Component: `web/src/routes/CasePage.tsx`
**Structure**:
```
<header class="case-hero">
  <div class="case-hero-media">  ← full-width hero image (hero.webp)
  <div class="case-hero-meta">   ← index, name, year, status, stack
</header>

<main class="case-body">
  <section class="case-problem">    ← Problem (localized)
  <section class="case-approach">   ← Approach (localized)
  <section class="case-result">     ← Result + metrics (localized)
  <section class="case-gallery">    ← Drag-swipe gallery (3-5 images)
</main>

<footer class="case-footer">
  <a href={repo}>Repo</a>
  <a href={live}>Live</a>
  <a href="/">← Back</a>
</footer>
```

**Styling** (add to `styles.css`):
- `.case-hero-media`: full-width, aspect-ratio 16/9, object-fit: cover
- `.case-body`: max-width `var(--page)`, padding `var(--gutter)`, `data-reveal` stagger
- `.case-gallery`: drag-swipe container (Phase 7)
- Metrics: mono chips in a row (like `.manifesto-fact`)

**SEO/SSR**: 
- `prerender.mjs` renders each `/work/:id` to static HTML at build time
- Meta tags: title, description, OG:image (hero), JSON-LD `SoftwareApplication`

---

## Phase 7 — Drag-Swipe Gallery (gestures)

### New component: `web/src/components/DragGallery.tsx`
**Requirements**:
- 1:1 finger tracking (pointer events, not scroll)
- Interruptible: cancel mid-drag, no jank
- Mouse drag (desktop) + touch swipe (mobile)
- Keyboard: ←/→ navigate, Esc close lightbox
- Lightbox on click: full-screen, focus-trap, same drag/swipe
- Lazy-load images (`loading="lazy"`), preload adjacent
- `prefers-reduced-motion`: disable drag animation, instant snap
- No autoplay, no carousel indicators — pure gesture

**Implementation**:
- `useGesture` hook (pointerdown/move/up + touchstart/move/end)
- Transform via `translateX` on inner track (GPU-composited)
- Snap points at each image width
- Velocity-based flick → next/prev
- Lightbox: portal to `body`, ARIA `dialog`, focus management

---

## Phase 8 — Enhanced Three.js Scene (`web/src/Scene.tsx`)

### Current behavior (keep):
- Two-act: hero (full) → fade during editorial → contact (smaller, 0.5/0.3 opacity)
- Scroll twist + lift, pointer tilt
- Palette retarget on theme change
- Reduced motion: static frame, pauses when hidden
- DPR capped at 1.5

### Enhancements (no new colors, same palette):
1. **Softer pointer response**: lower spring stiffness, longer tail
2. **Scroll parallax layers**: particles move at different rates (depth)
3. **Contact floor interaction**: as scene returns, subtle ripple on lattice lines at contact threshold
4. **Theme transition**: current lerp is good — keep, ensure 60fps
5. **Performance**: 
   - `requestAnimationFrame` already used
   - Reduce lattice line count on mobile (already `narrow` scale)
   - Dispose geometries on unmount (already done)

---

## Phase 9 — Polish & Verification

### Styles (`web/src/styles.css` additions):
- CV timeline styles
- Services grid styles
- Case page styles (hero, body, gallery, footer)
- DragGallery styles (grab cursor, lightbox overlay)
- Lightbox styles (fixed, z-index 100, focus-trap)
- Reduced motion overrides for new animations

### Build & Test:
- [ ] `npm run build` — TypeScript clean, Vite build ok, prerender generates all routes
- [ ] Playwright: 1440, 1024, 768, 390 — no console errors, no horizontal overflow
- [ ] Reduced motion: verify instant transitions, no layout shift
- [ ] Theme toggle: dark↔light on all new sections + case pages
- [ ] Lang toggle: uk↔en on all new content
- [ ] Drag gallery: 1:1 finger, keyboard, lightbox, focus trap
- [ ] LCP < 2.5s (hero image preload), CLS = 0
- [ ] Contrast ≥ 4.5:1 on all text

### Deploy:
- [ ] `rsync` to `omega@k.ipit.ooo:/home/omega/apps/landing-dev/`
- [ ] `docker compose up -d --build`
- [ ] Verify `https://dev.0mega.pp.ua/` + all `/work/:id` routes
- [ ] Refresh `docs/screenshots/` (4 breakpoints × dark/light + mobile)

---

## File Change Summary

### New files (~15):
```
web/src/content.ts           ← +CV, +Services, +Case data, +Project images
web/src/router.tsx           ← react-router setup
web/src/routes/CasePage.tsx  ← dynamic case page
web/src/routes/NotFound.tsx  ← 404
web/src/components/CV.tsx    ← resume section
web/src/components/Services.tsx     ← pricing section
web/src/components/DragGallery.tsx  ← gesture gallery
web/src/components/Lightbox.tsx     ← full-screen image viewer
web/src/hooks/useGesture.ts         ← drag/swipe logic
web/src/hooks/useIntersection.ts    ← stagger reveal helper
web/public/work/omegaproxy/hero.webp      (from you)
web/public/work/discordauth/hero.webp     (from you)
web/public/work/adminmc/hero.webp         (from you)
web/public/work/omegamc/hero.webp         (from you)
```

### Modified files (~6):
```
web/src/main.tsx             ← +BrowserRouter
web/src/App.tsx              ← +CV, +Services, +nav entry, +photo in Work
web/src/Scene.tsx            ← +soft pointer, +parallax, +contact ripple
web/src/styles.css           ← +all new component styles
web/scripts/prerender.mjs    ← +case routes for static generation
web/src/content.ts           ← already listed above
```

### Dependencies to add:
```
npm i react-router@^7
npm i -D @types/react-router@^7  (if needed)
```

---

## Acceptance Checklist (from your criteria)

| Criteria | Verification |
|----------|--------------|
| Render 1440/1024/768/390, no empty zones | Playwright screenshots at 4 breakpoints |
| CV, Pricing, Case pages, Photos in style | Visual diff vs existing sections |
| Drag gallery 1:1 finger, interruptible, keyboard | Manual test + Playwright |
| Hero entrance once; dealt moment exists; reduced-motion correct | Code review + reduced-motion media query test |
| LCP/CLS in range, contrast ≥ 4.5:1 | Lighthouse + axe-core |
| uk/en + theme toggle unbroken | Automated toggle test on all routes |

---

## What I Need From You

1. **Project photos** (3-5 per project, WebP preferred):
   - `/web/public/work/omegaproxy/hero.webp` + `gallery-1..4.webp`
   - `/web/public/work/discordauth/hero.webp` + `gallery-1..4.webp`
   - `/web/public/work/adminmc/hero.webp` + `gallery-1..4.webp`
   - `/web/public/work/omegamc/hero.webp` + `gallery-1..4.webp`

2. **CV content** (if not in profile.json):
   - Education (or "Self-taught" with years)
   - Experience timeline (year, role, org, 1-line description, stack)
   - Any certifications/notable metrics

3. **Services pricing confirmation** — profile.json has:
   - Simple page: $30 (1-2 days)
   - Business card/portfolio: $50 (2-3 days)
   - Landing: $60 (2-4 days)
   - REST API + DB: $90 (4-7 days)
   - Web app: $150 (7-14 days)
   - Deploy/server: $40 (1-2 days)
   - Maintenance: $15/mo
   - Revisions: $5/hr
   → Pick 4 for the public section, or keep all

4. **Case study narratives** (Problem → Approach → Result + metrics) for each project — or I'll derive from `profile.json` highlights.

---

**Reply "go" to start Phase 1 (data layer), or "adjust" with changes to this plan.**