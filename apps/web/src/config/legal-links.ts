export interface LegalLink {
  href: string;
  label: string;
}

/**
 * Links to the legal pages (privacy notice, terms of use), shown in the footer of every area. The pages and the
 * acceptance flow arrive with the legal texts: add the links here and the footer shows them, nothing else changes.
 */
export const LEGAL_LINKS: readonly LegalLink[] = [];
