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

A single-page portfolio built around one idea: show the systems, not a list of logos.

| Section | What lives there |
| --- | --- |
| Hero | positioning, availability, one WebGL composition |
| Selected projects | four editorial blocks led by OmegaProxy |
| Infrastructure | interactive logical diagram: Internet -> EdgeProxy -> Services -> Data -> Monitoring |
| Stack | five groups with a description of the actual experience behind each |
| Activity | public repositories with their last push |
| Experience | what actually runs under my control |
| About | engineering approach and working principles |
| Contact | direct links and the closing call to action |

The infrastructure diagram is illustrative architecture, not a live topology. It publishes no
private addresses, and the only runtime numbers on the page come from `/api/health` - nothing is
invented to fill a panel.

Both languages (UK / EN) are rendered into the HTML and resolved by CSS through `html[data-lang]`,
so the page is complete for crawlers and there is no language flash. Theme and language persist in
`localStorage`; the theme wipes in as a circle from the toggle via the View Transitions API, with a
colour-fade fallback and an instant swap under `prefers-reduced-motion`.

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

![Contact section](docs/screenshots/contact-dark.png)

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

Page weight: **~44 KB** prerendered HTML (**~9.6 KB** gzipped), **~82 KB** gzipped app JS,
**~124 KB** gzipped lazy 3D chunk, **~7.6 KB** gzipped CSS. There is no CDN and the page makes no
third-party requests at runtime.

`web/vite.config.ts` sets `assetsInlineLimit: 0` on purpose: the edge CSP allows `font-src 'self'`
only, so font subsets must stay as files rather than `data:` URIs.

---

## Architecture

```
web/
  src/App.tsx            nav, hero, sections, theme/language controls
  src/content.ts         all copy and project/infra data, typed
  src/components/T.tsx   renders both languages, CSS picks one
  src/Scene.tsx          one Three.js canvas - the monolith, its fins and orbit
  src/entry-server.tsx   renderToString entry for the prerender step
  scripts/prerender.mjs  bundles the SSR entry with esbuild and injects the markup
  src/styles.css         design tokens, layout, responsive rules, reduced motion
  public/theme-init.js   restores theme/lang before first paint (external, CSP-safe)
  public/                avatar, brand icon set, manifest
api/
  src/server.js          Express - /api/profile, /api/health, serves the built site
  src/db.js              Mongoose models, connection, versioned seeding
  data/profile.json      content source for the API copy
Dockerfile               multi-stage: build the site, then a Node runtime
docker-compose.yml       app + mongo, joined to the edge proxy network
deploy/Caddyfile.snippet site block for the proxy
```

How the pieces behave:

- **Static first.** `npm run build` runs `tsc`, `vite build`, then `scripts/prerender.mjs`. The
  script bundles `entry-server.tsx`, renders the app to a string and replaces `<div id="root"></div>`
  in `dist/index.html`. React hydrates that markup on the client. No inline scripts, so the edge CSP
  stays `script-src 'self'`.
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
  and particles are never rebuilt. The composition has two acts: it holds the hero (pointer tilt,
  scroll dolly, the glass fins spreading), fades out while the dense editorial sections are read, and
  returns smaller for the contact. It renders a single static frame under `prefers-reduced-motion`,
  pauses while the tab is hidden, and caps device pixel ratio at 1.5.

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
- [ ] Dedicated case study pages (`/work/omegaproxy`, `/work/discordauth`)
- [ ] `og:image` generated at build time instead of reusing the avatar
- [ ] Real observability data behind the Monitoring node, only if a safe public endpoint exists

## License

All rights reserved. Contact the author before reusing the content.
