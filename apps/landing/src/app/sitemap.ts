import type { MetadataRoute } from "next";
import { GUIDES } from "@/content/guides";
import { absoluteUrl } from "@/lib/seo";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: absoluteUrl("/"), changeFrequency: "monthly", priority: 1 },
    { url: absoluteUrl("/funzionalita"), changeFrequency: "monthly", priority: 0.9 },
    { url: absoluteUrl("/prezzi"), changeFrequency: "monthly", priority: 0.9 },
    { url: absoluteUrl("/guide"), changeFrequency: "weekly", priority: 0.7 },
    ...GUIDES.map((guide) => ({
      url: absoluteUrl(`/guide/${guide.slug}`),
      lastModified: guide.updatedAt,
      changeFrequency: "yearly" as const,
      priority: 0.6,
    })),
  ];
}
