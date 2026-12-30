"use client";

import { Pencil, Search, Users } from "lucide-react";
import { useState } from "react";
import {
  BackLink,
  Button,
  EmptyState,
  ErrorState,
  Input,
  PageHeader,
  PillFilter,
  RowList,
  Select,
  Skeleton,
  SkeletonRows,
  StatGroup,
  StatGroupSkeleton,
  StatTile,
  type PillOption,
} from "@/components/ui";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { ApiError, describeError } from "@/lib/api";
import { formatEuro, pluralWord } from "@/lib/format";
import { describePlan } from "./format";
import { useFeePlan, usePlanPeople, useQuoteTeams, type PlanPeopleFilters } from "./api";
import { PersonRow } from "./person-row";
import { PersonFeesDialog } from "./person-fees-dialog";
import { PlanFormDialog, type PlanDialogState } from "./plan-form-dialog";
import type { FeePlan, PersonPaymentStatus, PlanPerson, PlanStats } from "./types";
import { useQuoteAccess } from "./use-quote-access";

const STATUS_OPTIONS: readonly PillOption[] = [
  { value: "", label: "Tutti" },
  { value: "PAID", label: "In regola" },
  { value: "PENDING", label: "In attesa" },
  { value: "OVERDUE", label: "Scaduta" },
];

function DetailSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <Skeleton className="h-8 w-1/2" />
      <StatGroupSkeleton label="Caricamento del piano" count={5} />
      <SkeletonRows label="Caricamento delle persone" />
    </div>
  );
}

/** What the plan has collected and how its people stand, in one strip. */
function PlanReport({ stats }: { stats: PlanStats }) {
  return (
    <StatGroup label="Rendiconto del piano">
      <StatTile label="Incassato" value={formatEuro(stats.incassatoCents)} />
      <StatTile
        label="Da incassare"
        value={formatEuro(stats.daIncassareCents)}
        note={stats.scadutoCents > 0 ? `di cui ${formatEuro(stats.scadutoCents)} scaduti` : undefined}
      />
      <StatTile label="In regola" value={stats.paidPeople} unit={pluralWord(stats.paidPeople, "persona", "persone")} />
      <StatTile label="In attesa" value={stats.pendingPeople} unit={pluralWord(stats.pendingPeople, "persona", "persone")} />
      <StatTile
        label="Quote scadute"
        tone={stats.overduePeople > 0 ? "danger" : "default"}
        value={stats.overduePeople}
        unit={pluralWord(stats.overduePeople, "persona", "persone")}
      />
    </StatGroup>
  );
}

function isNotFound(error: unknown): boolean {
  return error instanceof ApiError && error.status === 404;
}

function PlanPeopleSection({ plan }: { plan: FeePlan }) {
  const { canWrite } = useQuoteAccess();
  const [search, setSearch] = useState("");
  const [teamId, setTeamId] = useState("");
  const [status, setStatus] = useState<PersonPaymentStatus | "">("");
  const q = useDebouncedValue(search.trim());
  const filters: PlanPeopleFilters = { q, teamId, status };
  const people = usePlanPeople(plan.id, filters);
  const teams = useQuoteTeams();
  const [open, setOpen] = useState<PlanPerson | null>(null);
  const [form, setForm] = useState<PlanDialogState | null>(null);

  const hasFilters = search.trim() !== "" || teamId !== "" || status !== "";
  const resetFilters = () => {
    setSearch("");
    setTeamId("");
    setStatus("");
  };
  const teamOptions = [{ value: "", label: "Tutte le squadre" }, ...(teams.items ?? []).map((team) => ({ value: team.id, label: team.name }))];

  if (people.isLoading) return <DetailSkeleton />;
  if (people.error || !people.data) {
    return (
      <ErrorState
        title={isNotFound(people.error) ? "Piano non trovato" : "Piano non disponibile"}
        message={describeError(people.error)}
        onRetry={isNotFound(people.error) ? undefined : () => void people.refetch()}
      />
    );
  }

  const { stats, people: list } = people.data;
  const planIsEmpty = stats.paidPeople + stats.pendingPeople + stats.overduePeople === 0;

  return (
    <>
      <PageHeader
        title={plan.name}
        description={describePlan(plan, teams.items ?? [], Infinity)}
        actions={
          canWrite ? (
            <Button variant="secondary" leftIcon={<Pencil />} onClick={() => setForm({ mode: "edit", plan })}>
              Modifica
            </Button>
          ) : undefined
        }
      />

      <PlanReport stats={stats} />

      <section aria-labelledby="people-heading" className="flex flex-col gap-4">
        <h2 id="people-heading" className="text-lg font-semibold tracking-title text-fg">
          Persone
        </h2>
        {planIsEmpty && !hasFilters ? (
          <EmptyState
            icon={Users}
            title="Nessuna quota in questo piano"
            description="Nessun tesserato attivo nelle squadre del piano: le quote compaiono qui da sole appena qualcuno ne fa parte."
          />
        ) : (
          <>
            <div className="flex flex-col gap-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <Input
                  label="Cerca un tesserato"
                  type="search"
                  leadingIcon={<Search />}
                  placeholder="Nome o cognome"
                  autoComplete="off"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
                <Select label="Squadra" options={teamOptions} value={teamId} onChange={(event) => setTeamId(event.target.value)} />
              </div>
              <PillFilter
                label="Filtra per situazione"
                options={STATUS_OPTIONS}
                value={status}
                onChange={(value) => setStatus(value === "PAID" || value === "PENDING" || value === "OVERDUE" ? value : "")}
              />
            </div>
            {list.length === 0 ? (
              <EmptyState
                icon={Search}
                title="Nessuno con questi filtri"
                description="Prova con un'altra situazione o un'altra squadra, oppure togli la ricerca."
                action={
                  <Button variant="secondary" onClick={resetFilters}>
                    Azzera i filtri
                  </Button>
                }
              />
            ) : (
              <RowList label="Persone del piano">
                {list.map((person) => (
                  <PersonRow key={person.memberId} person={person} onOpen={setOpen} />
                ))}
              </RowList>
            )}
          </>
        )}
      </section>

      <PersonFeesDialog planId={plan.id} planName={plan.name} person={open} canWrite={canWrite} onClose={() => setOpen(null)} />
      <PlanFormDialog state={form} teams={teams.items ?? []} onClose={() => setForm(null)} />
    </>
  );
}

/** One plan of the payments: its report and its people, with search and filters that only apply here. */
export function PlanDetailPage({ id }: { id: string }) {
  const plan = useFeePlan(id);
  return (
    <div className="flex flex-col gap-2">
      <BackLink href="/quote">Tutti i pagamenti</BackLink>
      <div className="flex flex-col gap-6">
        {plan.isLoading ? <DetailSkeleton /> : null}
        {plan.error ? (
          <ErrorState
            title={isNotFound(plan.error) ? "Piano non trovato" : "Piano non disponibile"}
            message={describeError(plan.error)}
            onRetry={isNotFound(plan.error) ? undefined : () => void plan.refetch()}
          />
        ) : null}
        {plan.data ? <PlanPeopleSection plan={plan.data} /> : null}
      </div>
    </div>
  );
}
