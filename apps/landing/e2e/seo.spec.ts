import { expect, test } from "@playwright/test";
import { GUIDES } from "../src/content/guides";
import { ROUTES, SITE } from "./support/pages";

for (const route of ROUTES) {
  test.describe(`SEO di ${route}`, () => {
    test("ha titolo, descrizione, canonical e anteprima social coerenti", async ({ page }) => {
      await page.goto(route);

      const title = await page.title();
      expect(title.length).toBeGreaterThan(20);
      expect(title.length).toBeLessThanOrEqual(63);

      const description = await page.locator('meta[name="description"]').getAttribute("content");
      expect(description?.length).toBeGreaterThanOrEqual(100);
      expect(description?.length).toBeLessThanOrEqual(165);

      const canonical = route === "/" ? SITE : `${SITE}${route}`;
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", canonical);
      await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", canonical);
      await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", /\S/);
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", new RegExp(`^${SITE}/`));
      await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute("content", "summary_large_image");
      await expect(page.locator("html")).toHaveAttribute("lang", "it");
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /index/);
    });

    test("ha un solo h1 e una gerarchia di titoli senza salti", async ({ page }) => {
      await page.goto(route);
      await expect(page.locator("h1")).toHaveCount(1);
      const levels = await page.$$eval("h1, h2, h3", (headings) => headings.map((heading) => Number(heading.tagName.slice(1))));
      levels.forEach((level, index) => {
        if (index > 0) expect(level - (levels[index - 1] ?? 0)).toBeLessThanOrEqual(1);
      });
    });

    test("ha dati strutturati validi con indirizzi assoluti", async ({ page }) => {
      await page.goto(route);
      const blocks = await page.$$eval('script[type="application/ld+json"]', (nodes) => nodes.map((node) => node.textContent ?? ""));
      expect(blocks.length).toBeGreaterThanOrEqual(2);
      for (const block of blocks) {
        const data = JSON.parse(block) as { "@context": string; "@type": string };
        expect(data["@context"]).toBe("https://schema.org");
        expect(data["@type"]).toBeTruthy();
        for (const url of block.match(/https?:\/\/[^"]+/g) ?? []) expect(url.startsWith(SITE) || url.startsWith("https://schema.org")).toBe(true);
      }
    });
  });
}

test("la home dichiara organizzazione, sito, applicazione e domande frequenti", async ({ page }) => {
  await page.goto("/");
  const types = await page.$$eval('script[type="application/ld+json"]', (nodes) =>
    nodes.map((node) => (JSON.parse(node.textContent ?? "{}") as { "@type": string })["@type"]),
  );
  expect(types).toEqual(expect.arrayContaining(["Organization", "WebSite", "SoftwareApplication", "FAQPage"]));
});

test("una guida è un articolo con briciole di pane", async ({ page }) => {
  const guide = GUIDES[0];
  if (!guide) throw new Error("no guides");
  await page.goto(`/guide/${guide.slug}`);
  const types = await page.$$eval('script[type="application/ld+json"]', (nodes) =>
    nodes.map((node) => (JSON.parse(node.textContent ?? "{}") as { "@type": string })["@type"]),
  );
  expect(types).toEqual(expect.arrayContaining(["Article", "BreadcrumbList"]));
});

test("robots.txt consente tutto e indica la sitemap", async ({ request }) => {
  const response = await request.get("/robots.txt");
  expect(response.ok()).toBe(true);
  const text = await response.text();
  expect(text).toContain("User-Agent: *");
  expect(text).toContain("Allow: /");
  expect(text).toContain(`Sitemap: ${SITE}/sitemap.xml`);
});

test("la sitemap elenca tutte le pagine pubbliche", async ({ request }) => {
  const response = await request.get("/sitemap.xml");
  expect(response.ok()).toBe(true);
  const xml = await response.text();
  for (const route of ROUTES) expect(xml).toContain(`<loc>${route === "/" ? SITE : SITE + route}</loc>`);
  expect(xml).not.toContain("localhost");
});

test("l'immagine per i social esiste ed è un PNG", async ({ request }) => {
  const response = await request.get("/opengraph-image");
  expect(response.ok()).toBe(true);
  expect(response.headers()["content-type"]).toContain("image/png");
});

test("una pagina inesistente risponde 404 con una via d'uscita", async ({ page }) => {
  const response = await page.goto("/pagina-che-non-esiste");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1, name: "Questa pagina non esiste" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Torna alla pagina iniziale" })).toBeVisible();
});

test("una guida inesistente risponde 404", async ({ page }) => {
  const response = await page.goto("/guide/non-esiste");
  expect(response?.status()).toBe(404);
});
