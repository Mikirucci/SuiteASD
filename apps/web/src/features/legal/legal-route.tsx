import type { LegalSlug } from "@/config/legal-links";
import { LegalPageView } from "./legal-page";

export interface LegalRouteProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function single(value: string | string[] | undefined): string | undefined {
  return typeof value === "string" && value !== "" ? value : undefined;
}

/**
 * What every legal address renders. Each address has its own folder in `app/(public)`: one dynamic segment there would
 * also catch the unknown addresses that belong to the private area.
 */
export async function LegalRoute({ slug, searchParams }: LegalRouteProps & { slug: LegalSlug }) {
  const query = await searchParams;
  return (
    <LegalPageView
      slug={slug}
      version={single(query.versione)}
      context={{ join: single(query.iscrizione), invitation: single(query.invito) }}
    />
  );
}
