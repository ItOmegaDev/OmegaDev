<div align="center">

<img src="web/public/icon-192.png" width="88" height="88" alt="Omega mark" />

# Omega

**Software engineer and infrastructure builder from Ukraine.**
Backend systems in Go and Node.js, interfaces in React, and the servers that keep them running.

[Live site](https://dev.0mega.pp.ua) · [Telegram](https://t.me/ItOmega) · [GitHub](https://github.com/ItOmegaDev)

</div>

![Omega landing, dark theme](docs/screenshots/home-desktop.png)

---

## What it is

A multi-page portfolio built as a measuring instrument, not a page. The whole site is one
oscilloscope: a live waveform on the ground, seven channels for the sections, and a readout bezel
that reports what you are looking at.

| Section | What lives there |
| --- | --- |
| CH.00 Signal | hero headline whose letters ride the same `wave()` that draws the trace |
| CH.01 Systems | four records, hover reveals the case cue, each links to its case study |
| CH.02 Topology | interactive logical diagram: Internet → SignalGate → Services → Data → Monitoring |
| CH.03 Tooling | capability ledger with a scrolling keyword tape |
| CH.04 Offer | four transparent price cards, inclusions, delivery windows |
| CH.05 Operator | statement, principles, track record |
| CH.06 Record | CV timeline, dossier column, stack cloud |
| CH.07 Uplink | direct links and the closing call to action |

The instrument chrome is real, not decorative:

- **Signal engine** (`src/signal/engine.ts`) - one mutable store, one `wave()` function shared by the
  canvas and the headline letters. Each section has a waveform mode (trace count, amplitude,
  frequency, speed, skew, harmonic); changing section lerps between shapes instead of cutting.
- **Scope** (`SignalCanvas.tsx`) - 2D canvas, stacked traces, trigger sweep on channel change, reacts
  to pointer position and scroll velocity, DPR capped at 1.5, pauses on a hidden tab, one static frame
  under `prefers-reduced-motion`.
- **Bezel + channel rail** - fixed header with `CH.xx / NAME`, a tape of live readouts (traces, amp,
  frequency, scan progress), and a seven-channel rail with an active tick.
- **Command palette** - `⌘K` / `Ctrl+K` over every channel, case and contact; fuzzy filter, arrow keys,
  focus trap, `role="dialog"`. The whole site is reachable without a mouse.
- **Probe cursor** (`Cursor.tsx`) - crosshair with a `data-cursor` label that flips near viewport
  edges, lerped, only on fine pointers, native cursor preserved for inputs.
- **Case film** - the case study is a horizontal strip driven by vertical scroll, with a real HUD
  scrubber and frame numbers; below 860px or under reduced motion it becomes a plain vertical read.
- **Mark** - one vermilion trace inside faint registration marks on near-black
  (`web/public/favicon.svg`), rasterised with `rsvg-convert` into the 32 px favicon, the 180 px
  touch icon, the PWA icons and a maskable variant. No letterform in the mark.

Case study pages (`/work/:id`) - dedicated routes for each project:
- **SignalGate** - Go data plane, custom binary tunnel protocol, SNI TLS, Node.js control plane + React dashboard
- **DiscordAuth** - Velocity/Paper plugin, Discord verification + BCrypt, IP-bound sessions, PlaceholderAPI
- **AdminMC** - role-based permissions, command blocking, timed bans, vanish, audit log
- **OmegaMC** - Velocity + Purpur network, Geyser/Floodgate cross-platform, daily operations

Each case is four narrative frames (brief, problem, approach, result) plus four technical frames
that go one level deeper - tunnel framing, auth path, permission model, failure behaviour - written
from the source, not invented for a screenshot.

There is exactly one real capture in the repository: the SignalGate dashboard. The other cases ship
no mock images at all. Where a project has no capture, the hero figure becomes a structural plate
of its data path (`INTERNET -> SignalGate gateway -> tunnel -> agent -> service`) instead of a drawing of UI
that does not exist. That is a deliberate rule: an instrument does not fake its own readings.

Case pages keep the lightbox, keyboard frame navigation and focus handling; tabbing into an
off-screen frame scrolls the strip to it.

## Screens

<table>
  <tr>
    <td><img src="docs/screenshots/home-light.png" alt="Light theme" /></td>
    <td><img src="docs/screenshots/home-mobile.png" alt="Mobile, dark theme" width="240" /></td>
  </tr>
  <tr>
    <td align="center"><em>Light theme</em></td>
    <td align="center"><em>Mobile</em></td>
  </tr>
</table>

![Selected systems](docs/screenshots/work-desktop.png)
![Interactive infrastructure diagram](docs/screenshots/infrastructure-desktop.png)
![Services + Pricing](docs/screenshots/services-desktop.png)
![CV timeline](docs/screenshots/cv-desktop.png)
![About & Track record](docs/screenshots/about-desktop.png)
![Contact](docs/screenshots/contact-desktop.png)
![Command palette](docs/screenshots/palette-desktop.png)

**Case study pages (desktop + mobile):**
- SignalGate: `docs/screenshots/signalgate-desktop.png`, `docs/screenshots/signalgate-mobile.png`
- DiscordAuth: `docs/screenshots/discordauth-desktop.png`, `docs/screenshots/discordauth-mobile.png`
- AdminMC: `docs/screenshots/adminmc-desktop.png`, `docs/screenshots/adminmc-mobile.png`
- OmegaMC: `docs/screenshots/omegamc-desktop.png`, `docs/screenshots/omegamc-mobile.png`

---

## Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, TypeScript, Vite 6 |
| Rendering | Build-time prerender (`react-dom/server` + esbuild) injected into `index.html` |
| Signal | 2D canvas (no WebGL, no `three`) + one shared `wave()` in TypeScript |
| Styling | Hand-written CSS with custom properties (dark + light tokens) |
| Motion | CSS transitions and keyframes, rAF loops, View Transitions for theme and language |
| Fonts | Geist Sans + Geist Mono via `@fontsource`, self-hosted |
| Backend | Node.js 22, Express 4, Mongoose 8 |
| Database | MongoDB 7 (container, no published ports) |
| Proxy | Caddy 2 - Let's Encrypt TLS, HSTS, CSP |
| Deploy | Docker Compose on Ubuntu 24.04 |

Page weight: home **~66 KB** prerendered HTML (**~13.1 KB** gzipped), case page **~25 KB**
(**~5.2 KB** gzipped), **~125 KB** gzipped app JS (one chunk, no lazy 3D payload),
**~14 KB** gzipped CSS. There is no CDN and the page makes no third-party requests at runtime.

`web/vite.config.ts` sets `assetsInlineLimit: 0` on purpose: the edge CSP allows `font-src 'self'`
only, so font subsets must stay as files rather than `data:` URIs.

---

## Architecture

```
web/
  src/site.tsx           theme/lang context, bezel header, channel rail, footer, scroll reader
  src/router.tsx         react-router v7 route tree (layout + index + work/:id + *)
  src/routes/
    RootLayout.tsx       shared chrome around <Outlet/>: scope, cursor, palette, bezel, footer
    Home.tsx             wave headline, manifesto, records, topology, ledger, services, CV, contact
    CasePage.tsx         horizontal film strip, HUD scrubber, lightbox, next case
    NotFound.tsx         prerendered 404 page ("no carrier")
  src/signal/engine.ts   channel modes, shared wave(), mutable store
  src/signal/SignalCanvas.tsx  the scope: stacked traces, trigger sweep, reduced-motion frame
  src/signal/Cursor.tsx  probe cursor with a label that flips near viewport edges
  src/signal/Palette.tsx ⌘K command surface over channels, cases and contacts
  src/content.ts         all copy and project/infra data, typed
  src/components/T.tsx   renders both languages, CSS picks one
  src/entry-server.tsx   renderToPipeableStream entry, same tree as the router
  scripts/prerender.mjs  bundles the SSR entry, renders every route, writes per-route meta
  src/styles.css         design tokens, section layout, responsive rules
  src/styles-v3.css      instrument layer: bezel, rail, probe, palette, film, chapter headers
  public/theme-init.js   restores theme/lang before first paint (external, CSP-safe)
  public/                avatar, brand icon set, manifest, work/<id>/ captures
api/
  src/server.js          Express - /api/profile, /api/health, serves prerendered routes
  src/db.js              Mongoose models, connection, versioned seeding
  data/profile.json      content source for the API copy
Dockerfile               multi-stage: build the site, then a Node runtime
docker-compose.yml       app + mongo, joined to the edge proxy network
deploy/Caddyfile.snippet site block for the proxy
```

How the pieces behave:

- **Static first, every route.** `npm run build` runs `tsc`, `vite build`, then `scripts/prerender.mjs`.
  The script bundles `entry-server.tsx` (the exact component tree the client router uses), renders
  `/`, `/work/<id>` and the 404 page, and writes `dist/index.html`, `dist/work/<id>.html` and
  `dist/404.html` with per-route title, description, canonical and OG tags. React hydrates that
  markup on the client. No inline scripts, so the edge CSP stays `script-src 'self'`.
- **Express maps clean URLs to those files.** `/` serves `index.html`, `/work/:id` (and
  `/work/:id.html`) serves `work/<id>.html` before `express.static` runs, and unknown paths serve
  `404.html` with status 404. Sibling asset folders like `/work/<id>/dashboard.png` are served by static.
  `/work/omegaproxy` answers 301 to `/work/signalgate` (legacy slug from before the rename).
  The edge proxy must pass `/work/*` through unchanged - no rewrite or `strip_path_prefix`.
- **Both languages in the DOM.** `T` renders a `uk` and an `en` span; `html[data-lang]` decides which
  one is visible. The prerendered page therefore contains the full text in both languages.
- **No flash of the wrong theme.** `public/theme-init.js` is loaded in `<head>` before paint and
  restores `omega.theme` / `omega.lang`. It is an external file because inline scripts are blocked.
- **Content lives in two places on purpose.** `src/content.ts` shapes the marketing copy and imports
  `api/data/profile.json` for the About paragraphs and experience list. The API keeps serving the
  JSON copy; the database stays the runtime source of truth through `/api/profile`.
- **The database is optional.** If Mongo is down the API still serves the bundled file and the site
  never throws a 500 at the visitor.
- **Scrolling never re-renders React.** One passive scroll listener writes `signal.scrollY`,
  `velocity` and `progress` into the mutable store and drives the bezel readouts through refs.
  Sections carry `data-channel`; an IntersectionObserver with a `-45%` root margin decides which
  channel owns the waveform. The letters of the hero call the same `wave()` as the canvas, so the
  type and the trace are literally the same signal.
- **Sticky depends on `overflow-x: clip`.** `overflow-x: hidden` on `html`/`body` turns them into
  scroll containers and silently kills `position: sticky`, which the case film needs. The v3 layer
  uses `clip` for that reason - do not switch it back.

---

## Local development

```bash
# terminal 1 - API (works without MongoDB, falls back to the bundled file)
cd api && npm install && PORT=3000 npm run dev

# terminal 2 - frontend, /api proxied to 127.0.0.1:3000
cd web && npm install && npm run dev   # http://127.0.0.1:5173
```

Type check and production build:

```bash
cd web && npm run build      # tsc --noEmit + vite build + prerender
cd web && npx vite preview   # serves dist/ with the prerendered HTML
```

Editing content:

```bash
$EDITOR web/src/content.ts      # page copy, projects, infra nodes, stack
$EDITOR api/data/profile.json   # API copy; bump "version" so the database reseeds
```

---

## Deployment

This build runs as the `landing-dev` Compose project on port 3000, behind Caddy at
`dev.0mega.pp.ua`. The previous terminal build stays at `0mega.pp.ua` and is left untouched.

```bash
rsync -az --delete -e "ssh -p 5555" \
  --exclude node_modules --exclude dist --exclude .git --exclude .vite \
  --exclude '*.log' --exclude docker-compose.yml --exclude .agents --exclude skills-lock.json \
  ./ omega@k.ipit.ooo:~/apps/landing-dev/

ssh -p 5555 omega@k.ipit.ooo 'cd ~/apps/landing-dev && docker compose up -d --build'
```

The compose file keeps `name: landing-dev` and is excluded from rsync on purpose - it is what
keeps this deployment separate from the other projects on the host.

### Operations

```bash
ssh -p 5555 omega@k.ipit.ooo 'docker logs landing-dev --tail 50'
ssh -p 5555 omega@k.ipit.ooo 'docker compose -f ~/apps/landing-dev/docker-compose.yml ps'
ssh -p 5555 omega@k.ipit.ooo 'docker exec landing-dev-db mongosh landing --quiet --eval "db.stats().ok"'
```

Backup:

```bash
ssh -p 5555 omega@k.ipit.ooo 'docker exec landing-dev-db mongodump --db landing --archive' \
  > landing-$(date +%F).archive
```

---

## Security

- App container runs as non-root (`USER node`) with `read_only`, `tmpfs /tmp`, `cap_drop: ALL`
  and `no-new-privileges`.
- MongoDB publishes no ports and lives only on the internal network.
- Only the reverse proxy is exposed (80/443); TLS, HSTS and the CSP are terminated at the edge.
- CSP without `unsafe-eval` or `unsafe-inline` for scripts, with `frame-ancestors 'none'`,
  `form-action 'none'` and nosniff. The prerender adds no inline script.
- The infrastructure diagram is illustrative: no private IPs, no admin URLs, no internal logs, and
  only `/api/health` returns live state.
- No secrets in the repository; the only configuration is `MONGO_URL` from the environment.
- `/api/*` is rate limited to 90 requests per minute per IP.

---

## Roadmap

- [x] SIGNAL v3: oscilloscope ground, wave headline, channel rail, ⌘K palette, probe cursor
- [x] Case studies as horizontal scroll-driven film strips
- [x] Editorial redesign: hero, selected projects, interactive infrastructure
- [x] Build-time prerender for SEO without weakening the CSP
- [x] Dark / light theme and UK / EN with animated transitions
- [x] Reduced-motion fallbacks for the scope, the film strip and all transitions
- [x] Dedicated case study pages (`/work/signalgate`, `/work/discordauth`, `/work/adminmc`, `/work/omegamc`)
- [x] Drag-swipe gallery with 1:1 finger tracking, keyboard, lightbox
- [x] Services + Pricing with transparent cards
- [x] CV with timeline stagger reveal
- [x] Production deployment to `dev.0mega.pp.ua` with CSP `script-src 'self'`
- [ ] `og:image` generated at build time instead of reusing the avatar
- [ ] Real observability data behind the Monitoring node, only if a safe public endpoint exists
- [x] Real capture where one exists (SignalGate dashboard); placeholder screenshots deleted
- [ ] Capture the remaining three projects as they gain a browser-facing panel

## License

All rights reserved. Contact the author before reusing the content.
