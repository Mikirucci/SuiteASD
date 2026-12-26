"use client";

import { FileX, Search } from "lucide-react";
import { useRef, useState } from "react";
import {
  BackLink,
  Button,
  EmptyState,
  ErrorState,
  Input,
  PageHeader,
  Pagination,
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
import { useDocumentTypes, useTeams } from "@/features/tesserati/api";
import { teamLabel } from "@/features/tesserati/document-format";
import type { DocumentStatus, DocumentType } from "@/features/tesserati/types";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { ApiError, describeError } from "@/lib/api";
import { pluralWord } from "@/lib/format";
import { PEOPLE_PAGE_SIZE, useTypePeople } from "./api";
import { KeepsFilesSetting } from "./keeps-files-setting";
import { TypePersonRow } from "./type-person-row";
import { describeType } from "./type-row";
import type { TypePeopleFilters, TypeStats } from "./types";

const STATUS_VALUES: readonly DocumentStatus[] = ["OK", "EXPIRING", "EXPIRED", "MISSING"];

const ALL_STATUSES: PillOption = { value: "", label: "Tutti" };

function statusOptions(requiresExpiry: boolean): readonly PillOption[] {
  return requiresExpiry
    ? [ALL_STATUSES, { value: "OK", label: "In regola" }, { value: "EXPIRING", label: "In scadenza" }, { value: "EXPIRED", label: "Scaduto" }, { value: "MISSING", label: "Mancante" }]
    : [ALL_STATUSES, { value: "OK", label: "In regola" }, { value: "MISSING", label: "Mancante" }];
}

function isStatus(value: string): value is DocumentStatus {
  return STATUS_VALUES.some((status) => status === value);
}

function isNotFound(error: unknown): boolean {
  return error instanceof ApiError && error.status === 404;
}

function DetailSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <Skeleton className="h-8 w-1/2" />
      <StatGroupSkeleton label="Caricamento del documento" />
      <SkeletonRows label="Caricamento delle persone" />
    </div>
  );
}

/** How the people of the type stand: the four states side by side, expiry ones only for types that expire. */
function TypeReport({ stats, requiresExpiry }: { stats: TypeStats; requiresExpiry: boolean }) {
  const people = (count: number) => pluralWord(count, "persona", "persone");
  return (
    <StatGroup label="Rendiconto del documento">
      <StatTile label="In regola" value={stats.validPeople} unit={people(stats.validPeople)} />
      {requiresExpiry ? (
        <StatTile label="In scadenza" tone={stats.expiringPeople > 0 ? "warning" : "default"} value={stats.expiringPeople} unit={people(stats.expiringPeople)} />
      ) : null}
      {requiresExpiry ? (
        <StatTile label="Scaduti" tone={stats.expiredPeople > 0 ? "danger" : "default"} value={stats.expiredPeople} unit={people(stats.expiredPeople)} />
      ) : null}
      <StatTile label="Mancanti" tone={stats.missingPeople > 0 ? "danger" : "default"} value={stats.missingPeople} unit={people(stats.missingPeople)} />
    </StatGroup>
  );
}

function TypePeopleSection({ type }: { type: DocumentType }) {
  const [search, setSearch] = useState("");
  const [teamId, setTeamId] = useState("");
  const [status, setStatus] = useState<DocumentStatus | "">("");
  const [page, setPage] = useState(1);
  const listTop = useRef<HTMLElement>(null);
  const q = useDebouncedValue(search.trim());
  const filters: TypePeopleFilters = { q, teamId, status, page };
  const people = useTypePeople(type.id, filters);
  const teams = useTeams();

  const hasFilters = search.trim() !== "" || teamId !== "" || status !== "";
  // Any change of the search or of a filter starts again from the first page
  const resetFilters = () => {
    setSearch("");
    setTeamId("");
    setStatus("");
    setPage(1);
  };
  const goToPage = (next: number) => {
    setPage(next);
    listTop.current?.scrollIntoView?.({ block: "start" });
  };
  const teamOptions = [{ value: "", label: "Tutte le squadre" }, ...(teams.data?.data ?? []).map((team) => ({ value: team.id, label: teamLabel(team) }))];

  if (people.isLoading) return <DetailSkeleton />;
  if (people.error || !people.data) {
    return (
      <ErrorState
        title={isNotFound(people.error) ? "Documento non trovato" : "Documento non disponibile"}
        message={describeError(people.error)}
        onRetry={isNotFound(people.error) ? undefined : () => void people.refetch()}
      />
    );
  }

  const { stats, people: list, pagination } = people.data;
  const nobody = stats.validPeople + stats.expiringPeople + stats.expiredPeople + stats.missingPeople === 0;

  return (
    <>
      <PageHeader title={type.name} description={`${describeType(type)}.`} />
      <TypeReport stats={stats} requiresExpiry={type.requiresExpiry} />

      <section ref={listTop} aria-labelledby="people-heading" className="flex scroll-mt-4 flex-col gap-4">
        <h2 id="people-heading" className="text-lg font-semibold tracking-title text-fg">
          Persone
        </h2>
        {nobody && !hasFilters ? (
          <EmptyState icon={FileX} title="Nessuno per questo documento" description="Quando un tesserato consegna questo documento compare qui con la sua scadenza." />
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
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setPage(1);
                  }}
                />
                <Select
                  label="Squadra"
                  options={teamOptions}
                  value={teamId}
                  onChange={(event) => {
                    setTeamId(event.target.value);
                    setPage(1);
                  }}
                />
              </div>
              <PillFilter
                label="Filtra per situazione"
                options={statusOptions(type.requiresExpiry)}
                value={status}
                onChange={(value) => {
                  setStatus(isStatus(value) ? value : "");
                  setPage(1);
                }}
              />
            </div>
            {list.length === 0 && pagination.total === 0 ? (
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
              <>
                <RowList label="Persone del documento">
                  {list.map((person) => (
                    <TypePersonRow key={person.memberId} person={person} />
                  ))}
                </RowList>
                <Pagination
                  label="Pagine delle persone"
                  page={pagination.page}
                  totalPages={pagination.totalPages}
                  total={pagination.total}
                  pageSize={PEOPLE_PAGE_SIZE}
                  onPageChange={goToPage}
                />
              </>
            )}
          </>
        )}
      </section>
    </>
  );
}

/** One document type: the report of its people and the people themselves, with search and filters that only apply here. */
export function TypeDetailPage({ id }: { id: string }) {
  const types = useDocumentTypes();
  const type = types.data?.data.find((candidate) => candidate.id === id);
  return (
    <div className="flex flex-col gap-2">
      <BackLink href="/scadenze">Tutte le scadenze</BackLink>
      <div className="flex flex-col gap-6">
        {types.isLoading ? <DetailSkeleton /> : null}
        {types.error ? <ErrorState title="Documento non disponibile" message={describeError(types.error)} onRetry={() => void types.refetch()} /> : null}
        {types.data && !type ? <ErrorState title="Documento non trovato" message="Potrebbe essere stato eliminato." /> : null}
        {type ? <TypePeopleSection type={type} /> : null}
        {type ? <KeepsFilesSetting type={type} /> : null}
      </div>
    </div>
  );
}
