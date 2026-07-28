#!/usr/bin/env node
/**
 * screenshot.mjs — visual verification for the slide UI (dev tool, optional).
 *
 * Requires: playwright + a chromium browser installed
 *   (npm i -D playwright && npx playwright install chromium)
 * and the built site being served, e.g.:
 *   npm run build && npx astro preview --port 4321
 *
 * Usage: node scripts/screenshot.mjs [baseUrl] [outDir]
 * Captures every slide plus key interaction states into outDir.
 */
import { chromium } from 'playwright';

const base = process.argv[2] ?? 'http://localhost:4321';
const out = process.argv[3] ?? '/tmp/climate-shots';

const slides = ['country', 'sector', 'sources', 'temperature', 'stats', 'cumulative'];

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });

const clickSeg = (label, ring = 0) =>
  page.evaluate(([l, r]) => {
    const segs = [...document.querySelectorAll(`svg.mainview .ring[data-ring="${r}"] .seg`)];
    const el = segs.find((s) => s.dataset.label === l);
    el?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    return !!el;
  }, [label, ring]);

const hoverSeg = (label, ring = 0) =>
  page.evaluate(([l, r]) => {
    const segs = [...document.querySelectorAll(`svg.mainview .ring[data-ring="${r}"] .seg`)];
    const el = segs.find((s) => s.dataset.label === l);
    el?.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
    return !!el;
  }, [label, ring]);

for (const s of slides) {
  await page.goto(`${base}/#slide-${s}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${out}/${s}.png` });
  console.log('shot', s);
}

// interaction states on the country slide
await page.goto(`${base}/#slide-country`, { waitUntil: 'networkidle' });
await page.waitForTimeout(600);

await hoverSeg('United States');
await page.waitForTimeout(300);
await page.screenshot({ path: `${out}/country-hover-us.png` });
console.log('shot country-hover-us');

await clickSeg('United States');
await page.waitForTimeout(1000);
await clickSeg('China');
await page.waitForTimeout(1000);
await page.screenshot({ path: `${out}/country-zoom-china.png` });
console.log('shot country-zoom-china');

await clickSeg('China'); // unzoom
await page.waitForTimeout(900);

await page.locator('.zh-toggle button[data-zhmode="consumed"]').click();
await page.waitForTimeout(1200);
await page.screenshot({ path: `${out}/country-consumption.png` });
console.log('shot country-consumption');
await page.locator('.zh-toggle button[data-zhmode="produced"]').click();
await page.waitForTimeout(900);

await clickSeg('European Union');
await page.waitForTimeout(1000);
await page.screenshot({ path: `${out}/country-zoom-eu.png` });
console.log('shot country-zoom-eu');
await clickSeg('European Union');
await page.waitForTimeout(800);

await clickSeg('Rest of world');
await page.waitForTimeout(1000);
await page.screenshot({ path: `${out}/country-zoom-rest.png` });
console.log('shot country-zoom-rest');

await page.goto(`${base}/about`, { waitUntil: 'networkidle' });
await page.waitForTimeout(400);
await page.screenshot({ path: `${out}/about.png`, fullPage: true });
console.log('shot about');

await page.setViewportSize({ width: 390, height: 844 });
await page.goto(`${base}/#slide-country`, { waitUntil: 'networkidle' });
await page.waitForTimeout(700);
await page.screenshot({ path: `${out}/mobile-country.png` });
console.log('shot mobile-country');

await browser.close();
console.log(`done → ${out}`);
