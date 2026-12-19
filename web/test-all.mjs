import { chromium } from 'playwright-core';
const exe = '/home/omega/.cache/ms-playwright/chromium-1259/chrome-linux64/chrome';
const b = await chromium.launch({ executablePath: exe, args: ['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'] });

const urls = [
  { name: 'home', url: 'http://localhost:4173/' },
  { name: 'signalgate', url: 'http://localhost:4173/work/signalgate' },
  { name: 'discordauth', url: 'http://localhost:4173/work/discordauth' },
  { name: 'adminmc', url: 'http://localhost:4173/work/adminmc' },
  { name: 'omegamc', url: 'http://localhost:4173/work/omegamc' },
];

const viewports = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile', width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
];

const allErrors = [];

for (const viewport of viewports) {
  for (const { name, url } of urls) {
    const page = await b.newPage({ viewport, ...(viewport.deviceScaleFactor && { deviceScaleFactor: viewport.deviceScaleFactor, isMobile: viewport.isMobile, hasTouch: viewport.hasTouch }) });
    const errors = [];
    page.on('pageerror', e => errors.push(`[${name}/${viewport.name}] ${e.message}`));
    page.on('console', m => m.type()==='error' && !m.text().includes('500') && errors.push(`[${name}/${viewport.name}] console: ${m.text()}`));
    try {
      await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
      await page.waitForTimeout(2000);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      if (overflow > 1) errors.push(`[${name}/${viewport.name}] horizontal overflow: ${overflow}px`);
      await page.screenshot({ path: `/tmp/opencode/audit/${name}-${viewport.name}.png` });
    } catch (e) {
      errors.push(`[${name}/${viewport.name}] navigation error: ${e.message}`);
    }
    allErrors.push(...errors);
    await page.close();
  }
}

console.log(JSON.stringify({ errors: allErrors }));
await b.close();
