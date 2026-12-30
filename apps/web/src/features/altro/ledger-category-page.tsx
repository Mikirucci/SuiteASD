"use client";

import { BackLink, PageHeader } from "@/components/ui";
import { useApiQuery } from "@/lib/api";
import { pluralize } from "@/lib/format";
import { ResourceView } from "./crud/resource-view";
import { CategorySourceNote, sourceOfCategory } from "./ledger-sources";
import { LedgerTiles } from "./ledger-tiles";
import { PeriodBar } from "./period-bar";
import { formatPeriod, rangeQuery } from "./period";
import { expensesConfig } from "./resources/expenses";
import { incomeConfig } from "./resources/income";
import type { LedgerKind, LedgerSummary } from "./types";
import { periodHref, usePeriod } from "./use-period";

/** Where the overview of each kind lives and how its entries are counted. */
const KINDS = {
  EXPENSE: { path: "/altro/uscite", back: "Tutte le uscite", config: expensesConfig, count: (count: number) => pluralize(count, "spesa", "spese") },
  INCOME: { path: "/altro/entrate", back: "Tutte le entrate", config: incomeConfig, count: (count: number) => pluralize(count, "entrata", "entrate") },
} as const;

function decodeCategory(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

export interface LedgerCategoryPageProps {
  kind: LedgerKind;
  category: string;
}

/** One category: its totals side by side and its entries, with the search and the origin filter that only apply here. */
export function LedgerCategoryPage({ kind, category: segment }: LedgerCategoryPageProps) {
  const copy = KINDS[kind];
  const category = decodeCategory(segment);
  const period = usePeriod();
  const range = rangeQuery(period.range);
  const filters = { kind, category, ...range };
  const summary = useApiQuery<LedgerSummary>(["ledger", "summary", filters], "/ledger/summary", { query: filters });
  const count = summary.data?.count;
  const source = sourceOfCategory(category);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        back={<BackLink href={periodHref(copy.path, period.range)}>{copy.back}</BackLink>}
        title={category}
        description={count === undefined ? formatPeriod(period.range) : `${copy.count(count)} · ${formatPeriod(period.range)}`}
      />
      <PeriodBar period={period} />
      {source ? <CategorySourceNote source={source} /> : null}
      {summary.data ? <LedgerTiles summary={summary.data} kind={kind} label="Rendiconto della categoria" last="average" /> : null}
      <ResourceView config={copy.config} extraQuery={filters} createPresets={{ category }} />
    </div>
  );
}
