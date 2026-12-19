import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import rateLimit from 'express-rate-limit';
import { existsSync } from 'node:fs';

import {
  bumpCounter,
  connect,
  disconnect,
  isConnected,
  readCounter,
  readProfile,
  seedProfile,
} from './db.js';
import { loadProfileFile } from './profileFile.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(__dirname, '..', 'public');
const PORT = Number(process.env.PORT ?? 3000);
const MONGO_URL = process.env.MONGO_URL ?? '';

const VIEW_WINDOW_MS = 6 * 60 * 60 * 1000;
const VIEW_CACHE_LIMIT = 5000;

/** Loaded at boot; keeps the API useful when MongoDB is unreachable. */
let fallbackProfile = {};

/** ip -> timestamp of the last counted visit. Bounded to keep memory flat. */
const countedViews = new Map();

function shouldCountView(ip) {
  const now = Date.now();
  const last = countedViews.get(ip);
  if (last && now - last < VIEW_WINDOW_MS) return false;

  if (countedViews.size >= VIEW_CACHE_LIMIT) {
    for (const [key, stamp] of countedViews) {
      if (now - stamp >= VIEW_WINDOW_MS) countedViews.delete(key);
    }
    if (countedViews.size >= VIEW_CACHE_LIMIT) countedViews.clear();
  }

  countedViews.set(ip, now);
  return true;
}

const app = express();

app.disable('x-powered-by');

// Behind Caddy: required so rate limiting and logs see the real client IP.
if (process.env.TRUST_PROXY === '1') {
  app.set('trust proxy', 1);
}

app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-Frame-Options', 'DENY');
  next();
});

const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 90,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'too_many_requests' },
});

app.get('/api/health', async (_req, res) => {
  res.json({ status: 'ok', db: isConnected() ? 'up' : 'down' });
});

app.get('/api/profile', apiLimiter, async (req, res, next) => {
  try {
    const document = (await readProfile()) ?? fallbackProfile;
    let views = null;

    if (shouldCountView(req.ip)) {
      views = await bumpCounter('visits');
    }

    res.setHeader('Cache-Control', 'public, max-age=60');
    res.json({ ...document, views: views ?? (await readCounter('visits')) });
  } catch (error) {
    next(error);
  }
});

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'not_found' });
});

const CASE_ID = /^[a-z0-9][a-z0-9-]{0,63}$/;
/** Slugs published before a project rename; 301 keeps inbound links working. */
const LEGACY_CASES = new Map([['omegaproxy', 'signalgate']]);
const notFoundPage = path.join(PUBLIC_DIR, '404.html');
const indexPage = path.join(PUBLIC_DIR, 'index.html');

function sendHtml(res, file, status = 200) {
  res.status(status);
  res.setHeader('Cache-Control', 'no-cache, must-revalidate');
  res.sendFile(file);
}

function sendNotFound(res) {
  if (existsSync(notFoundPage)) {
    sendHtml(res, notFoundPage, 404);
    return;
  }
  res.status(404).setHeader('Content-Type', 'text/html; charset=utf-8');
  res.end('<!doctype html><title>404</title><h1>404</h1>');
}

app.get('/', (_req, res) => {
  sendHtml(res, indexPage);
});

// Prerendered case pages live at /work/<id>.html and are served on the clean
// URL. This must stay before express.static: a sibling /work/<id>/ asset folder
// would otherwise trigger a directory redirect to /work/<id>/.
app.get(['/work/:id', '/work/:id.html'], (req, res) => {
  const id = req.params.id.replace(/\.html$/, '');
  if (!CASE_ID.test(id)) {
    sendNotFound(res);
    return;
  }
  const renamed = LEGACY_CASES.get(id);
  if (renamed) {
    res.redirect(301, `/work/${renamed}`);
    return;
  }
  const file = path.join(PUBLIC_DIR, 'work', `${id}.html`);
  if (existsSync(file)) {
    sendHtml(res, file);
    return;
  }
  sendNotFound(res);
});

// Static assets: hashed files are immutable; HTML is always revalidated.
app.use(
  express.static(PUBLIC_DIR, {
    index: false,
    redirect: false,
    setHeaders(res, filePath) {
      if (filePath.includes(`${path.sep}assets${path.sep}`)) {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      }
    },
  }),
);

// Everything else is the prerendered 404 page (status 404), never the home
// markup - a mismatched shell would fail hydration on unknown URLs.
app.get('*', (_req, res) => {
  sendNotFound(res);
});

// Never leak stack traces or driver details to the client.
app.use((error, _req, res, _next) => {
  console.error('[api]', error?.message ?? error);
  if (res.headersSent) return;
  res.status(500).json({ error: 'internal_error' });
});

const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`[http] listening on :${PORT}`);
});

async function bootstrap() {
  fallbackProfile = await loadProfileFile();
  const ok = await connect(MONGO_URL);
  if (ok) {
    await seedProfile(fallbackProfile);
  }
}

bootstrap().catch((error) => {
  console.error('[boot]', error.message);
});

for (const signal of ['SIGTERM', 'SIGINT']) {
  process.on(signal, () => {
    console.log(`[http] ${signal} received, shutting down`);
    server.close(async () => {
      await disconnect().catch(() => {});
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10_000).unref();
  });
}
