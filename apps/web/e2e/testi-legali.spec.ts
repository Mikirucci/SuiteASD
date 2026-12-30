import { expect, test, type Page } from "@playwright/test";
import { auditAccessibility } from "./support/axe";
import { mockApi, seedStoredSession } from "./support/mock-api";
import { routeApi } from "./support/route-api";

const PRIVACY = {
  slug: "privacy",
  title: "Informativa privacy",
  version: "1.2",
  publishedOn: "2026-12-12",
  requirement: "ACKNOWLEDGE",
  current: true,
  body: "Informativa data da **Aquile Volley**.\n\n# Parte comune\n\n## 1. Chi è il titolare\n\n| Dato | Perché | Per quanto tempo |\n| --- | --- | --- |\n| Certificato medico | Idoneità sportiva | Fino alla scadenza |\n",
};

async function overflowOf(page: Page): Promise<number> {
  return page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
}

test.describe("testi legali", () => {
  test("anyone reads the privacy notice of the society, also on a 320px phone", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await mockApi(page);
    await routeApi(page, { permissions: [] }, ({ method, path }) => {
      if (`${method} ${path}` === "GET /legal/pages/privacy") return { body: PRIVACY };
      if (`${method} ${path}` === "GET /legal/pages/privacy/versions") return { body: [{ version: "1.2", publishedOn: "2026-12-12", current: true }] };
      return undefined;
    });
    await page.goto("/privacy?iscrizione=CODICE");
    await expect(page.getByRole("heading", { level: 1, name: "Informativa privacy" })).toBeVisible();
    await expect(page.getByRole("cell", { name: "Certificato medico" })).toBeVisible();
    expect(await auditAccessibility(page)).toEqual([]);
    expect(await overflowOf(page)).toBeLessThanOrEqual(0);
  });

  test("a new version is confirmed from the notice on top of the app", async ({ page }) => {
    await mockApi(page);
    let pending = [{ slug: "privacy", title: "Informativa privacy", version: "1.2", requirement: "ACKNOWLEDGE" }];
    const api = await routeApi(page, { permissions: ["legal:acceptOwn"] }, ({ method, path }) => {
      if (`${method} ${path}` === "GET /legal/acceptances/pending") return { body: pending };
      if (`${method} ${path}` === "POST /legal/acceptances") {
        pending = [];
        return { status: 201, body: [] };
      }
      return undefined;
    });
    await seedStoredSession(page);
    await page.goto("/");
    await page.getByRole("button", { name: "Leggi e conferma" }).click();
    const dialog = page.getByRole("dialog", { name: "Testi da confermare" });
    expect(await auditAccessibility(page)).toEqual([]);
    await dialog.getByRole("checkbox").check();
    await dialog.getByRole("button", { name: "Conferma" }).click();
    await expect(page.getByRole("region", { name: "Testi legali da confermare" })).toHaveCount(0);
    expect(api.bodies.get("POST /legal/acceptances")).toEqual({ documents: [{ slug: "privacy", version: "1.2" }], specificClausesApproved: false });
  });
});
