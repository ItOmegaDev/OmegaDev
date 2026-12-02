/**
 * Prerender the home page into dist/index.html.
 *
 * There is exactly one route, so instead of pulling in a full SSG framework
 * we bundle the app for Node with esbuild, render it to a string and replace
 * the root placeholder in the built HTML. No client code changes, no runtime
 * dependency, and the edge CSP stays as strict as it is now.
 */
import { build } from 'esbuild';
import { readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outfile = resolve(root, 'dist-ssr/entry-server.mjs');
const indexPath = resolve(root, 'dist/index.html');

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
const markup = render();
const template = await readFile(indexPath, 'utf8');
const placeholder = '<div id="root"></div>';

if (!template.includes(placeholder)) {
  throw new Error(`prerender: ${placeholder} not found in dist/index.html`);
}

const html = template.replace(placeholder, `<div id="root">${markup}</div>`);
await writeFile(indexPath, html, 'utf8');
await rm(resolve(root, 'dist-ssr'), { recursive: true, force: true });

console.log(`prerender: index.html ${(html.length / 1024).toFixed(1)} kB`);
