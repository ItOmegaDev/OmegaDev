/**
 * Generate static HTML for case study pages (/work/:id).
 *
 * Uses a minimal React component (CasePageShell) for SEO content,
 * without any client-side interactivity or Router hooks.
 * Output: dist/work/:id.html
 */
import { build } from 'esbuild';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const scriptDir = dirname(fileURLToPath(import.meta.url));
const webDir = resolve(scriptDir, '..');
const root = resolve(webDir, '..');
const outfile = resolve(root, 'dist-ssr/case-shell.mjs');
const distDir = resolve(webDir, 'dist'); // write to web/dist so COPY --from=web picks it up

await build({
  entryPoints: [resolve(webDir, 'src/case-shell.tsx')],
  outfile,
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node20',
  jsx: 'automatic',
  logLevel: 'warning',
  // Don't externalize react — bundle it so the output works standalone
  external: ['react-dom/server'],
});

const { renderToString } = await import('react-dom/server');
const React = await import('react');
const { CasePageShell } = await import(pathToFileURL(outfile).href);

const projects = [
  'omegaproxy',
  'discordauth',
  'adminmc',
  'omegamc',
];

const template = await readFile(resolve(webDir, 'index.html'), 'utf8');
const placeholder = '<div id="root"></div>';

if (!template.includes(placeholder)) {
  throw new Error(`generate-case-pages: placeholder not found in dist/index.html`);
}

await mkdir(resolve(distDir, 'work'), { recursive: true });

for (const id of projects) {
  const markup = renderToString(React.createElement(CasePageShell, { id }));
  let html = template.replace(placeholder, `<div id="root">${markup}</div>`);
  html = html.replace('<script>window.__PRERENDERED__ = true;</script>', '');
  html = html.replace('<meta name="color-scheme" content="dark light" />', '<meta name="color-scheme" content="dark light" />\n    <meta name="prerendered" content="true" />');
  const outPath = resolve(distDir, 'work', `${id}.html`);
  await writeFile(outPath, html, 'utf8');
  console.log(`generated: work/${id}.html`);
}

await import('node:fs/promises').then(fs => fs.rm(resolve(root, 'dist-ssr'), { recursive: true, force: true }));