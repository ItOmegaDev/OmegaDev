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

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outfile = resolve(root, 'dist-ssr/case-shell.mjs');
const distDir = resolve(root, 'dist');

await build({
  entryPoints: [resolve(root, 'src/case-shell.tsx')],
  outfile,
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node20',
  jsx: 'automatic',
  logLevel: 'warning',
  external: ['react', 'react-dom', 'react-dom/server', 'react/jsx-runtime'],
});

const { renderToString } = await import('react-dom/server');
const { CasePageShell } = await import(pathToFileURL(outfile).href);

const projects = [
  'omegaproxy',
  'discordauth',
  'adminmc',
  'omegamc',
];

const template = await readFile(resolve(distDir, 'index.html'), 'utf8');
const placeholder = '<div id="root"></div>';

if (!template.includes(placeholder)) {
  throw new Error(`generate-case-pages: placeholder not found in dist/index.html`);
}

await mkdir(resolve(distDir, 'work'), { recursive: true });

for (const id of projects) {
  const markup = renderToString(<CasePageShell id={id} />);
  let html = template.replace('<div id="root"></div>', `<div id="root">${markup}</div>`);
  html = html.replace('<script>window.__PRERENDERED__ = true;</script>', '');
  html = html.replace('<meta name="color-scheme" content="dark light" />', '<meta name="color-scheme" content="dark light" />\n    <meta name="prerendered" content="true" />');
  const outPath = resolve(distDir, 'work', `${id}.html`);
  await writeFile(outPath, html, 'utf8');
  console.log(`generated: work/${id}.html`);
}

await import('node:fs/promises').then(fs => fs.rm(resolve(root, 'dist-ssr'), { recursive: true, force: true }));