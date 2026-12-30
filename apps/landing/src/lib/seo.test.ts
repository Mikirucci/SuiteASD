import { describe, expect, it } from "vitest";
import { absoluteUrl, pageMetadata } from "./seo";

describe("absoluteUrl", () => {
  it("returns the bare origin for the home page and joins other paths", () => {
    expect(absoluteUrl("/")).toBe("http://localhost:3100");
    expect(absoluteUrl("/prezzi")).toBe("http://localhost:3100/prezzi");
  });
});

describe("pageMetadata", () => {
  const seo = { title: "Prezzi", description: "Un prezzo fisso.", path: "/prezzi" };

  it("sets a self-referencing canonical and mirrors title and description in Open Graph and Twitter", () => {
    const metadata = pageMetadata(seo);
    expect(metadata.alternates?.canonical).toBe("http://localhost:3100/prezzi");
    expect(metadata.openGraph).toMatchObject({ type: "website", title: "Prezzi | SuiteASD", url: "http://localhost:3100/prezzi" });
    expect(metadata.twitter).toMatchObject({ card: "summary_large_image", title: "Prezzi | SuiteASD" });
  });

  it("names the shared preview image, which a sub-page would otherwise lose", () => {
    const metadata = pageMetadata(seo);
    expect(metadata.openGraph?.images).toEqual([expect.objectContaining({ url: "http://localhost:3100/opengraph-image" })]);
    expect(metadata.twitter?.images).toEqual(["http://localhost:3100/opengraph-image"]);
  });

  it("lets the layout template add the brand to normal titles but not to absolute ones", () => {
    expect(pageMetadata(seo).title).toBe("Prezzi");
    const home = pageMetadata({ ...seo, title: "SuiteASD, il gestionale", absoluteTitle: true });
    expect(home.title).toEqual({ absolute: "SuiteASD, il gestionale" });
    expect(home.openGraph).toMatchObject({ title: "SuiteASD, il gestionale" });
  });

  it("marks articles with their dates", () => {
    const metadata = pageMetadata({ ...seo, article: { publishedTime: "2026-10-23", modifiedTime: "2026-10-24" } });
    expect(metadata.openGraph).toMatchObject({ type: "article", publishedTime: "2026-10-23", modifiedTime: "2026-10-24" });
  });
});
