import type { Page } from "@playwright/test";
import { GUIDES } from "../../src/content/guides";

export const SITE = "https://suiteasd.example";
export const APP = "https://app.suiteasd.example";

export const ROUTES: readonly string[] = ["/", "/funzionalita", "/prezzi", "/guide", ...GUIDES.map((guide) => `/guide/${guide.slug}`)];

/** Scrolls through the whole page so that every block revealed on scroll has appeared. */
export async function revealEverything(page: Page): Promise<void> {
  const height = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y < height; y += 400) {
    await page.evaluate((top) => window.scrollTo(0, top), y);
    await page.waitForTimeout(80);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(1500);
}
