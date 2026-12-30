import type { FaqItem } from "@/content/faq";
import type { Guide } from "@/content/guides";
import { PLANS, PRICE_CURRENCY } from "@/content/pricing";
import { SITE_NAME, TAGLINE } from "@/content/site";
import { absoluteUrl } from "./seo";

type JsonLd = Record<string, unknown>;

const ORGANIZATION_ID = `${absoluteUrl("/")}#organization`;

export function organizationJsonLd(): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name: SITE_NAME,
    url: absoluteUrl("/"),
    logo: absoluteUrl("/icon.svg"),
    slogan: TAGLINE,
  };
}

export function websiteJsonLd(): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: absoluteUrl("/"),
    inLanguage: "it-IT",
    publisher: { "@id": ORGANIZATION_ID },
  };
}

/** Offers come from the pricing config, so the structured data can never disagree with the page. */
export function softwareApplicationJsonLd(): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: SITE_NAME,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    inLanguage: "it-IT",
    description:
      "Gestionale web per società sportive: tesserati, certificati medici, quote, convocazioni e classifiche con automazioni.",
    url: absoluteUrl("/"),
    publisher: { "@id": ORGANIZATION_ID },
    offers: PLANS.map((plan) => ({
      "@type": "Offer",
      name: plan.name,
      price: plan.priceEuro,
      priceCurrency: PRICE_CURRENCY,
      url: absoluteUrl("/prezzi"),
    })),
  };
}

export function faqJsonLd(items: readonly FaqItem[]): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

export interface Crumb {
  name: string;
  path: string;
}

export function breadcrumbJsonLd(crumbs: readonly Crumb[]): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: absoluteUrl(crumb.path),
    })),
  };
}

export function articleJsonLd(guide: Guide): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.heading,
    description: guide.description,
    inLanguage: "it-IT",
    datePublished: guide.publishedAt,
    dateModified: guide.updatedAt,
    mainEntityOfPage: absoluteUrl(`/guide/${guide.slug}`),
    author: { "@id": ORGANIZATION_ID },
    publisher: { "@id": ORGANIZATION_ID },
  };
}

/** Serializes for an inline script: "<" is escaped so a string can never close the tag. */
export function serializeJsonLd(data: JsonLd): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
