# Landing (portfolio)

Inherits all global rules from `~/.config/opencode/AGENTS.md`.

- **Live:** https://dev.0mega.pp.ua (new cinematic build, `landing-dev`)
- **Legacy:** https://0mega.pp.ua (previous terminal build, `omegadev` - leave it working)
- **Repo:** `ItOmegaDev/OmegaDev` (renamed from `omega-landing-terminal` on 2026-12-02; GitHub keeps redirects
  from the old name). Directory is still `Landing`, so repo name and directory name differ - do not guess.
- **Structure:** `api/` (Node/Express), `web/` (React 19 + Vite + Three.js, prerendered at build), `docker-compose.yml`, `Dockerfile`, `deploy/`.
- `SECURITY-NOTES.local.md` is machine-local - do not commit it, do not quote it in chat.

## Stack

React 19 + TypeScript + Vite, raw `three` for the fixed WebGL scene, hand-written CSS tokens.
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
- The 3D scene must stay lazy-loaded and respect `prefers-reduced-motion`. Do not turn it into a blocking import.
- `0mega.pp.ua` and the other server projects are out of scope for this directory.

## Open findings

See `/home/omega/Dev/SECURITY.md` - `### Landing (0mega.pp.ua, VPS 0mega)` checklist and MEDIUM-2 (containers as root, base images not pinned by digest).
