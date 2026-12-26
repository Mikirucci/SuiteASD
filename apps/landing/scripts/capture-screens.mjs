// Photographs the real SuiteASD web app (demo society "Aquile Volley") for the landing page.
// Needs the screenshot stack running: see scripts/README.md. Output: public/screens/*.webp and src/content/screens.json.
import { chromium } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const WEB = process.env.SHOTS_WEB ?? "http://localhost:3200";
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "public", "screens");
const PASSWORD = "Demo1234!";
const SCALE = 2;

const DESKTOP = { width: 1440, height: 900 };
const PHONE = { width: 390, height: 844 };

// Week of the demo match (Saturday 14 November 2026): the strip starts from "today", so step forward to it.
async function openMatchDay(page) {
  for (let step = 0; step < 4; step += 1) {
    const heading = await page.getByText(/9 – 15 novembre 2026/).count();
    if (heading > 0) break;
    await page.getByRole("button", { name: "Settimana successiva" }).click();
    await page.waitForTimeout(350);
  }
  await page.getByRole("button", { name: /^SAB/i }).first().click();
  await page.getByText("5/12 confermate").waitFor();
}

// `clip` is in CSS pixels of the page; check every crop by eye after the interface changes.
const SHOTS = [
  { name: "hero-calendario", role: "admin", path: "/calendario", viewport: DESKTOP, prepare: openMatchDay, clip: { x: 360, y: 24, width: 976, height: 690 } },
  { name: "scadenze-riepilogo", role: "admin", path: "/scadenze", viewport: DESKTOP, clip: { x: 360, y: 176, width: 976, height: 552 } },
  { name: "classifica", role: "admin", path: "/classifiche", viewport: DESKTOP, clip: { x: 360, y: 340, width: 976, height: 416 } },
  { name: "automazioni", role: "admin", path: "/automazioni", viewport: DESKTOP, clip: { x: 360, y: 210, width: 976, height: 500 } },
  { name: "tesserati", role: "admin", path: "/tesserati", viewport: DESKTOP, clip: { x: 360, y: 176, width: 976, height: 520 } },
  { name: "home-admin", role: "admin", path: "/", viewport: DESKTOP, clip: { x: 360, y: 30, width: 976, height: 450 } },
  { name: "phone-convocazione", role: "atleta", path: "/area-personale/calendario", viewport: PHONE },
  { name: "phone-home", role: "atleta", path: "/area-personale", viewport: PHONE },
  { name: "phone-iscrizione", role: null, path: "/iscrizione/iscrizione-demo-u16", viewport: PHONE },
  // The drawn laptop of the home page has a 16:10 screen: its shots are cut to 976x610 CSS pixels
  { name: "laptop-home", role: "admin", path: "/", viewport: DESKTOP, clip: { x: 360, y: 30, width: 976, height: 610 } },
  { name: "laptop-persone", role: "admin", path: "/tesserati", viewport: DESKTOP, clip: { x: 360, y: 176, width: 976, height: 610 } },
  { name: "laptop-calendario", role: "admin", path: "/calendario", viewport: DESKTOP, prepare: openMatchDay, clip: { x: 360, y: 24, width: 976, height: 610 } },
  { name: "laptop-soldi", role: "admin", path: "/altro/bilancio", viewport: DESKTOP, clip: { x: 360, y: 24, width: 976, height: 610 } },
  { name: "laptop-campionato", role: "admin", path: "/classifiche", viewport: DESKTOP, clip: { x: 360, y: 220, width: 976, height: 610 } },
  { name: "laptop-societa", role: "admin", path: "/altro/trasferte", viewport: DESKTOP, clip: { x: 360, y: 24, width: 976, height: 610 } },
  { name: "laptop-automazioni", role: "admin", path: "/automazioni", viewport: DESKTOP, clip: { x: 360, y: 210, width: 976, height: 610 } },
  { name: "phone-pagamenti", role: "genitore", path: "/area-personale/pagamenti", viewport: PHONE },
  { name: "phone-classifica", role: "atleta", path: "/area-personale/classifica", viewport: PHONE },
  { name: "registrazione", role: null, path: "/registrazione", viewport: { width: 1440, height: 900 }, clip: { x: 800, y: 20, width: 500, height: 880 } },
];

async function signedIn(browser, role, viewport) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: SCALE, locale: "it-IT", timezoneId: "Europe/Rome" });
  const page = await context.newPage();
  if (role) {
    await page.goto(`${WEB}/login`);
    await page.getByLabel("Email").fill(`${role}@aquilevolley.it`);
    await page.getByLabel(/^Password/).fill(PASSWORD);
    await page.getByRole("button", { name: "Accedi" }).click();
    await page.waitForURL((url) => !url.pathname.startsWith("/login"));
  }
  return { context, page };
}

mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
const sizes = {};
try {
  for (const shot of SHOTS) {
    const { context, page } = await signedIn(browser, shot.role, shot.viewport);
    await page.goto(`${WEB}${shot.path}`);
    await page.waitForLoadState("networkidle");
    await shot.prepare?.(page);
    await page.waitForTimeout(1500);
    const png = await page.screenshot({ fullPage: Boolean(shot.clip), clip: shot.clip });
    const { width, height } = shot.clip ?? shot.viewport;
    await sharp(png).webp({ quality: 84, effort: 6 }).toFile(join(OUT, `${shot.name}.webp`));
    sizes[shot.name] = { width: width * SCALE, height: height * SCALE };
    await context.close();
    process.stdout.write(`${shot.name}: ${width * SCALE}x${height * SCALE}\n`);
  }
} finally {
  await browser.close();
}
writeFileSync(join(ROOT, "src", "content", "screens.json"), `${JSON.stringify(sizes, null, 2)}\n`);
