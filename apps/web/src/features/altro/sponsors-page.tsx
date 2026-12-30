"use client";

import { ErrorState, StatGroup, StatGroupSkeleton, StatTile } from "@/components/ui";
import { describeError, useApiQuery } from "@/lib/api";
import { formatEuro, pluralize } from "@/lib/format";
import { ResourceView } from "./crud/resource-view";
import { PageShell } from "./page-shell";
import { RelatedLink } from "./related-link";
import { EXPIRING_WITHIN_DAYS, sponsorsConfig } from "./resources/sponsors";
import type { SponsorSummary } from "./types";

/**
 * Sponsor: who supports the club and for how much. The totals of the contracts first, then one row for each sponsor
 * with the search, the state filter and the new-sponsor button on a single row, like the other lists of the section.
 * The figures follow the list: saving a sponsor reads them again.
 */
export function SponsorsPage() {
  const summary = useApiQuery<SponsorSummary>(["sponsors", "summary"], "/sponsors/summary");
  const data = summary.data;

  return (
    <PageShell
      title="Sponsor"
      description="Importi, scadenze e referenti di chi sostiene la società."
      actions={<RelatedLink href="/altro/entrate/Sponsor" label="Vedi le entrate degli sponsor" />}
    >
      <div className="flex flex-col gap-6">
        {summary.isLoading ? <StatGroupSkeleton label="Caricamento del riepilogo degli sponsor" /> : null}
        {summary.error ? <ErrorState title="Riepilogo non disponibile" message={describeError(summary.error)} onRetry={() => void summary.refetch()} /> : null}
        {data ? (
          <StatGroup label="Riepilogo degli sponsor">
            <StatTile
              label="Attivi"
              value={data.activeCount}
              note={data.expiredCount === 0 ? "Nessun contratto scaduto" : pluralize(data.expiredCount, "contratto scaduto", "contratti scaduti")}
            />
            <StatTile label="Valore" value={formatEuro(data.activeCents)} note="dei contratti attivi" />
            <StatTile
              label="In scadenza"
              tone={data.expiringCount > 0 ? "warning" : "default"}
              value={data.expiringCount}
              note={`entro ${EXPIRING_WITHIN_DAYS} giorni`}
            />
            <StatTile label="Potenziali" value={data.prospectCount} note="ancora da convincere" />
          </StatGroup>
        ) : null}
        <ResourceView config={sponsorsConfig} />
      </div>
    </PageShell>
  );
}
