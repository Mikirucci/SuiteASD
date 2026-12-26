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
