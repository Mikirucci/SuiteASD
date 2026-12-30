"use client";

import { useState } from "react";
import { Alert, Button, Select, useToast } from "@/components/ui";
import { useApiMutation } from "@/lib/api";
import { AnswerButtons } from "./answer-buttons";
import { useInvalidateCalendar } from "./api";
import { ConvocationStatusLabel, fullNameOf } from "./convocation-grid";
import { DateBlock } from "./date-block";
import { describeCalendarError, formatWeekdayHour, type ClosedReason } from "./format";
import { DECLINE_REASON_LABELS, type Convocation, type DeclineReason, type RespondBody } from "./types";

const REASON_OPTIONS = (Object.keys(DECLINE_REASON_LABELS) as DeclineReason[]).map((value) => ({
  value,
  label: DECLINE_REASON_LABELS[value],
}));

function isDeclineReason(value: string): value is DeclineReason {
  return value in DECLINE_REASON_LABELS;
}

/** Sends the answer to a convocation, refreshes whatever shows it and tells the person it is done. */
export function useConvocationResponse(convocation: Convocation, onSaved?: () => void) {
  const { toast } = useToast();
  const invalidate = useInvalidateCalendar();
  const name = fullNameOf(convocation.member);
  return useApiMutation((body: RespondBody, client) => client.put<Convocation>(`/convocations/${convocation.id}/response`, body), {
    onSuccess: async (saved) => {
      await invalidate();
      onSaved?.();
      toast({
        title: saved.status === "CONFIRMED" ? "Presenza confermata" : "Risposta registrata",
        description:
          saved.status === "CONFIRMED"
            ? `${name}: presenza confermata per ${saved.event.title}.`
            : `${name}: rinuncia per ${saved.event.title}.`,
        tone: "success",
      });
    },
  });
}

export interface ConvocationAnswerProps {
  convocation: Convocation;
  /** Names the event too: for lists that mix several events. */
  showEvent?: boolean;
  /** Writes whose answer it is: needed only by who answers for more than themselves. */
  showName?: boolean;
  /** Opens on the reason, for who already said no elsewhere. */
  startDeclining?: boolean;
  /** Set when the event takes no more answers: the buttons give way to the reason, the current answer stays visible. */
  closed?: ClosedReason;
}

function closedMessage(closed: ClosedReason, status: Convocation["status"]): string {
  if (closed === "cancelled") return "Evento annullato: non c'è più nulla a cui rispondere.";
  return status === "PENDING"
    ? "L'evento è già iniziato: non si può più rispondere."
    : "L'evento è già iniziato: non si può più cambiare la risposta.";
}

/** An athlete or a guardian says whether they come (a no can carry a reason, chosen from a list), and can change the answer until the event starts. */
export function ConvocationAnswer({ convocation, showEvent = false, showName = true, startDeclining = false, closed }: ConvocationAnswerProps) {
  const [declining, setDeclining] = useState(startDeclining);
  const [reason, setReason] = useState<DeclineReason | "">("");
  const name = fullNameOf(convocation.member);
  const respond = useConvocationResponse(convocation, () => {
    setDeclining(false);
    setReason("");
  });

  const facts = (
    <div className="min-w-0 flex-1">
      {showEvent ? (
        <>
          <p className="break-words text-base font-semibold text-fg">{convocation.event.title}</p>
          <p className="break-words text-sm text-fg-muted">{formatWeekdayHour(convocation.event.startsAt)}</p>
        </>
      ) : null}
      {showName ? <p className={showEvent ? "break-words text-sm text-fg-muted" : "break-words text-base font-semibold text-fg"}>{name}</p> : null}
      {showEvent ? null : <ConvocationStatusLabel status={convocation.status} />}
      {convocation.status === "DECLINED" && convocation.declineReason ? (
        <p className="break-words text-sm text-fg-muted">Motivo: {DECLINE_REASON_LABELS[convocation.declineReason]}</p>
      ) : null}
    </div>
  );

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          {showEvent ? <DateBlock iso={convocation.event.startsAt} /> : null}
          {facts}
        </div>
        {closed || declining ? null : (
          <AnswerButtons
            name={name}
            status={convocation.status}
            pending={respond.isPending}
            onConfirm={() => respond.mutate({ status: "CONFIRMED" })}
            onDecline={() => setDeclining(true)}
            className="sm:w-72 sm:shrink-0"
          />
        )}
      </div>
      {respond.error ? <Alert tone="danger">{describeCalendarError(respond.error)}</Alert> : null}
      {closed ? <Alert tone="info">{closedMessage(closed, convocation.status)}</Alert> : null}
      {declining && !closed ? (
        <div className="flex flex-col gap-4">
          <Select
            label="Motivo (facoltativo)"
            placeholder="Preferisco non dirlo"
            options={REASON_OPTIONS}
            hint="Lo vede l'allenatore. Per la salute scegli Altro impegno: non serve dire di più."
            value={reason}
            onChange={(event) => setReason(isDeclineReason(event.target.value) ? event.target.value : "")}
          />
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="ghost" onClick={() => setDeclining(false)}>
              Indietro
            </Button>
            <Button loading={respond.isPending} onClick={() => respond.mutate(reason ? { status: "DECLINED", reason } : { status: "DECLINED" })}>
              Conferma che non ci sono
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
