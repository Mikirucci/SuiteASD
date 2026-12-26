"use client";

import { ErrorState, StatGroup, StatGroupSkeleton, StatTile } from "@/components/ui";
import { describeError, useApiQuery } from "@/lib/api";
import { formatEuro, pluralize } from "@/lib/format";
import { ResourceView } from "./crud/resource-view";
import { PageShell } from "./page-shell";
import { venuesConfig } from "./resources/venues";
import type { VenueSummary } from "./types";
import { formatDuration } from "./venue-slots";

/**
 * Palestre: where the club trains and plays, and what it costs. The totals first (how many, what is spent and on which
 * one, how many hours a week), then one row for each venue; a row opens it on the same page. The costs are
 * entries of the balance: here they are read at a glance, in Uscite together with all the others.
 */
export function VenuesPage() {
  const summary = useApiQuery<VenueSummary>(["venues", "summary"], "/venues/summary");
  const data = summary.data;

  return (
    <PageShell
      title="Palestre"
      description="Dove si gioca e quanto costa ogni impianto."
    >
      <div className="flex flex-col gap-6">
        {summary.isLoading ? <StatGroupSkeleton label="Caricamento del riepilogo delle palestre" /> : null}
        {summary.error ? <ErrorState title="Riepilogo non disponibile" message={describeError(summary.error)} onRetry={() => void summary.refetch()} /> : null}
        {data ? (
          <StatGroup label="Riepilogo delle palestre">
            <StatTile
              label="Palestre"
              value={data.count}
              note={data.capacityTotal > 0 ? `Capienza totale ${data.capacityTotal} persone` : "Nessuna capienza indicata"}
            />
            <StatTile
              label="Spesa"
              value={formatEuro(data.costTotalCents)}
              note={
                data.costedCount === 0
                  ? "Nessun costo registrato"
                  : data.costThisMonthCents > 0
                    ? `${formatEuro(data.costThisMonthCents)} in questo mese`
                    : `${pluralize(data.costedCount, "palestra", "palestre")} con un costo`
              }
            />
            <StatTile
              label="Più costosa"
              value={data.priciest ? formatEuro(data.priciest.costCents) : "—"}
              note={data.priciest ? `${data.priciest.name} · il ${Math.round((data.priciest.costCents / data.costTotalCents) * 100)}% della spesa` : "Scrivi un costo per vederla"}
            />
            <StatTile
              label="Ore a settimana"
              value={formatDuration(data.weeklyMinutes)}
              note={data.slotsCount === 0 ? "Nessun orario fissato" : pluralize(data.slotsCount, "orario fissato", "orari fissati")}
            />
          </StatGroup>
        ) : null}
        <ResourceView config={venuesConfig} />
      </div>
    </PageShell>
  );
}
