# Omega - Landing

Personal site of **Omega (`ItOmegaDev`)** - Software Engineer, Full-Stack & Infrastructure.
Cinematic single-page portfolio: WebGL scene, kinetic typography, pinned project gallery.

**Live (new design):** https://dev.0mega.pp.ua
**Live (previous terminal build):** https://0mega.pp.ua

---

## What it is

A single-page portfolio driven by one JSON document. Sections:

- **Hero** - identity, age, role, typewriter subtitle, primary CTA (Telegram).
- **About** - 15 y.o., engineering directions, stats.
- **Projects** - 9 selected projects in a scroll-pinned horizontal gallery.
- **Services** - pricing cards + engagement terms.
- **Stack** - grouped tooling.
- **Contact** - links, community.

Two themes (dark / light) with a toggle, two languages (UK / EN), anchor navigation.
Content comes from `api/data/profile.json`; the API refreshes it at runtime.

---

## Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, TypeScript, Vite 6 |
| 3D | `three` (raw WebGL renderer, lazy-loaded chunk) |
| Styling | Hand-written CSS with custom properties (dark + light) |
| Motion | `motion` (Framer Motion) for reveals + CSS keyframes for ambience |
| Fonts | Geist Sans + Geist Mono (`@fontsource`, self-hosted) |
| Backend | Node.js 22, Express 4, Mongoose 8 |
| Database | MongoDB 7 (container, no published ports) |
| Proxy | Caddy 2 (Let's Encrypt TLS, HSTS, CSP) |
| Deploy | Docker Compose on Ubuntu 24.04 |

Page weight: ~127 KB gzipped app JS + ~125 KB gzipped lazy 3D chunk + ~7 KB gzipped CSS,
fonts bundled, no external CDN, no runtime third-party requests.

`web/vite.config.ts` sets `assetsInlineLimit: 0` on purpose: the edge CSP allows
`font-src 'self'` only, so font subsets must stay as files instead of `data:` URIs.

---

## Architecture

```
web/                     React SPA (landing)
  src/App.tsx            nav, hero, about, pinned projects, services, stack, contact, footer
  src/Scene.tsx          single fixed Three.js canvas (wireframe core, rings, particles)
  src/styles.css         design tokens (dark/light), layout, responsive, reduced motion
  src/fallback.ts        imports api/data/profile.json into the bundle
  src/main.tsx           font imports + render
  public/avatar.jpg      avatar (local file, no external requests)
api/
  src/server.js          Express: /api/profile, /api/health, serves the SPA
  src/db.js              Mongoose models, connection, versioned seeding
  data/profile.json      single source of truth for content
Dockerfile               multi-stage: build React → Node runtime
docker-compose.yml       app + mongo, shares the `web` network with Caddy
deploy/Caddyfile.snippet site block for the edge proxy
```

Notes:

- Content is bundled at build time (`import ... from '../../api/data/profile.json'`), so the
  first paint is always complete - no empty states, no flash. `/api/profile` refreshes it at
  runtime; MongoDB remains the source of truth.
- If the database is unavailable the site keeps working from the bundled copy and never
  returns a 500 to the visitor.
- **Versioned seeding:** `profile.json` carries a `version`. When it differs from the stored
  document, MongoDB is updated on boot. Bump the version after editing content.
- Theme (dark/light) and language (uk/en) are persisted in `localStorage` (`omega.theme`, `omega.lang`).
- Theme and language switches run through the View Transitions API: theme wipes in as a circle from
  the toggle, language blooms from the same control. Without the API (or under reduced motion) the
  swap is instant and the theme falls back to a CSS colour fade.
- The 3D scene is a separate ~490 KB chunk loaded after first paint. It renders a single static
  frame when `prefers-reduced-motion: reduce` is set, pauses while the tab is hidden, and caps
  device pixel ratio at 1.6. Palette changes retarget the existing scene, so switching theme never
  rebuilds geometry or re-randomises the particles.
- Icons are hand-made from the brand mark: `public/favicon.svg` (SVG), `favicon-32.png`,
  `apple-touch-icon.png`, `icon-192/512.png` and `manifest.webmanifest`. Regenerate the PNGs from the
  SVG if the mark changes.

---

## Local development

```bash
# terminal 1 - API (works without MongoDB, reads the bundled file)
cd api && npm install && PORT=3000 npm run dev

# terminal 2 - frontend with /api proxied to 127.0.0.1:3000
cd web && npm install && npm run dev   # http://127.0.0.1:5173
```

Type check and production build:

```bash
cd web && npm run build      # tsc --noEmit + vite build
```

---

## Deployment

The new design runs as `landing-dev` on port 3000 behind Caddy at `dev.0mega.pp.ua`.
`0mega.pp.ua` still serves the previous terminal build from `~/apps/omegadev` and is left alone.

```bash
rsync -az --delete -e "ssh -p 5555" \
  --exclude node_modules --exclude dist --exclude .git --exclude .vite \
  --exclude '*.log' --exclude docker-compose.yml --exclude .agents --exclude skills-lock.json \
  ./ omega@k.ipit.ooo:~/apps/landing-dev/

ssh -p 5555 omega@k.ipit.ooo 'cd ~/apps/landing-dev && docker compose up -d --build'
```

The compose file keeps `name: landing-dev`; never overwrite or drop it - it is what keeps this
deployment separate from `landing`.

Public hosts on that server:

| Host | Serves |
| --- | --- |
| `dev.0mega.pp.ua` | this design (`landing-dev:3000`) |
| `0mega.pp.ua` | previous terminal build (`omegadev`) |
| `0mega.pp.ua/<token>` | compatibility route: old public invoice links → `rahunoktest:4000` |
| `r.0mega.pp.ua`, `omegasmp.pp.ua`, `k.ipit.ooo` | the "Rahunok" application (`rahunoktest:4000`) |

### Operations

```bash
ssh -p 5555 omega@k.ipit.ooo 'docker logs landing-dev --tail 50'
ssh -p 5555 omega@k.ipit.ooo 'docker compose -f ~/apps/landing-dev/docker-compose.yml ps'
ssh -p 5555 omega@k.ipit.ooo 'docker exec landing-dev-db mongosh landing --quiet --eval "db.stats().ok"'
```

Backup:

```bash
ssh -p 5555 omega@k.ipit.ooo 'docker exec landing-dev-db mongodump --db landing --archive' > landing-$(date +%F).archive
```

---

## Security

- Application container: non-root (`USER node`), `read_only`, `tmpfs /tmp`, `cap_drop: ALL`,
  `no-new-privileges`.
- MongoDB publishes no ports and lives only on the internal network.
- Only Caddy is exposed (80/443).
- CSP without `unsafe-eval`, `frame-ancestors 'none'`, `form-action 'none'`, plus HSTS and nosniff.
- No secrets in the repository; the only configuration is `MONGO_URL` in Compose.
- `/api/*` is rate limited (90 requests per minute per IP).

---

## Roadmap

- [x] Cinematic Three.js scene with scroll-driven camera
- [x] Pinned horizontal project gallery
- [x] Dark / light theme toggle, UK / EN
- [x] Geist typography, self-hosted fonts
- [x] Reduced-motion fallbacks for scene, gallery and reveals
- [ ] Screenshots or previews for the strongest projects
- [ ] `og:image` generated at build time instead of reusing the avatar

## License

All rights reserved. Contact the author before reusing the content.
