<div align="center">

<img src="web/public/icon-192.png" width="88" height="88" alt="Omega mark" />

# Omega

**Software engineer and infrastructure builder from Ukraine.**
Backend systems in Go and Node.js, interfaces in React, and the servers that keep them running.

[Live site](https://dev.0mega.pp.ua) · [Telegram](https://t.me/ItOmega) · [GitHub](https://github.com/ItOmegaDev)

</div>

![Omega landing, dark theme](docs/screenshots/home-dark.png)

---

## What it is

A multi-page editorial portfolio built around one idea: show the systems, not a list of logos.

| Section | What lives there |
| --- | --- |
| Hero | positioning, availability, one WebGL composition (signal form) |
| Manifesto | engineering philosophy + system facts |
| Selected projects | four editorial blocks with SVG diagrams + photo previews, hover zoom, case study links |
| Infrastructure | interactive logical diagram: Internet → EdgeProxy → Services → Data → Monitoring |
| Services + Pricing | 4 transparent cards with hover lift, inclusions list, transparent pricing |
| CV | timeline with stagger reveal, stack cloud, fact counters |
| About | engineering approach and working principles, track record |
| Contact | direct links and the closing call to action |

Case study pages (`/work/:id`) — dedicated routes for each project:
- **EdgeProxy** — Go data plane, custom binary tunnel protocol, ACME, Node.js control plane + React dashboard
- **DiscordAuth** — Velocity/Paper plugin, Discord verification + BCrypt, IP-bound sessions, PlaceholderAPI
- **AdminMC** — role-based permissions, command blocking, timed bans, vanish, audit log
- **OmegaMC** — Velocity + Purpur network, Geyser/Floodgate cross-platform, daily operations

Drag-swipe gallery with 1:1 finger tracking, keyboard navigation, lightbox, focus-trap.
Interactive 3D background: pointer parallax, scroll twist/dolly, contact ripple, 60fps cap.

Both languages (UK / EN) rendered into HTML, resolved by CSS via `html[data-lang]`.
Theme + language persist in `localStorage`; theme transition via View Transitions API (circle wipe),
colour-fade fallback, instant swap under `prefers-reduced-motion`.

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

![Selected projects](docs/screenshots/projects-dark.png)
![Interactive infrastructure diagram](docs/screenshots/infrastructure-dark.png)
![Services + Pricing](docs/screenshots/services-dark.png)
![CV timeline](docs/screenshots/cv-dark.png)
![About & Track record](docs/screenshots/about-dark.png)
![Contact](docs/screenshots/contact-dark.png)

**Case study pages (desktop + mobile):**
- EdgeProxy: `docs/screenshots/omegaproxy-desktop.png`, `docs/screenshots/omegaproxy-mobile.png`
- DiscordAuth: `docs/screenshots/discordauth-desktop.png`, `docs/screenshots/discordauth-mobile.png`
- AdminMC: `docs/screenshots/adminmc-desktop.png`, `docs/screenshots/adminmc-mobile.png`
- OmegaMC: `docs/screenshots/omegamc-desktop.png`, `docs/screenshots/omegamc-mobile.png`

---

## Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, TypeScript, Vite 6 |
| Rendering | Build-time prerender (`react-dom/server` + esbuild) injected into `index.html` |
| 3D | `three` - one raw WebGL renderer in a lazy-loaded chunk |
| Styling | Hand-written CSS with custom properties (dark + light tokens) |
| Motion | CSS transitions and keyframes, View Transitions for theme and language |
| Fonts | Geist Sans + Geist Mono via `@fontsource`, self-hosted |
| Backend | Node.js 22, Express 4, Mongoose 8 |
| Database | MongoDB 7 (container, no published ports) |
| Proxy | Caddy 2 - Let's Encrypt TLS, HSTS, CSP |
| Deploy | Docker Compose on Ubuntu 24.04 |

Page weight: home **~64 KB** prerendered HTML (**~13.2 KB** gzipped), case page **~18 KB**
(**~4.2 KB** gzipped), **~121 KB** gzipped app JS, **~120 KB** gzipped lazy 3D chunk,
**~10 KB** gzipped CSS. There is no CDN and the page makes no third-party requests at runtime.

`web/vite.config.ts` sets `assetsInlineLimit: 0` on purpose: the edge CSP allows `font-src 'self'`
only, so font subsets must stay as files rather than `data:` URIs.

---

## Architecture

```
web/
  src/site.tsx           theme/lang context, header, footer, scene stage, reveal hook
  src/router.tsx         react-router v7 route tree (layout + index + work/:id + *)
  src/routes/
    RootLayout.tsx       shared chrome around <Outlet/>: header, footer, 3D stage
    Home.tsx             hero, manifesto, projects, infrastructure, services, CV, contact
    CasePage.tsx         full case study: hero, sections, drag gallery, lightbox, next case
    NotFound.tsx         prerendered 404 page
  src/content.ts         all copy and project/infra data, typed
  src/components/T.tsx   renders both languages, CSS picks one
  src/Scene.tsx          one Three.js canvas - the line-woven signal form
  src/entry-server.tsx   renderToPipeableStream entry, same tree as the router
  scripts/prerender.mjs  bundles the SSR entry, renders every route, writes per-route meta
  src/styles.css         design tokens, layout, responsive rules, reduced motion
  public/theme-init.js   restores theme/lang before first paint (external, CSP-safe)
  public/                avatar, brand icon set, manifest, work/<id>/ diagrams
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
  `404.html` with status 404. Sibling asset folders like `/work/<id>/hero.svg` are served by static.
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
- **The scene is built once.** A theme switch retargets the palette with an eased lerp, so geometry
  and particles are never rebuilt. The hero object is a ruled surface: two crossing families of
  straight metal lines between three rings, twisted into an hourglass. There are no shaded faces to
  go plastic, and twisting the rings morphs the whole surface on scroll. The composition has two
  acts: it holds the hero (pointer tilt, scroll twist and dolly), fades out while the dense editorial
  sections are read, and returns smaller for the contact. It renders a single static frame under
  `prefers-reduced-motion`, pauses while the tab is hidden, and caps device pixel ratio at 1.5.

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

- [x] Editorial redesign: hero, selected projects, interactive infrastructure
- [x] Build-time prerender for SEO without weakening the CSP
- [x] Dark / light theme and UK / EN with animated transitions
- [x] Reduced-motion fallbacks for the scene and all transitions
- [x] Dedicated case study pages (`/work/omegaproxy`, `/work/discordauth`, `/work/adminmc`, `/work/omegamc`)
- [x] Drag-swipe gallery with 1:1 finger tracking, keyboard, lightbox
- [x] Interactive 3D background (pointer parallax, scroll twist, contact ripple)
- [x] Services + Pricing with transparent cards
- [x] CV with timeline stagger reveal
- [x] Production deployment to `dev.0mega.pp.ua` with CSP `script-src 'self'`
- [ ] `og:image` generated at build time instead of reusing the avatar
- [ ] Real observability data behind the Monitoring node, only if a safe public endpoint exists
- [ ] Replace placeholder images in `web/public/work/<id>/` with real screenshots

## License

All rights reserved. Contact the author before reusing the content.
