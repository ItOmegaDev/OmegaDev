/**
 * Prerender every route from the same component tree the client hydrates.
 *
 * Outputs:
 *   dist/index.html          -> /
 *   dist/work/<id>.html      -> /work/:id
 *
 * Each file gets its own title/description/canonical so share previews and
 * crawlers see the real content before JavaScript runs.
 */
import { build } from 'esbuild';
import { readFile, rm, writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outfile = resolve(root, 'dist-ssr/entry-server.mjs');
const distDir = resolve(root, 'dist');
const SITE = 'https://dev.0mega.pp.ua';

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

const { render, caseRoutes } = await import(pathToFileURL(outfile).href);

const routes = [
  {
    url: '/',
    filename: 'index.html',
    title: 'OMEGA - Software, and everything under it',
    description:
      'OMEGA (ItOmegaDev) - independent engineer. Backend systems in Go and Node.js, interfaces in React, and the self-hosted infrastructure underneath: Docker, TLS, reverse proxies, Linux.',
  },
  {
    url: '/404',
    filename: '404.html',
    title: '404 - Omega',
    description: 'Page not found.',
    noindex: true,
  },
  ...caseRoutes.map((item) => ({
    url: `/work/${item.id}`,
    filename: `work/${item.id}.html`,
    title: `${item.name} - case study - Omega`,
    description: item.summary,
  })),
];

const template = await readFile(resolve(distDir, 'index.html'), 'utf8');
const placeholder = '<div id="root"></div>';

if (!template.includes(placeholder)) {
  throw new Error(`prerender: ${placeholder} not found in dist/index.html`);
}

function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function setMeta(html, route) {
  const title = escapeHtml(route.title);
  const description = escapeHtml(route.description);
  const url = `${SITE}${route.url === '/' ? '/' : route.url}`;

  let next = html
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${title}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
      `<meta name="description" content="${description}" />`,
    )
    .replace(/<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${url}" />`)
    .replace(/<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${url}" />`)
    .replace(
      /<meta property="og:title" content="[^"]*" \/>/,
      `<meta property="og:title" content="${title}" />`,
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:description" content="${description}" />`,
    )
    .replace(/<meta name="twitter:title" content="[^"]*" \/>/, `<meta name="twitter:title" content="${title}" />`)
    .replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/>/,
      `<meta name="twitter:description" content="${description}" />`,
    )
    .replace(
      '<meta name="color-scheme" content="dark light" />',
      '<meta name="color-scheme" content="dark light" />\n    <meta name="prerendered" content="true" />',
    );

  if (route.noindex) {
    next = next.replace(
      '<meta name="prerendered" content="true" />',
      '<meta name="prerendered" content="true" />\n    <meta name="robots" content="noindex" />',
    );
  }

  return next;
}

await mkdir(resolve(distDir, 'work'), { recursive: true });

for (const route of routes) {
  const markup = await render(route.url);
  if (!markup) {
    throw new Error(`prerender: empty markup for ${route.url}`);
  }
  let html = template.replace(placeholder, `<div id="root">${markup}</div>`);
  html = setMeta(html, route);
  await writeFile(resolve(distDir, route.filename), html, 'utf8');
  console.log(`prerender: ${route.filename} ${(html.length / 1024).toFixed(1)} kB`);
}

await rm(resolve(root, 'dist-ssr'), { recursive: true, force: true });
