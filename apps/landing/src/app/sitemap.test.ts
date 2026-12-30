import { describe, expect, it } from "vitest";
import { GUIDES } from "@/content/guides";
import robots from "./robots";
import sitemap from "./sitemap";

describe("sitemap", () => {
  const urls = sitemap().map((entry) => entry.url);

  it("lists the public pages and every guide, with absolute URLs and no duplicates", () => {
    expect(urls).toEqual(
      expect.arrayContaining([
        "http://localhost:3100",
        "http://localhost:3100/funzionalita",
        "http://localhost:3100/prezzi",
        "http://localhost:3100/guide",
        ...GUIDES.map((guide) => `http://localhost:3100/guide/${guide.slug}`),
      ]),
    );
    expect(new Set(urls).size).toBe(urls.length);
  });

  it("points robots.txt at the sitemap and blocks nothing", () => {
    const config = robots();
    expect(config.sitemap).toBe("http://localhost:3100/sitemap.xml");
    expect(config.rules).toEqual({ userAgent: "*", allow: "/" });
  });
});
