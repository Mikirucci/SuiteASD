import { describe, expect, it } from "vitest";
import { GENERAL_FAQ } from "@/content/faq";
import { GUIDES } from "@/content/guides";
import { PLANS } from "@/content/pricing";
import {
  articleJsonLd,
  breadcrumbJsonLd,
  faqJsonLd,
  organizationJsonLd,
  serializeJsonLd,
  softwareApplicationJsonLd,
} from "./structured-data";

describe("structured data", () => {
  it("declares the offers from the pricing config, so page and markup cannot disagree", () => {
    const data = softwareApplicationJsonLd() as { offers: Array<{ name: string; price: number; priceCurrency: string }> };
    expect(data.offers).toEqual(
      PLANS.map((plan) => expect.objectContaining({ name: plan.name, price: plan.priceEuro, priceCurrency: "EUR" })),
    );
  });

  it("never invents ratings or reviews", () => {
    const text = JSON.stringify([softwareApplicationJsonLd(), organizationJsonLd()]);
    expect(text).not.toMatch(/aggregateRating|review/i);
  });

  it("builds one question per FAQ item with the exact text shown on the page", () => {
    const data = faqJsonLd(GENERAL_FAQ) as { mainEntity: Array<{ name: string; acceptedAnswer: { text: string } }> };
    expect(data.mainEntity).toHaveLength(GENERAL_FAQ.length);
    expect(data.mainEntity[0]).toMatchObject({ name: GENERAL_FAQ[0]?.question, acceptedAnswer: { text: GENERAL_FAQ[0]?.answer } });
  });

  it("numbers breadcrumbs from 1 with absolute URLs", () => {
    const data = breadcrumbJsonLd([
      { name: "SuiteASD", path: "/" },
      { name: "Prezzi", path: "/prezzi" },
    ]) as { itemListElement: Array<{ position: number; item: string }> };
    expect(data.itemListElement.map((entry) => [entry.position, entry.item])).toEqual([
      [1, "http://localhost:3100"],
      [2, "http://localhost:3100/prezzi"],
    ]);
  });

  it("describes a guide as an article with its dates and canonical page", () => {
    const guide = GUIDES[0];
    if (!guide) throw new Error("no guides");
    expect(articleJsonLd(guide)).toMatchObject({
      "@type": "Article",
      datePublished: guide.publishedAt,
      dateModified: guide.updatedAt,
      mainEntityOfPage: `http://localhost:3100/guide/${guide.slug}`,
    });
  });

  it("escapes < so that a string can never close the script tag", () => {
    const serialized = serializeJsonLd({ text: "</script><script>alert(1)</script>" });
    expect(serialized).not.toContain("</script>");
    expect(JSON.parse(serialized)).toEqual({ text: "</script><script>alert(1)</script>" });
  });
});
