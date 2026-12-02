<div align="center">

<img src="web/public/icon-192.png" width="88" height="88" alt="Omega mark" />

# Omega

**Full-stack and infrastructure engineer from Ukraine.**
This is my portfolio - a single page built as a small cinematic WebGL scene, not a template.

[Live site](https://dev.0mega.pp.ua) · [Telegram](https://t.me/ItOmega) · [GitHub](https://github.com/ItOmegaDev)

</div>

![Omega landing, dark theme](docs/screenshots/home-dark.png)

---

## What it is

One JSON document drives the whole site. Change `api/data/profile.json`, bump its `version`,
restart - and the page, the gallery and the API update together. There is no CMS and no admin
panel to keep alive.

| Section | What lives there |
| --- | --- |
| Hero | identity, age, role, typewriter subtitle, primary action |
| About | engineering directions and a few honest numbers |
| Projects | 9 selected projects in a scroll-pinned horizontal gallery |
| Services | engagement formats and terms |
| Stack | grouped tooling, counted from the same JSON |
| Contact | direct links and the community channel |

The interface ships in two languages (UK / EN) and two themes (dark / light). Both choices
persist in `localStorage`, and both switches animate: the theme wipes in as a circle from the
toggle button, the language blooms from the same control, using the View Transitions API.

## Screens

<table>
  <tr>
    <td><img src="docs/screenshots/home-light.png" alt="Light theme" /></td>
    <td><img src="docs/screenshots/mobile-dark.png" alt="Mobile, dark theme" width="240" /></td>
  </tr>
  <tr>
    <td align="center"><em>Light theme</em></td>
    <td align="center"><em>Mobile</em></td>
  </tr>
</table>

![Pinned project gallery](docs/screenshots/projects-dark.png)

---

## Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, TypeScript, Vite 6 |
| 3D | `three` - one raw WebGL renderer, lazy-loaded chunk |
| Styling | Hand-written CSS with custom properties (dark + light tokens) |
| Motion | `motion` for reveals, CSS keyframes for ambience, View Transitions for theme/language |
| Fonts | Geist Sans + Geist Mono via `@fontsource`, self-hosted |
| Backend | Node.js 22, Express 4, Mongoose 8 |
| Database | MongoDB 7 (container, no published ports) |
| Proxy | Caddy 2 - Let's Encrypt TLS, HSTS, CSP |
| Deploy | Docker Compose on Ubuntu 24.04 |

Page weight: **~127 KB** gzipped app JS, **~125 KB** gzipped lazy 3D chunk, **~7.5 KB** gzipped CSS.
Fonts are bundled, there is no CDN, and the page makes no third-party requests at runtime.

`web/vite.config.ts` sets `assetsInlineLimit: 0` on purpose: the edge CSP allows `font-src 'self'`
only, so font subsets must stay as files rather than `data:` URIs.

---

## Architecture

```
web/                     React SPA (the landing)
  src/App.tsx            nav, hero, about, pinned projects, services, stack, contact
  src/Scene.tsx          one fixed Three.js canvas - core, rings, particles, shards
  src/styles.css         design tokens, layout, responsive rules, reduced motion
  src/fallback.ts        imports api/data/profile.json into the bundle
  src/main.tsx           font imports + render
  public/                avatar, brand icon set, manifest
api/
  src/server.js          Express - /api/profile, /api/health, serves the SPA
  src/db.js              Mongoose models, connection, versioned seeding
  data/profile.json      single source of truth for content
Dockerfile               multi-stage: build React, then a Node runtime
docker-compose.yml       app + mongo, joined to the edge proxy network
deploy/Caddyfile.snippet site block for the proxy
```

How the pieces behave:

- **Content is bundled at build time.** The first paint is always complete - no empty states,
  no flash of missing text. `/api/profile` refreshes the runtime copy, and MongoDB stays the
  source of truth.
- **The database is optional.** If Mongo is down the site keeps serving the bundled copy and
  never throws a 500 at the visitor.
- **Versioned seeding.** `profile.json` carries a `version`; when it differs from the stored
  document, Mongo is updated on boot.
- **The scene is built once.** Theme changes retarget the palette with an eased lerp, so
  switching dark/light never rebuilds geometry or re-randomises particles. It renders a single
  static frame under `prefers-reduced-motion`, pauses while the tab is hidden, and caps device
  pixel ratio at 1.6.
- **Icons are the brand mark.** `favicon.svg` plus PNG sizes, `apple-touch-icon.png` and
  `manifest.webmanifest`; regenerate the PNGs from the SVG if the mark changes.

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
cd web && npm run build      # tsc --noEmit + vite build
```

Editing content:

```bash
$EDITOR api/data/profile.json   # bump "version" so the database reseeds
```

---

## Deployment

The new design runs as the `landing-dev` Compose project on port 3000, behind Caddy at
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
- CSP without `unsafe-eval`, with `frame-ancestors 'none'`, `form-action 'none'` and nosniff.
- No secrets in the repository; the only configuration is `MONGO_URL` from the environment.
- `/api/*` is rate limited to 90 requests per minute per IP.

---

## Roadmap

- [x] Cinematic Three.js scene with scroll-driven camera
- [x] Pinned horizontal project gallery
- [x] Dark / light theme toggle and UK / EN, with animated transitions
- [x] Geist typography, self-hosted fonts
- [x] Reduced-motion fallbacks for scene, gallery and reveals
- [ ] Screenshots or previews inside the strongest project cards
- [ ] `og:image` generated at build time instead of reusing the avatar

## License

All rights reserved. Contact the author before reusing the content.
