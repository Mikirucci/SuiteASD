import type { MetadataRoute } from "next";
import { SITE_NAME, TAGLINE } from "@/content/site";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_NAME,
    short_name: SITE_NAME,
    description: TAGLINE,
    lang: "it",
    start_url: "/",
    display: "browser",
    theme_color: "#3b5bff",
    background_color: "#f6f8fc",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
