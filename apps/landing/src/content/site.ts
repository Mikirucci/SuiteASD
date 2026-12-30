import { APP_URL } from "@/lib/env";

export const SITE_NAME = "SuiteASD";
export const TAGLINE = "Ordine. Efficienza. Una sola app.";

/** One label for the one intent "sign up", used by every button on every page. */
export const CTA_LABEL = "Crea la tua società";

export const APP_LINKS = {
  signup: `${APP_URL}/registrazione`,
  login: `${APP_URL}/login`,
} as const;

export interface NavLink {
  href: string;
  label: string;
}

export const MAIN_NAV: readonly NavLink[] = [
  { href: "/funzionalita", label: "Funzionalità" },
  { href: "/prezzi", label: "Prezzi" },
  { href: "/guide", label: "Guide" },
];

/** The studio behind the product, and where to reach it. */
export const VATO24 = {
  email: "vato24italy@gmail.com",
  instagram: "https://www.instagram.com/vato24italy",
  instagramHandle: "@vato24italy",
  site: "https://micheleruccidev.github.io/Easy-Space/",
} as const;
