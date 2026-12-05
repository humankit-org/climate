#!/usr/bin/env node
/**
 * perf-check.mjs — guard against the v1 group-click freeze.
 *
 * Usage: npm run build && npx astro preview --port 4321
 *        node scripts/perf-check.mjs [baseUrl]
 *
 * Throttles CPU 4×, clicks the EU segment, and asserts that the synchronous
 * handler and the following frames stay within budget.
 */
import { chromium } from "playwright";

const base = process.argv[2] ?? "http://localhost:4321";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
const cdp = await page.context().newCDPSession(page);
await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });

await page.goto(`${base}/?perf=${Date.now()}#slide-country`, {
  waitUntil: "networkidle",
});
await page.waitForTimeout(500);

const result = await page.evaluate(async () => {
  const path = [...document.querySelectorAll("svg.country-svg .arc.outer")].find(
    (node) => node.querySelector("title")?.textContent === "European Union",
  );
  path?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  await new Promise((resolve) => setTimeout(resolve, 700));

  const frames = [];
  let last = performance.now();
  let stopped = false;
  const tick = (time) => {
    frames.push(time - last);
    last = time;
    if (!stopped) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);

  const button = document.querySelector("[data-group-open]");
  const start = performance.now();
  button?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  const sync = performance.now() - start;

  await new Promise((resolve) => setTimeout(resolve, 1600));
  stopped = true;
  const sorted = frames.slice(2).sort((a, b) => a - b);
  return {
    sync: Math.round(sync),
    frames: sorted.length,
    maxFrame: Math.round(sorted.at(-1) ?? 0),
    p95Frame: Math.round(sorted[Math.floor(sorted.length * 0.95)] ?? 0),
    framesOver50: sorted.filter((value) => value > 50).length,
  };
});

await browser.close();

console.log(
  `group open: sync ${result.sync} ms · p95 ${result.p95Frame} ms · max ${result.maxFrame} ms · >50 ms frames ${result.framesOver50}`,
);

const failures = [];
if (result.sync > 200) failures.push(`sync handler ${result.sync} ms > 200 ms`);
if (result.maxFrame > 80) failures.push(`max frame ${result.maxFrame} ms > 80 ms`);
if (result.framesOver50 > 2) failures.push(`${result.framesOver50} frames over 50 ms`);

if (failures.length) {
  console.error(`FAIL\n- ${failures.join("\n- ")}`);
  process.exit(1);
}
console.log("PASS");
