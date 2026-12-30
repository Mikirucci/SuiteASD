"use client";

import { Alert, Button, StatGroup, StatGroupSkeleton, StatTile } from "@/components/ui";
import { describeError, useApiQuery } from "@/lib/api";
import { formatEuro, pluralize } from "@/lib/format";
import type { FeesSummary } from "./types";

/** Top of the module: what has been collected, what is still to collect and how much of it is late. The rows below say the same for each plan. */
export function FeesSummaryBar() {
  const summary = useApiQuery<FeesSummary>(["fees-summary"], "/fees/summary");

  if (summary.isLoading) return <StatGroupSkeleton label="Caricamento del riepilogo" count={3} />;

  if (summary.error || !summary.data) {
    return (
      <Alert tone="danger" title="Riepilogo non disponibile">
        <p>{describeError(summary.error)}</p>
        <Button variant="secondary" size="sm" className="mt-3" onClick={() => void summary.refetch()}>
          Riprova
        </Button>
      </Alert>
    );
  }

  const data = summary.data;
  return (
    <StatGroup label="Rendiconto">
      <StatTile label="Incassato" value={formatEuro(data.incassatoCents)} />
      <StatTile label="Da incassare" value={formatEuro(data.daIncassareCents)} />
      <StatTile
        label="Scaduto"
        tone={data.scadutoCents > 0 ? "danger" : "default"}
        value={formatEuro(data.scadutoCents)}
        note={data.overdueCount > 0 ? pluralize(data.overdueCount, "quota", "quote") : undefined}
      />
    </StatGroup>
  );
}
