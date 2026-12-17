#!/usr/bin/env node
/**
 * screenshot.mjs — visual verification for the v2 full-screen deck.
 *
 * Requires playwright + chromium installed, and the built site served:
 *   npm run build && npx astro preview --port 4321
 *
 * Usage: node scripts/screenshot.mjs [baseUrl] [outDir]
 */
import { chromium } from "playwright";
import fs from "node:fs";

const base = process.argv[2] ?? "http://localhost:4321";
const out =
  process.argv[3] ??
  `${process.env.TEMP ?? process.env.TMPDIR ?? "/tmp"}/opencode/climate-shots`;
fs.mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });

const go = async (id) => {
  await page.goto(`${base}/?shot=${Date.now()}#slide-${id}`, {
    waitUntil: "networkidle",
  });
  await page.waitForTimeout(650);
};

const clickArc = async (label) => {
  await page.evaluate((label) => {
    const path = [...document.querySelectorAll("svg.country-svg .arc.outer")].find(
      (node) => node.querySelector("title")?.textContent === label,
    );
    path?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  }, label);
  await page.waitForTimeout(550);
};

for (const id of ["country", "sector", "science", "stats"]) {
  await go(id);
  await page.screenshot({ path: `${out}/${id}.png` });
  console.log("shot", id);
}

await go("sector");
await page.locator("[data-sector-root] .sector-row").first().click();
await page.waitForTimeout(350);
await page.screenshot({ path: `${out}/sector-detail.png` });

await go("country");
await page.locator("[data-open-table]").click();
await page.waitForTimeout(250);
await page.screenshot({ path: `${out}/all-countries.png` });
await page.keyboard.press("Escape");
await page.waitForTimeout(200);

await go("country");
await clickArc("China");
await page.locator('[data-mix-tab="1"]').click();
await page.waitForTimeout(900);
await page.screenshot({ path: `${out}/country-china-fuel.png` });

await go("country");
await clickArc("European Union");
await page.screenshot({ path: `${out}/country-eu-selected.png` });
await page.locator("[data-group-open]").click();
await page.waitForTimeout(1200);
await page.screenshot({ path: `${out}/country-eu.png` });

await go("country");
await clickArc("European Union");
await page.locator("[data-group-open]").click();
await page.waitForTimeout(1200);
await clickArc("Bulgaria");
await page.waitForTimeout(550);
await page.screenshot({ path: `${out}/country-eu-member.png` });

await go("country");
await clickArc("Rest of world");
await page.locator("[data-group-open]").click();
await page.waitForTimeout(1200);
await page.screenshot({ path: `${out}/country-rest.png` });

await go("country");
await page.locator('[data-mode="consumed"]').click();
await page.waitForTimeout(450);
await page.screenshot({ path: `${out}/country-consumed.png` });

await go("science");
for (const id of ["temperature", "source", "gas", "cumulative"]) {
  await page.locator(`[data-science-panel="${id}"]`).click({ position: { x: 20, y: 20 } });
  await page.waitForTimeout(450);
  await page.screenshot({ path: `${out}/science-${id}.png` });
  if (id === "cumulative") {
    await page.locator("[data-cumulative-explorer] .ce-row").first().click();
    await page.waitForTimeout(300);
    await page.screenshot({ path: `${out}/science-cumulative-country.png` });
    await page.locator('[data-cumulative-explorer] .arc.outer[data-id="EU"]').dispatchEvent("click");
    await page.waitForTimeout(350);
    await page.screenshot({ path: `${out}/science-cumulative-eu-selected.png` });
    await page.locator("[data-ce-open]").click();
    await page.waitForTimeout(1200);
    await page.screenshot({ path: `${out}/science-cumulative-eu.png` });
    await page.locator('[data-cumulative-explorer] .arc.outer[data-id="bulgaria"]').dispatchEvent("click");
    await page.waitForTimeout(350);
    await page.screenshot({ path: `${out}/science-cumulative-eu-member.png` });
    await page.locator("[data-ce-back]:visible").click();
    await page.waitForTimeout(600);
    await page.locator("[data-ce-back]:visible").click();
    await page.waitForTimeout(600);
    await page.locator('[data-cumulative-explorer] .arc.outer[data-id="ROW"]').dispatchEvent("click");
    await page.waitForTimeout(350);
    await page.locator("[data-ce-open]").click();
    await page.waitForTimeout(1200);
    await page.screenshot({ path: `${out}/science-cumulative-row.png` });
  }
  await page.keyboard.press("Escape");
  await page.waitForTimeout(200);
}

await go("stats");
await page.locator('[data-fact="emitted"]').click();
await page.waitForTimeout(250);
await page.screenshot({ path: `${out}/stats-co2.png` });

await page.setViewportSize({ width: 390, height: 844 });
await go("country");
await page.screenshot({ path: `${out}/mobile-country.png` });
await go("science");
await page.screenshot({ path: `${out}/mobile-science.png` });
await go("stats");
await page.screenshot({ path: `${out}/mobile-stats.png` });

await page.setViewportSize({ width: 1600, height: 1000 });
await page.goto(`${base}/about`, { waitUntil: "networkidle" });
await page.waitForTimeout(300);
await page.screenshot({ path: `${out}/about.png` });

await browser.close();
console.log(`done → ${out}`);
