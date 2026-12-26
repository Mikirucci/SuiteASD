"use client";

import { Button } from "@/components/ui/button";
import { StatGroup, StatGroupSkeleton, StatTile } from "@/components/ui/stat-tile";
import { useMemberSummary } from "./api";

/** Top of the page: how many members and teams there are and whether any document is missing, computed live by the API. */
export function MembersSummary() {
  const summary = useMemberSummary(true);

  if (summary.isPending) return <StatGroupSkeleton label="Caricamento del riepilogo" count={3} />;

  if (summary.isError) {
    return (
      <div className="flex min-h-14 items-center justify-between gap-3 rounded-lg bg-surface px-4 py-2 text-sm text-fg-muted shadow-soft">
        <span>Il riepilogo non è disponibile.</span>
        <Button variant="ghost" size="sm" onClick={() => void summary.refetch()}>
          Riprova
        </Button>
      </div>
    );
  }

  const { tesserati, squadre, documentiMancanti } = summary.data;
  const complete = documentiMancanti === 0;
  return (
    <StatGroup label="Riepilogo">
      <StatTile label="Tesserati" value={tesserati} note={tesserati === 1 ? "persona in elenco" : "persone in elenco"} />
      <StatTile label="Squadre" value={squadre} note={squadre === 1 ? "squadra della società" : "squadre della società"} />
      <StatTile
        label="Documenti"
        value={documentiMancanti}
        tone={complete ? "default" : "danger"}
        note={complete ? "Nessun documento mancante" : documentiMancanti === 1 ? "documento mancante" : "documenti mancanti"}
      />
    </StatGroup>
  );
}
