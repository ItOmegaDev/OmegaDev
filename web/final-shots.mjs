import { chromium } from 'playwright-core';
const exe = '/home/omega/.cache/ms-playwright/chromium-1259/chrome-linux64/chrome';
const b = await chromium.launch({ executablePath: exe, args: ['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'] });

const base = 'https://dev.0mega.pp.ua/';
const out = '/home/omega/Dev/own/Landing/docs/screenshots';

const pages = [
  { name: 'home', url: base, scroll: null },
  { name: 'work', url: base, scroll: '#work' },
  { name: 'system', url: base, scroll: '#system' },
  { name: 'services', url: base, scroll: '#services' },
  { name: 'about', url: base, scroll: '#about' },
  { name: 'cv', url: base, scroll: '#cv' },
  { name: 'contact', url: base, scroll: '#contact' },
  { name: 'omegaproxy', url: 'https://dev.0mega.pp.ua/work/omegaproxy', scroll: null },
  { name: 'discordauth', url: 'https://dev.0mega.pp.ua/work/discordauth', scroll: null },
  { name: 'adminmc', url: 'https://dev.0mega.pp.ua/work/adminmc', scroll: null },
  { name: 'omegamc', url: 'https://dev.0mega.pp.ua/work/omegamc', scroll: null },
];

const viewports = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile', width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
];

const allErrors = [];

for (const viewport of viewports) {
  for (const page of pages) {
    const p = await b.newPage({ viewport, ...(viewport.deviceScaleFactor && { deviceScaleFactor: viewport.deviceScaleFactor, isMobile: viewport.isMobile, hasTouch: viewport.hasTouch }) });
    const errors = [];
    p.on('pageerror', e => errors.push(`[${page.name}/${viewport.name}] ${e.message}`));
    p.on('console', m => m.type()==='error' && !m.text().includes('500') && !m.text().includes('CSP') && errors.push(`[${page.name}/${viewport.name}] console: ${m.text()}`));
    try {
      await p.goto(page.url, { waitUntil: 'networkidle', timeout: 30000 });
      await p.waitForTimeout(2000);
      if (page.scroll) {
        await p.evaluate((sel) => document.querySelector(sel)?.scrollIntoView(), page.scroll);
        await p.waitForTimeout(1000);
      }
      const overflow = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      if (overflow > 1) errors.push(`[${page.name}/${viewport.name}] horizontal overflow: ${overflow}px`);
      await p.screenshot({ path: `${out}/${page.name}-${viewport.name}.png` });
    } catch (e) {
      errors.push(`[${page.name}/${viewport.name}] navigation error: ${e.message}`);
    }
    allErrors.push(...errors);
    await p.close();
  }
}

console.log(JSON.stringify({ errors: allErrors }));
await b.close();
