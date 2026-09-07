import { chromium } from "playwright";
import path from "path";

const ARTIFACT_DIR = "C:\\Users\\U HARSHA VARDHAN\\.gemini\\antigravity-ide\brain\\14c52053-acfb-4167-ace0-ae54142638c4\\.tempmediaStorage";

async function run() {
  const browser = await chromium.launch({ headless: true, channel: "msedge" });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

  await page.goto("http://localhost:3000/jewellery", { waitUntil: "networkidle" });
  await page.waitForTimeout(1000);

  // Click Search Button in header
  const searchBtn = page.locator('header button[aria-label="Search jewellery collection"]').first();
  await searchBtn.click();
  await page.waitForTimeout(600);

  // Type in popover
  const input = page.locator('header input[placeholder*="Search jewellery"]').first();
  await input.fill("Polki");
  await page.waitForTimeout(1000);

  await page.screenshot({ path: path.join(ARTIFACT_DIR, "verify_navbar_search_popover.png") });
  console.log("Captured verify_navbar_search_popover.png");
  await browser.close();
}

run().catch(console.error);
