import type { LegalPageSummary } from "./api";

/** The legal pages as `GET /legal/pages` lists them, for the Vitest suites (never imported by product code). */
export const LEGAL_PAGES: LegalPageSummary[] = [
  { slug: "termini", title: "Termini di servizio", version: "1.0", publishedOn: "2026-12-12", requirement: "ACCEPT" },
  { slug: "accordo-trattamento", title: "Accordo di trattamento dei dati personali", version: "1.1", publishedOn: "2026-12-12", requirement: "ACCEPT" },
  { slug: "privacy", title: "Informativa privacy", version: "1.2", publishedOn: "2026-12-12", requirement: "ACKNOWLEDGE" },
  { slug: "sub-responsabili", title: "Sub-responsabili", version: "1.0", publishedOn: "2026-12-12", requirement: "NONE" },
  { slug: "privacy-gestore", title: "Privacy del gestore", version: "1.3", publishedOn: "2026-12-12", requirement: "ACKNOWLEDGE" },
  { slug: "cookie", title: "Cookie", version: "1.0", publishedOn: "2026-12-12", requirement: "NONE" },
];
