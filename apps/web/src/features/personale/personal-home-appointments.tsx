"use client";

import { useQueries } from "@tanstack/react-query";
import { Ban, CalendarDays, Check, ChevronRight, Clock, X, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui";
import { DateBlock } from "@/features/calendario/date-block";
import { EventStatusChip } from "@/features/calendario/event-card";
import { formatWeekdayHour } from "@/features/calendario/format";
import type { MemberDetail } from "@/features/tesserati/types";
import { api, describeError } from "@/lib/api";
import { cn } from "@/lib/cn";
import { useHomeEvents, useMyUpcomingConvocations } from "./api";
import { AppointmentDialog } from "./personal-home-appointment-dialog";
import { NextAppointment } from "./personal-home-next";
import {
  answerState,
  buildAppointmentRows,
  homeWindow,
  nextAppointment,
  splitByWeek,
  type AnswerState,
  type AppointmentRow,
  type SubjectProfile,
} from "./personal-home-model";
import type { Subject } from "./subjects";

const WEEK_LABEL = "Appuntamenti di questa settimana";
const LATER_LABEL = "Appuntamenti dopo questa settimana";
const LOADING_LABEL = "Caricamento degli appuntamenti";

/** Teams and certificate of every person the user looks after, from the same member records the squares read. */
function useSubjectProfiles(subjects: readonly Subject[]): { profiles: SubjectProfile[]; isLoading: boolean } {
  const members = useQueries({
    queries: subjects.map((subject) => ({
      queryKey: ["members", "detail", subject.memberId],
      queryFn: ({ signal }: { signal: AbortSignal }) => api.get<MemberDetail>(`/members/${subject.memberId}`, { signal }),
    })),
  });
  return {
    isLoading: members.some((query) => query.isLoading),
    profiles: subjects.map((subject, index) => {
      const detail = members[index]?.data;
      return {
        subject,
        teamIds: new Set((detail?.teams ?? []).map((team) => team.id)),
        certificateExpired: (detail?.documents ?? []).some((indicator) => indicator.key === "MEDICAL_CERTIFICATE" && indicator.status === "EXPIRED"),
      };
    }),
  };
}

const ANSWER_VIEW: Partial<Record<AnswerState, { label: string; icon?: LucideIcon; className: string }>> = {
  confirmed: { label: "Confermato", icon: Check, className: "text-success" },
  declined: { label: "Assente", icon: X, className: "text-fg-muted" },
  pending: { label: "Da rispondere", icon: Clock, className: "text-warning" },
  missed: { label: "Senza risposta", className: "text-fg-muted" },
  cancelled: { label: "Annullato", icon: Ban, className: "text-danger" },
  "not-convocable": { label: "Non sei convocabile: controlla i documenti", className: "text-danger" },
  none: { label: "Nessuna convocazione", className: "text-fg-muted" },
};

/** The state of the answer, as text with its own icon; nothing for an event that asks for no answer. */
function AnswerLabel({ state }: { state: AnswerState }) {
  const view = ANSWER_VIEW[state];
  if (!view) return null;
  const Icon = view.icon;
  return (
    <span className={cn("flex items-center gap-1 text-sm font-medium", view.className)}>
      {Icon ? <Icon aria-hidden="true" className="size-4 shrink-0" /> : null}
      {view.label}
    </span>
  );
}

/** One line of the agenda: a single button, so the whole line opens the event from the mouse, the finger and the keyboard. */
function AppointmentLine({ row, showPerson, onOpen }: { row: AppointmentRow; showPerson: boolean; onOpen: () => void }) {
  const { event } = row;
  return (
    <button
      type="button"
      data-appointment-key={row.key}
      onClick={onOpen}
      className="flex w-full items-center gap-4 p-4 text-left transition-colors duration-150 ease-soft hover:bg-surface-muted/60 focus-visible:-outline-offset-2"
    >
      <DateBlock iso={event.startsAt} />
      <span className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <span className="min-w-0">
          <span className={cn("block break-words text-base font-semibold text-fg", event.status === "CANCELLED" && "line-through")}>{event.title}</span>{" "}
          <span className="block break-words text-sm text-fg-muted">
            {[formatWeekdayHour(event.startsAt), event.venue?.name].filter(Boolean).join(" · ")}
          </span>{" "}
          {showPerson ? <span className="block break-words text-sm text-fg-muted">{row.subject?.name ?? "Per tutti"}</span> : null}{" "}
          {event.status === "POSTPONED" ? <EventStatusChip status="POSTPONED" /> : null}
        </span>{" "}
        <AnswerLabel state={answerState(row, new Date())} />
      </span>
      <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-fg-subtle" />
    </button>
  );
}

interface AppointmentsSectionProps {
  id: string;
  title: string;
  label: string;
  rows: readonly AppointmentRow[];
  showPerson: boolean;
  onOpen: (row: AppointmentRow) => void;
}

function AppointmentsSection({ id, title, label, rows, showPerson, onOpen }: AppointmentsSectionProps) {
  if (rows.length === 0) return null;
  return (
    <section aria-labelledby={id} className="flex flex-col gap-3">
      <h2 id={id} className="text-lg font-semibold tracking-title text-fg">
        {title}
      </h2>
      <ul aria-label={label} className="divide-y divide-line overflow-hidden rounded-lg bg-surface shadow-soft">
        {rows.map((row) => (
          <li key={row.key}>
            <AppointmentLine row={row} showPerson={showPerson} onOpen={() => onOpen(row)} />
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * The appointments of the people the user looks after: the next one on its own, then the rest of the week and the first
 * few after it. `children` (documents and payments) sit between the two, and never wait for the appointments.
 */
export function PersonalAppointments({ subjects, canRespond, children }: { subjects: readonly Subject[]; canRespond: boolean; children: ReactNode }) {
  const window = useMemo(() => homeWindow(new Date()), []);
  const events = useHomeEvents(window);
  const convocations = useMyUpcomingConvocations(canRespond);
  const { profiles, isLoading: profilesLoading } = useSubjectProfiles(subjects);
  const [opened, setOpened] = useState<{ key: string; declining: boolean } | null>(null);
  const lastOpenedKey = useRef<string | null>(null);

  // The dialog has no trigger element, so on close the focus would fall to the page: put it back on the event that was open
  useEffect(() => {
    if (opened !== null) {
      lastOpenedKey.current = opened.key;
      return;
    }
    const key = lastOpenedKey.current;
    lastOpenedKey.current = null;
    if (key !== null) document.querySelector<HTMLButtonElement>(`button[data-appointment-key="${key}"]`)?.focus();
  }, [opened]);

  const rows = buildAppointmentRows(events.data ?? [], convocations.data ?? [], profiles);
  const next = nextAppointment(rows, new Date());
  const { thisWeek, afterWeek } = splitByWeek(
    rows.filter((row) => !next.includes(row)),
    window,
  );
  const openRow = rows.find((row) => row.key === opened?.key) ?? null;
  const showPerson = subjects.length > 1;
  const open = (row: AppointmentRow) => setOpened({ key: row.key, declining: false });

  if (events.isLoading || convocations.isLoading || profilesLoading) {
    return (
      <>
        <div role="status" aria-busy="true" aria-label={LOADING_LABEL}>
          <Skeleton className="h-60 w-full rounded-xl" />
        </div>
        {children}
      </>
    );
  }

  const error = events.error ?? convocations.error;
  if (error) {
    return (
      <>
        <ErrorState
          title="Appuntamenti non disponibili"
          message={describeError(error)}
          onRetry={() => {
            void events.refetch();
            void convocations.refetch();
          }}
        />
        {children}
      </>
    );
  }

  return (
    <>
      <NextAppointment
        rows={next}
        showPerson={showPerson}
        onOpen={open}
        onDecline={(row) => setOpened({ key: row.key, declining: true })}
      />
      {children}
      <AppointmentsSection id="week-title" title="Questa settimana" label={WEEK_LABEL} rows={thisWeek} showPerson={showPerson} onOpen={open} />
      <AppointmentsSection id="later-title" title="Più avanti" label={LATER_LABEL} rows={afterWeek} showPerson={showPerson} onOpen={open} />
      {next.length + thisWeek.length + afterWeek.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title="Nessun appuntamento in programma"
          description="Allenamenti e partite della tua squadra compariranno qui appena la società li pubblica."
        />
      ) : (
        <Link
          href="/area-personale/calendario"
          className="-mt-2 inline-flex min-h-11 items-center gap-1 self-start rounded-sm text-sm font-semibold text-primary-fg underline-offset-4 hover:underline"
        >
          Vedi tutto il calendario
          <ChevronRight aria-hidden="true" className="size-4" />
        </Link>
      )}
      <AppointmentDialog row={openRow} showPerson={showPerson} declining={opened?.declining ?? false} onClose={() => setOpened(null)} />
    </>
  );
}
