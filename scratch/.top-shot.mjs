import { chromium } from "playwright";
const out = process.argv[2], tag = process.argv[3];
const browser = await chromium.launch({ channel: "msedge" });
for (const [w, h] of [[1440, 900], [390, 844]]) {
  for (const path of ["/jewellery", "/wedding"]) {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    await page.goto("http://localhost:3000" + path, { waitUntil: "networkidle" });
    await page.waitForTimeout(900);
    const m = await page.evaluate(() => { const h1 = document.querySelector("main h1"); const r = h1.getBoundingClientRect(); const hdr = document.querySelector("header").getBoundingClientRect(); return { headerBottom: Math.round(hdr.bottom), titleTop: Math.round(r.top), gap: Math.round(r.top - hdr.bottom) }; });
    console.log(tag, w, path, JSON.stringify(m));
    await page.screenshot({ path: `${out}/${tag}-${path.slice(1)}-${w}.png` });
    await page.close();
  }
}
await browser.close();
