import { chromium } from "playwright";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 1200 }, deviceScaleFactor: 2 });
const bad = [];
page.on("response", r => { if (r.status() >= 400) bad.push(`${r.status()} ${r.url().slice(0,100)}`); });
page.on("pageerror", e => bad.push("PAGEERROR " + e.message.slice(0,140)));
await page.goto("http://localhost:3000", { waitUntil: "load", timeout: 90000 });
const h = await page.evaluate(() => document.body.scrollHeight);
for (let y = 0; y < h; y += 700) { await page.mouse.wheel(0, 700); await page.waitForTimeout(220); }
await page.waitForTimeout(3000);
const broken = await page.evaluate(() => [...document.images]
  .filter(i => i.complete && i.naturalWidth === 0).map(i => (i.currentSrc||i.src).slice(0,110)));
console.log("failures:", bad.length ? bad : "none");
console.log("broken:", broken.length ? broken : "none");
for (const s of ["#collections", "#our-story"]) {
  await page.locator(s).scrollIntoViewIfNeeded(); await page.waitForTimeout(800);
  await page.locator(s).screenshot({ path: `scratch${s.replace("#","-")}.png` });
}
await browser.close();
