import { StatGroup, StatTile } from "@/components/ui";
import { formatEuro, pluralize } from "@/lib/format";
import type { LedgerKind, LedgerSummary } from "./types";

export interface LedgerTilesProps {
  summary: LedgerSummary;
  kind: LedgerKind;
  /** Accessible name of the group of figures. */
  label: string;
  /** The last figure: how many categories the period has (overview) or what an entry of the category amounts to on average (a category). */
  last: "categories" | "average";
}

const COPY = {
  EXPENSE: {
    total: "Spese del periodo",
    count: (count: number) => pluralize(count, "spesa", "spese"),
    none: "Nessuna spesa",
    linkedNote: "Palestre, divise, trasferte e arbitri",
    categoriesNote: "con almeno una spesa",
    average: "Spesa media",
    averageNote: "per ogni spesa",
  },
  INCOME: {
    total: "Entrate del periodo",
    count: (count: number) => pluralize(count, "entrata", "entrate"),
    none: "Nessuna entrata",
    linkedNote: "Quote incassate e contratti degli sponsor",
    categoriesNote: "con almeno un'entrata",
    average: "Entrata media",
    averageNote: "per ogni entrata",
  },
} as const;

/** What came in or went out in the period, how much of it was entered here and how much comes from other sections. */
export function LedgerTiles({ summary, kind, label, last }: LedgerTilesProps) {
  const copy = COPY[kind];
  return (
    <StatGroup label={label}>
      <StatTile label={copy.total} value={formatEuro(summary.totalCents)} note={summary.count === 0 ? copy.none : copy.count(summary.count)} />
      <StatTile label="Registrate qui" value={formatEuro(summary.manualCents)} note="Inserite a mano" />
      <StatTile label="Da altre sezioni" value={formatEuro(summary.linkedCents)} note={copy.linkedNote} />
      {last === "categories" ? (
        <StatTile label="Categorie" value={summary.categories.length} note={copy.categoriesNote} />
      ) : (
        <StatTile label={copy.average} value={formatEuro(summary.count === 0 ? 0 : Math.round(summary.totalCents / summary.count))} note={copy.averageNote} />
      )}
    </StatGroup>
  );
}
