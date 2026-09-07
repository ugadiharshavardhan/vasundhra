import { chromium } from "playwright";
import path from "path";

const ARTIFACT_DIR = "C:\\Users\\U HARSHA VARDHAN\\.gemini\\antigravity-ide\\brain\\14c52053-acfb-4167-ace0-ae54142638c4\\.tempmediaStorage";

async function run() {
  const browser = await chromium.launch({ headless: true, channel: "msedge" });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 }
  });
  const page = await context.newPage();

  console.log("Navigating to home page...");
  await page.goto("http://localhost:3000/", { waitUntil: "networkidle" });
  await page.waitForTimeout(1000);

  // 1. Click Navbar Search Trigger to show floating popover
  const searchBtn = page.locator('header button:has-text("Search")').first();
  if (await searchBtn.isVisible()) {
    console.log("Opening navbar search popover...");
    await searchBtn.click();
    await page.waitForTimeout(400);

    const searchInput = page.locator('input[placeholder*="Search jewellery"]').first();
    if (await searchInput.isVisible()) {
      await searchInput.fill("Polki");
      await page.waitForTimeout(1200);
    }
    await page.screenshot({ path: path.join(ARTIFACT_DIR, "verify_navbar_search_popover.png") });
    console.log("Saved verify_navbar_search_popover.png");
    await page.keyboard.press("Escape");
    await page.waitForTimeout(400);
  }

  // 2. Chatbot Conversation Verification
  console.log("Opening chatbot...");
  const chatBtn = page.locator('button[aria-label*="Concierge"]').first();
  if (await chatBtn.isVisible()) {
    await chatBtn.click();
    await page.waitForTimeout(600);

    const chip = page.locator('button:has-text("Bridal Chokers & Polkies")').first();
    if (await chip.isVisible()) {
      console.log("Clicking Bridal Chokers chip...");
      await chip.click();
      await page.waitForTimeout(3000);
      await page.screenshot({ path: path.join(ARTIFACT_DIR, "verify_chatbot_response.png") });
      console.log("Saved verify_chatbot_response.png");
    }
    await page.locator('button[aria-label="Close dialog"]').first().click();
    await page.waitForTimeout(300);
  }

  // 3. Admin Branches Verification
  console.log("Navigating to admin...");
  await page.goto("http://localhost:3000/admin/login", { waitUntil: "networkidle" });
  await page.fill('input[type="email"]', "admin@vasundharadiamondroof.com");
  await page.fill('input[type="password"]', "admin");
  await page.click('button[type="submit"]');
  await page.waitForTimeout(1500);

  const branchesTab = page.locator('button:has-text("Store Branches")').first();
  if (await branchesTab.isVisible()) {
    console.log("Opening Store Branches in admin...");
    await branchesTab.click();
    await page.waitForTimeout(1200);
    await page.screenshot({ path: path.join(ARTIFACT_DIR, "verify_admin_branches.png") });
    console.log("Saved verify_admin_branches.png");
  }

  await browser.close();
  console.log("All verifications complete!");
}

run().catch(console.error);
