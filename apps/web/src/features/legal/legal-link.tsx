import type { ReactNode } from "react";
import type { LegalSlug } from "@/config/legal-links";
import type { LegalContext } from "./api";

/** Address of a legal page; the context fills in the society for who is not signed in yet. */
export function legalHref(slug: LegalSlug, { join, invitation }: LegalContext = {}): string {
  const params = new URLSearchParams();
  if (join) params.set("iscrizione", join);
  if (invitation) params.set("invito", invitation);
  const query = params.toString();
  return query ? `/${slug}?${query}` : `/${slug}`;
}

/** Link to a legal text from a form: it opens in another tab, so nothing typed so far is lost. */
export function LegalLink({ slug, context, children }: { slug: LegalSlug; context?: LegalContext; children: ReactNode }) {
  return (
    <a
      href={legalHref(slug, context)}
      target="_blank"
      rel="noopener"
      className="font-medium text-primary-fg underline underline-offset-2"
    >
      {children}
      <span className="sr-only"> (si apre in un&apos;altra scheda)</span>
    </a>
  );
}
