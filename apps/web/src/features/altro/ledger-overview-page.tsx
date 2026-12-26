"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button, EmptyState, ErrorState, RowList, SkeletonRows, StatGroupSkeleton } from "@/components/ui";
import { usePermission } from "@/hooks/use-permission";
import { describeError, useApiQuery } from "@/lib/api";
import { CategoryRow } from "./category-row";
import { ResourceFormDialog, type ResourceDialogState } from "./crud/resource-form-dialog";
import { LedgerTiles } from "./ledger-tiles";
import { SOURCES, SOURCES_OF_KIND } from "./ledger-sources";
import { PageShell } from "./page-shell";
import { rangeQuery } from "./period";
import { PeriodBar } from "./period-bar";
import { expensesConfig } from "./resources/expenses";
import { incomeConfig } from "./resources/income";
import type { LedgerEntry, LedgerKind, LedgerSummary } from "./types";
import { periodHref, usePeriod } from "./use-period";

const COPY = {
  INCOME: {
    title: "Entrate",
    description: "Quello che è entrato nel periodo, categoria per categoria.",
    path: "/altro/entrate",
    config: incomeConfig,
    loading: "Caricamento delle entrate",
    errorTitle: "Entrate non disponibili",
    tilesLabel: "Rendiconto delle entrate",
    sourcesTitle: "Da dove nascono",
    sourcesText: "Le quote e gli sponsor entrano da soli: quando un pagamento viene registrato e quando un contratto è firmato. Le altre entrate le scrivi qui.",
  },
  EXPENSE: {
    title: "Uscite",
    description: "Quello che è uscito nel periodo, categoria per categoria.",
    path: "/altro/uscite",
    config: expensesConfig,
    loading: "Caricamento delle uscite",
    errorTitle: "Uscite non disponibili",
    tilesLabel: "Rendiconto delle uscite",
    sourcesTitle: "Da dove nascono",
    sourcesText: "I costi di palestre, divise, trasferte e arbitri escono da soli: appena li scrivi nella loro sezione. Le altre spese le registri qui.",
  },
} as const;

function OverviewSkeleton({ label }: { label: string }) {
  return (
    <div className="flex flex-col gap-6">
      <StatGroupSkeleton label={label} />
      <SkeletonRows rows={3} label="Caricamento delle categorie" />
    </div>
  );
}

/**
 * Entrate or Uscite: the money that came in or went out in the period, one row for each category. A row opens the
 * category, where the entries that produced it are (a sponsor, a fee, a venue...). At the foot, the sections that
 * feed this page by themselves are one click away: the money does not have to be written twice.
 */
export function LedgerOverviewPage({ kind }: { kind: LedgerKind }) {
  const copy = COPY[kind];
  const canWrite = usePermission(copy.config.writePermission);
  const period = usePeriod();
  const [form, setForm] = useState<ResourceDialogState<LedgerEntry> | null>(null);

  const filters = { kind, ...rangeQuery(period.range) };
  const summary = useApiQuery<LedgerSummary>(["ledger", "summary", filters], "/ledger/summary", { query: filters });
  const categoryHref = (category: string) => periodHref(`${copy.path}/${encodeURIComponent(category)}`, period.range);

  const newButton = canWrite ? (
    <Button leftIcon={<Plus />} onClick={() => setForm({ mode: "create" })}>
      {copy.config.copy.newLabel}
    </Button>
  ) : undefined;
  const data = summary.data;

  return (
    <PageShell title={copy.title} description={copy.description}>
      <div className="flex flex-col gap-6">
        <PeriodBar period={period} />

        {summary.isLoading ? <OverviewSkeleton label={copy.loading} /> : null}
        {summary.error ? <ErrorState title={copy.errorTitle} message={describeError(summary.error)} onRetry={() => void summary.refetch()} /> : null}
        {data ? (
          <>
            <LedgerTiles summary={data} kind={kind} label={copy.tilesLabel} last="categories" />

            <section aria-labelledby="categories-heading" className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 id="categories-heading" className="text-lg font-semibold tracking-title text-fg">
                  Categorie
                </h2>
                {data.categories.length > 0 ? newButton : null}
              </div>
              {data.categories.length === 0 ? (
                <EmptyState icon={copy.config.icon} title={copy.config.copy.emptyTitle} description={copy.config.copy.emptyDescription} action={newButton} />
              ) : (
                <RowList label="Categorie">
                  {data.categories.map((group) => (
                    <CategoryRow key={group.category} group={group} href={categoryHref(group.category)} kind={kind} />
                  ))}
                </RowList>
              )}
            </section>

            <section aria-labelledby="sources-heading" className="flex flex-col gap-1">
              <h2 id="sources-heading" className="text-base font-semibold tracking-title text-fg">
                {copy.sourcesTitle}
              </h2>
              <p className="max-w-prose text-sm text-fg-muted">{copy.sourcesText}</p>
              <ul aria-label="Sezioni collegate" className="-ml-3 flex flex-wrap">
                {SOURCES_OF_KIND[kind].map((source) => (
                  <li key={source}>
                    <Link
                      href={SOURCES[source].href}
                      className="inline-flex min-h-11 items-center rounded-md px-3 text-sm font-medium text-primary-fg transition-colors duration-150 hover:bg-primary-soft"
                    >
                      {SOURCES[source].section}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          </>
        ) : null}
      </div>
      <ResourceFormDialog config={copy.config} state={form} onClose={() => setForm(null)} />
    </PageShell>
  );
}
