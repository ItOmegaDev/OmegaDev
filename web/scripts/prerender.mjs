/**
 * Prerender all routes into static HTML files.
 *
 * Routes: /, /work/omegaproxy, /work/discordauth, /work/adminmc, /work/omegamc
 * Each route gets its own HTML file for SEO and edge CSP compatibility.
 */
import { build } from 'esbuild';
import { readFile, rm, writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outfile = resolve(root, 'dist-ssr/entry-server.mjs');
const distDir = resolve(root, 'dist');

await build({
  entryPoints: [resolve(root, 'src/entry-server.tsx')],
  outfile,
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node20',
  jsx: 'automatic',
  logLevel: 'warning',
  external: ['react', 'react-dom', 'react-dom/server', 'react/jsx-runtime'],
});

const { render } = await import(pathToFileURL(outfile).href);

const routes = [
  { url: '/', filename: 'index.html' },
  { url: '/work/omegaproxy', filename: 'work/omegaproxy.html' },
  { url: '/work/discordauth', filename: 'work/discordauth.html' },
  { url: '/work/adminmc', filename: 'work/adminmc.html' },
  { url: '/work/omegamc', filename: 'work/omegamc.html' },
];

// Read the base template once
const template = await readFile(resolve(distDir, 'index.html'), 'utf8');
const placeholder = '<div id="root"></div>';

if (!template.includes(placeholder)) {
  throw new Error(`prerender: ${placeholder} not found in dist/index.html`);
}

// Ensure work directory exists
await mkdir(resolve(distDir, 'work'), { recursive: true });

for (const route of routes) {
  const markup = await render(route.url);
  let html = template.replace(placeholder, `<div id="root">${markup}</div>`);
  // Remove old inline prerender script if present
  html = html.replace('<script>window.__PRERENDERED__ = true;</script>', '');
  // Inject prerender marker via meta tag (CSP-safe)
  html = html.replace('<meta name="color-scheme" content="dark light" />', '<meta name="color-scheme" content="dark light" />\n    <meta name="prerendered" content="true" />');
  const outPath = resolve(distDir, route.filename);
  await writeFile(outPath, html, 'utf8');
  console.log(`prerender: ${route.filename} ${(html.length / 1024).toFixed(1)} kB`);
}

await rm(resolve(root, 'dist-ssr'), { recursive: true, force: true });