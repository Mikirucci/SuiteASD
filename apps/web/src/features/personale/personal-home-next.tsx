"use client";

import { Alert, CourtLines } from "@/components/ui";
import { AnswerButtons } from "@/features/calendario/answer-buttons";
import { useConvocationResponse } from "@/features/calendario/convocation-answer";
import { EventStatusChip } from "@/features/calendario/event-card";
import { describeCalendarError, EVENT_TYPE_LABELS, formatDayTitle, formatTime } from "@/features/calendario/format";
import type { Convocation } from "@/features/calendario/types";
import type { AppointmentRow } from "./personal-home-model";

/** What the panel says next to the buttons, and instead of them when there is nothing to answer. */
function Prompt({ row }: { row: AppointmentRow }) {
  if (row.convocation?.status === "CONFIRMED") return <>Presenza confermata</>;
  if (row.convocation?.status === "DECLINED") return <>Assenza comunicata</>;
  if (row.convocation) return <>La società aspetta la tua risposta</>;
  if (row.notConvocable) return <>Non sei convocabile: controlla i documenti</>;
  if (row.subject === null) return <>Nessuna risposta richiesta</>;
  return <>Nessuna convocazione</>;
}

function Answer({ convocation, name, onDecline }: { convocation: Convocation; name: string; onDecline: () => void }) {
  const respond = useConvocationResponse(convocation);
  return (
    <>
      {respond.error ? <Alert tone="danger">{describeCalendarError(respond.error)}</Alert> : null}
      <AnswerButtons
        onColor
        name={name}
        status={convocation.status}
        pending={respond.isPending}
        onConfirm={() => respond.mutate({ status: "CONFIRMED" })}
        onDecline={onDecline}
        className="sm:max-w-sm"
      />
    </>
  );
}

export interface NextAppointmentProps {
  /** The rows of one event: one for each person the user looks after. */
  rows: readonly AppointmentRow[];
  showPerson: boolean;
  onOpen: (row: AppointmentRow) => void;
  /** A no goes through the dialog, where a reason can be added. */
  onDecline: (row: AppointmentRow) => void;
}

/** The next appointment, the reason most people open the app: what, when, where, and the answer one tap away. */
export function NextAppointment({ rows, showPerson, onOpen, onDecline }: NextAppointmentProps) {
  const [first] = rows;
  if (!first) return null;
  const { event } = first;
  const start = new Date(event.startsAt);
  const type = EVENT_TYPE_LABELS[event.type];
  // "Allenamento" once is enough
  const kind = event.title.startsWith(type) ? null : type;
  return (
    <section aria-labelledby="next-title" className="relative overflow-hidden rounded-xl bg-court p-5 text-white sm:p-8">
      <CourtLines className="-right-64 -top-20 w-[36rem] max-w-none -rotate-[24deg] sm:-right-32 sm:-top-16" />
      <div className="relative flex flex-col gap-6">
        <div className="flex flex-col gap-1">
          <p className="flex flex-wrap items-center gap-2 text-sm font-medium text-white/85">
            Prossimo appuntamento
            <EventStatusChip status={event.status} />
          </p>
          <h2 id="next-title" className="text-xl font-semibold tracking-title sm:text-2xl">
            <button
              type="button"
              data-appointment-key={first.key}
              onClick={() => onOpen(first)}
              className="-my-1.5 min-h-11 break-words rounded-sm text-left sm:-my-0.5 underline-offset-4 hover:underline focus-visible:outline-white"
            >
              {event.title}
            </button>
          </h2>
          <p className="text-base">
            {formatDayTitle(start)}, {formatTime(event.startsAt)}
          </p>
          <p className="break-words text-sm text-white/85">
            {[event.venue?.name, kind, event.team?.name].filter(Boolean).join(" · ")}
          </p>
        </div>
        <ul aria-label="La tua risposta" className="flex flex-col gap-5">
          {rows.map((row) => (
            <li key={row.key} className="flex flex-col gap-3">
              <p className="text-sm font-medium">
                {showPerson && row.subject ? <span className="block text-base font-semibold">{row.subject.name}</span> : null}
                <Prompt row={row} />
              </p>
              {row.convocation && row.subject ? (
                <Answer convocation={row.convocation} name={row.subject.name} onDecline={() => onDecline(row)} />
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
