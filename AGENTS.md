# Landing (portfolio)

Inherits all global rules from `~/.config/opencode/AGENTS.md`.

- **Live:** https://dev.0mega.pp.ua (new cinematic build, `landing-dev`)
- **Legacy:** https://0mega.pp.ua (previous terminal build, `omegadev` - leave it working)
- **Repo:** `ItOmegaDev/OmegaDev` (renamed from `omega-landing-terminal` on 2026-12-02; GitHub keeps redirects
  from the old name). Directory is still `Landing`, so repo name and directory name differ - do not guess.
- **Structure:** `api/` (Node/Express), `web/` (React 19 + Vite, prerendered at build), `docker-compose.yml`, `Dockerfile`, `deploy/`.
- `SECURITY-NOTES.local.md` is machine-local - do not commit it, do not quote it in chat.

## Style

`docs/STYLE.md` is the visual contract for this project **and the default for every other project
of mine**: instrument over page, one vermilion accent used only for state, hairlines instead of
shadows, square corners, mono micro labels that carry meaning, two motion curves, real captures or
nothing at all. Read it before writing a component. Do not invent a second visual language here.

## Stack

React 19 + TypeScript + Vite, hand-written CSS tokens, and a 2D canvas signal engine
(`web/src/signal/`) - no `three`, no WebGL.
Express API + MongoDB. Deployed with Docker Compose (`landing-dev` project, port 3000, `TRUST_PROXY=1`).

- `npm run build` ends with `scripts/prerender.mjs`: it renders `src/entry-server.tsx` to HTML and
  injects it into `dist/index.html`, then `main.tsx` hydrates. This is what gives the site SEO
  without SSR at runtime. Do not drop the prerender step or the build silently ships an empty root.
- The edge CSP keeps `script-src 'self'` (no `unsafe-inline`). Never add an inline `<script>` or a
  script-injecting library; theme/language bootstrap lives in `web/public/theme-init.js` on purpose.

## What matters

- The compose file is already hardened: `read_only` + `tmpfs: /tmp`, `cap_drop: ALL`, `no-new-privileges`, non-root user in the Dockerfile, healthcheck on `/api/health`. **Do not relax any of these to make a deploy work** - fix the app instead.
- `MONGO_URL` / any admin credentials come from `.env` (git-ignored). `db` must stay on the internal network only, never published.
- `docker-compose.yml` keeps `name: landing-dev` and is excluded from rsync on purpose. Never overwrite it: it is what keeps this deployment separate from `landing` / `omegadev`.
- The edge CSP is `font-src 'self'` only, so `web/vite.config.ts` keeps `assetsInlineLimit: 0`; inlining fonts as `data:` URIs breaks them.
- The scope (`SignalCanvas`) must stay a cheap 2D canvas: one rAF loop, DPR capped at 1.5, paused on
  a hidden tab, a single static frame under `prefers-reduced-motion`. `three` was removed on purpose;
  do not reintroduce a WebGL dependency for the background.
- `html, body` use `overflow-x: clip`, not `hidden` - `hidden` turns them into scroll containers and
  silently kills `position: sticky`, which the case film strip depends on.
- `CaseStudy.gallery` holds **real captures only**. Never add a generated or hand-drawn mock of UI
  that does not exist; put sourced technical content in `CaseStudy.details` instead. When a project
  has no capture, the case hero renders the `chain` plate of its data path.
- Icons are rasterised from `web/public/favicon.svg` and `icon-maskable.svg` with `rsvg-convert`
  (`-w 32/180/192/512`). Change the SVG, then regenerate every PNG - do not edit a PNG by hand.
  The mark is a near-black rounded square, faint registration marks and one vermilion trace. It
  carries no letterform - not the omega glyph, not an initial.
- `0mega.pp.ua` and the other server projects are out of scope for this directory.

## Open findings

See `/home/omega/Dev/SECURITY.md` - `### Landing (0mega.pp.ua, VPS 0mega)` checklist and MEDIUM-2 (containers as root, base images not pinned by digest).
