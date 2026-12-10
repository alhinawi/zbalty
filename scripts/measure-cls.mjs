#!/usr/bin/env node
// Measures the flash and the text jump on a throttled load.
//
//   node scripts/measure-cls.mjs [url] [profile]
//
//   url      default https://zbalty.pages.dev/
//   profile  slow3g (default) | fast3g | none
//
// What it reports, for a phone-sized viewport with a throttled network and a 4x
// CPU slowdown:
//   cls        total layout shift (Cumulative Layout Shift, no recent input)
//   shifts     the individual shifts, with the element that moved
//   hero       the h1 box at DOMContentLoaded, at load, and 2.5s later, plus its
//              width. A different width means the font swapped after paint,
//              which is the text jump; a different top or height means something
//              above it moved.
//
// It exits 1 when CLS is above zero, so it can gate a deploy. If a browser is
// missing, run: npx playwright install chromium
import { chromium } from 'playwright';

const url = process.argv[2] || 'https://zbalty.pages.dev/';
const profileName = process.argv[3] || 'slow3g';

const PROFILES = {
  slow3g: { latency: 400, downloadThroughput: (400 * 1024) / 8, uploadThroughput: (400 * 1024) / 8 },
  fast3g: { latency: 150, downloadThroughput: (1600 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 },
  none: null,
};

const profile = PROFILES[profileName];
if (profile === undefined) {
  console.error(`unknown profile ${profileName}, use one of ${Object.keys(PROFILES).join(', ')}`);
  process.exit(2);
}

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
  deviceScaleFactor: 3,
});
const page = await context.newPage();
const cdp = await context.newCDPSession(page);

if (profile) {
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, ...profile });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
}

await page.addInitScript(() => {
  window.__cls = 0;
  window.__shifts = [];
  window.__hero = [];
  const box = (when) => {
    const h = document.querySelector('h1');
    if (!h) return;
    const r = h.getBoundingClientRect();
    window.__hero.push({
      when,
      top: Math.round(r.top),
      height: Math.round(r.height),
      width: Math.round(r.width),
    });
  };
  new PerformanceObserver((list) => {
    for (const e of list.getEntries()) {
      if (e.hadRecentInput) continue;
      window.__cls += e.value;
      window.__shifts.push({
        value: Math.round(e.value * 10000) / 10000,
        at: Math.round(e.startTime),
        moved: (e.sources || []).map((s) => {
          const n = s.node;
          if (!n) return 'unknown';
          const cls = n.className && typeof n.className === 'string' ? `.${n.className.split(' ')[0]}` : '';
          return `${n.nodeName.toLowerCase()}${cls}`;
        }),
      });
    }
  }).observe({ type: 'layout-shift', buffered: true });
  document.addEventListener('DOMContentLoaded', () => box('domcontentloaded'));
  window.addEventListener('load', () => box('load'));
});

await page.goto(url, { waitUntil: 'load', timeout: 90000 });
await page.waitForTimeout(2500);

const later = await page.evaluate(() => {
  const h = document.querySelector('h1');
  if (!h) return null;
  const r = h.getBoundingClientRect();
  return { when: 'after', top: Math.round(r.top), height: Math.round(r.height), width: Math.round(r.width) };
});

const result = await page.evaluate(() => ({ cls: window.__cls, shifts: window.__shifts, hero: window.__hero }));
if (later) result.hero.push(later);

const cls = Math.round(result.cls * 10000) / 10000;
const report = {
  url,
  profile: profileName,
  cls,
  shiftCount: result.shifts.length,
  shifts: result.shifts.slice(0, 6),
  hero: result.hero,
};
console.log(JSON.stringify(report, null, 2));

await browser.close();
process.exit(cls > 0 ? 1 : 0);
