export interface LegalLink {
  href: string;
  label: string;
}

/** Address of every legal page, as the texts of the backend link them. The address is also the `slug` of the API. */
export const LEGAL_SLUGS = ["termini", "accordo-trattamento", "privacy", "sub-responsabili", "privacy-gestore", "cookie"] as const;
export type LegalSlug = (typeof LEGAL_SLUGS)[number];

/** Links to the legal pages, shown in the footer of every area. */
export const LEGAL_LINKS: readonly LegalLink[] = [
  { href: "/privacy", label: "Privacy" },
  { href: "/termini", label: "Termini" },
  { href: "/accordo-trattamento", label: "Accordo sui dati" },
  { href: "/privacy-gestore", label: "Privacy del gestore" },
  { href: "/sub-responsabili", label: "Sub-responsabili" },
  { href: "/cookie", label: "Cookie" },
];
