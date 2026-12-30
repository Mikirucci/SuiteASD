"use client";

import type { UseQueryResult } from "@tanstack/react-query";
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useMemo, type ReactNode } from "react";
import { useAuth } from "@/features/auth/auth-provider";
import { formatDayTitle, formatTime } from "@/features/calendario/format";
import { useExpirations } from "@/features/scadenze/api";
import type { ApiError } from "@/lib/api";
import { cn } from "@/lib/cn";
import { formatEuro, pluralize } from "@/lib/format";
import { BlockError, LinesSkeleton } from "./block-states";
import { UPCOMING_DAYS, useFeesSummary, useMembersSummary, useUpcomingEvents } from "./home-queries";
import { resolveServices, type ResolvedService, type ServiceId } from "./services";

const EXPIRING_WINDOW_DAYS = 30;

/** The key number of a service, the one thing the tile is read for, with a line of context under it. */
function Figure({ value, caption, note }: { value: string; caption: string; note?: string }) {
  return (
    <div className="flex flex-col gap-1">
      <p className="text-2xl font-semibold tracking-title tabular-nums text-fg">{value}</p>
      <p className="text-sm font-medium text-fg">{caption}</p>
      {note ? <p className="break-words text-sm text-fg-muted">{note}</p> : null}
    </div>
  );
}

/** Loading and error of one figure: the link of the tile stays usable either way. */
function FigureBoundary<T>({
  query,
  what,
  children,
}: {
  query: UseQueryResult<T, ApiError>;
  what: string;
  children: (data: T) => ReactNode;
}) {
  if (query.isLoading) return <LinesSkeleton label={`Caricamento di ${what}`} />;
  if (query.error) {
    // Above the link that covers the tile, so that "Riprova" can be pressed
    return (
      <div className="relative">
        <BlockError what={what} onRetry={() => void query.refetch()} />
      </div>
    );
  }
  return query.data === undefined ? null : <>{children(query.data)}</>;
}

function PeopleFigure() {
  const summary = useMembersSummary(true);
  return (
    <FigureBoundary query={summary} what="i tesserati">
      {(data) => (
        <Figure
          value={String(data.tesserati)}
          caption={data.tesserati === 1 ? "tesserato attivo" : "tesserati attivi"}
          note={`In ${pluralize(data.squadre, "squadra", "squadre")}.`}
        />
      )}
    </FigureBoundary>
  );
}

function CalendarFigure() {
  const events = useUpcomingEvents(true);
  return (
    <FigureBoundary query={events} what="il calendario">
      {(data) => {
        const next = data.data[0];
        const count = `${data.data.length}${data.page.hasMore ? "+" : ""}`;
        return (
          <Figure
            value={count}
            caption={`${data.data.length === 1 && !data.page.hasMore ? "evento" : "eventi"} nei prossimi ${UPCOMING_DAYS} giorni`}
            note={next ? `Il prossimo: ${next.title}, ${formatDayTitle(new Date(next.startsAt))} alle ${formatTime(next.startsAt)}.` : undefined}
          />
        );
      }}
    </FigureBoundary>
  );
}

function FeesFigure() {
  const summary = useFeesSummary(true);
  return (
    <FigureBoundary query={summary} what="le quote">
      {(data) => <Figure value={formatEuro(data.daIncassareCents)} caption="ancora da incassare" note={`${formatEuro(data.incassatoCents)} già incassati.`} />}
    </FigureBoundary>
  );
}

function daysLabel(days: number): string {
  if (days === 0) return "oggi";
  if (days === 1) return "domani";
  return `tra ${days} giorni`;
}

function DocumentsFigure() {
  const expirations = useExpirations({ teamId: "", documentTypeId: "" });
  const soon = useMemo(
    () =>
      (expirations.data?.months ?? [])
        .flatMap((month) => month.items)
        .filter((item) => item.daysRemaining >= 0 && item.daysRemaining <= EXPIRING_WINDOW_DAYS)
        .sort((a, b) => a.daysRemaining - b.daysRemaining),
    [expirations.data],
  );
  const first = soon[0];
  return (
    <FigureBoundary query={expirations} what="le scadenze">
      {() => (
        <Figure
          value={String(soon.length)}
          caption={`${soon.length === 1 ? "documento" : "documenti"} in scadenza entro ${EXPIRING_WINDOW_DAYS} giorni`}
          note={first ? `Il primo: ${first.documentType.name} di ${first.firstName} ${first.lastName}, ${daysLabel(first.daysRemaining)}.` : undefined}
        />
      )}
    </FigureBoundary>
  );
}

const FIGURES: Record<ServiceId, () => ReactNode> = {
  persone: () => <PeopleFigure />,
  calendario: () => <CalendarFigure />,
  quote: () => <FeesFigure />,
  documenti: () => <DocumentsFigure />,
};

function ServiceTile({ service }: { service: ResolvedService }) {
  return (
    <li className="group relative flex min-w-0 flex-col gap-3 bg-surface p-5 transition-colors duration-150 focus-within:ring-2 focus-within:ring-inset focus-within:ring-primary hover:bg-surface-muted">
      <h3 className="flex items-center justify-between gap-2 text-sm font-medium text-fg-muted">
        <Link href={service.href} className="after:absolute after:inset-0 focus-visible:outline-none">
          {service.title}
        </Link>
        <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-fg-subtle transition-transform duration-150 group-hover:translate-x-0.5" />
      </h3>
      {FIGURES[service.id]()}
    </li>
  );
}

// gap-px over the line colour draws the dividers
const COLUMNS: Readonly<Record<number, string>> = {
  1: "",
  2: "sm:grid-cols-2",
  3: "lg:grid-cols-3",
  4: "sm:grid-cols-2 xl:grid-cols-4",
};

/** Level 2 of the home: the services of every day, each with its key number and the way into its page. */
export function ServicesSection() {
  const { me } = useAuth();
  const services = resolveServices(me?.permissions ?? []);
  if (services.length === 0) return null;
  return (
    <section aria-labelledby="home-services" className="flex flex-col gap-4">
      <h2 id="home-services" className="text-lg font-semibold tracking-title text-fg">
        I tuoi servizi
      </h2>
      <ul className={cn("grid gap-px overflow-hidden rounded-lg bg-line shadow-soft", COLUMNS[services.length])}>
        {services.map((service) => (
          <ServiceTile key={service.id} service={service} />
        ))}
      </ul>
    </section>
  );
}
