import type { Metadata } from "next";
import { SITE_NAME } from "@/content/site";
import { SITE_URL } from "./env";

export interface PageSeo {
  /** Title without the brand suffix: the layout template adds " | SuiteASD". */
  title: string;
  description: string;
  /** Path starting with "/", used for the canonical URL. */
  path: string;
  /** The title already contains the brand: skip the layout suffix. */
  absoluteTitle?: boolean;
  article?: { publishedTime: string; modifiedTime: string };
}

/** Sub-page metadata replaces the root `openGraph` object, so the shared preview image is named on every page. */
const SOCIAL_IMAGE = {
  path: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "SuiteASD: tu pensi alla squadra, al resto l'app",
} as const;

export function absoluteUrl(path: string): string {
  return path === "/" ? SITE_URL : `${SITE_URL}${path}`;
}

export function pageMetadata({ title, description, path, absoluteTitle, article }: PageSeo): Metadata {
  const url = absoluteUrl(path);
  const fullTitle = absoluteTitle ? title : `${title} | ${SITE_NAME}`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: article ? "article" : "website",
      siteName: SITE_NAME,
      locale: "it_IT",
      title: fullTitle,
      description,
      url,
      images: [{ url: absoluteUrl(SOCIAL_IMAGE.path), width: SOCIAL_IMAGE.width, height: SOCIAL_IMAGE.height, alt: SOCIAL_IMAGE.alt }],
      ...(article ? { publishedTime: article.publishedTime, modifiedTime: article.modifiedTime } : {}),
    },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: [absoluteUrl(SOCIAL_IMAGE.path)] },
  };
}
