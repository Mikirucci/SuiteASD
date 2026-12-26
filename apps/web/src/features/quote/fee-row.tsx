"use client";

import { Ban, Banknote, BellRing, HandCoins, Hourglass } from "lucide-react";
import { Avatar, Button, Chip, PaymentChip, useToast } from "@/components/ui";
import { formatDateTime, formatDayShort, formatEuro } from "@/lib/format";
import { canBeClaimed, chipStatusOf, claimNote } from "./format";
import { ReceiptActions } from "./receipt-actions";
import type { Fee } from "./types";

/** One line of context under the fee: when it is due, or when and how it was settled. */
export function feeTimeline(fee: Fee): string {
  switch (fee.status) {
    case "PAID": {
      const paid = fee.paidAt ? `Pagata il ${formatDateTime(fee.paidAt)}` : "Pagata";
      return fee.receipt ? `${paid} · Ricevuta n. ${fee.receipt.code}` : paid;
    }
    case "OVERDUE":
      return `Scaduta il ${formatDayShort(fee.dueDate)}`;
    case "CANCELLED":
      return "Annullata";
    case "PENDING":
      return `Da pagare entro il ${formatDayShort(fee.dueDate)}`;
  }
}

export function FeeStatusChip({ fee }: { fee: Fee }) {
  const status = chipStatusOf(fee.status);
  return status ? <PaymentChip status={status} /> : <Chip icon={<Ban />}>Annullata</Chip>;
}

export interface FeeRowProps {
  fee: Fee;
  onOpen: (fee: Fee) => void;
  /** Who reads the list: it shapes the wording of a reported payment. */
  viewer: "payer" | "secretariat";
  /** A guardian with several children: the quick actions name the child, so that each row is told apart. */
  nameMember?: boolean;
  /** Set for a payer who may report "Ho pagato". */
  onClaim?: (fee: Fee) => void;
  /** Set for staff who may register payments: a reported fee gets the main action right in the row. */
  onPay?: (fee: Fee) => void;
}

/** The report of the payer, as a line of text with an icon: colour is never the only signal. */
function ClaimLine({ note, viewer }: { note: string; viewer: FeeRowProps["viewer"] }) {
  const Icon = viewer === "secretariat" ? BellRing : Hourglass;
  return (
    <span className="mt-1 flex items-start gap-1.5 text-sm font-medium text-fg-muted">
      <Icon aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
      {note}
    </span>
  );
}

/**
 * Row of the fees list, like a line of a bank statement: what it is on the left, how much on the right. The text opens
 * the fee card, the quick actions (report a payment, register it,
 * look at the receipt) sit under it as separate buttons.
 */
export function FeeRow({ fee, onOpen, viewer, nameMember = false, onClaim, onPay }: FeeRowProps) {
  const { toast } = useToast();
  const teams = fee.teams.map((team) => team.name).join(", ");
  const note = claimNote(fee, viewer);
  const showClaim = onClaim !== undefined && canBeClaimed(fee);
  const showPay = onPay !== undefined && note !== null;
  const hasActions = showClaim || showPay || fee.receipt !== null;

  return (
    <div className="flex flex-col">
      <button
        type="button"
        onClick={() => onOpen(fee)}
        className="flex min-h-14 w-full items-start gap-3 px-4 py-4 text-left transition-colors duration-150 ease-soft hover:bg-surface-muted/60 focus-visible:-outline-offset-2"
      >
        {viewer === "secretariat" ? <Avatar name={fee.memberName} decorative /> : null}
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          {viewer === "secretariat" ? (
            <>
              <span className="break-words text-base font-semibold text-fg">{fee.memberName}</span>{" "}
              <span className="break-words text-sm text-fg">{fee.description}</span>{" "}
            </>
          ) : (
            <>
              <span className="break-words text-base font-semibold text-fg">{fee.description}</span>{" "}
              {nameMember ? <span className="break-words text-sm text-fg">{fee.memberName}</span> : null}{" "}
            </>
          )}
          <span className="text-sm text-fg-muted">{teams && viewer === "secretariat" ? `${teams} · ${feeTimeline(fee)}` : feeTimeline(fee)}</span>
          {note ? <ClaimLine note={note} viewer={viewer} /> : null}
        </span>{" "}
        <span className="flex shrink-0 flex-col items-end gap-1">
          <span className="text-base font-semibold tabular-nums text-fg">{formatEuro(fee.amountCents)}</span>{" "}
          <FeeStatusChip fee={fee} />
        </span>
      </button>
      {hasActions ? (
        <div className="flex flex-wrap items-center gap-2 px-4 pb-4">
          {showClaim ? (
            <Button
              variant="secondary"
              leftIcon={<Banknote />}
              aria-label={`Ho pagato: ${fee.description}${nameMember ? `, ${fee.memberName}` : ""}`}
              onClick={() => onClaim(fee)}
            >
              Ho pagato
            </Button>
          ) : null}
          {showPay ? (
            <Button
              leftIcon={<HandCoins />}
              aria-label={`Registra pagamento: ${fee.memberName}, ${fee.description}`}
              onClick={() => onPay(fee)}
            >
              Registra pagamento
            </Button>
          ) : null}
          {fee.receipt ? (
            <ReceiptActions
              feeId={fee.id}
              receipt={fee.receipt}
              variant="row"
              onError={(message) => toast({ title: "Download non riuscito", description: message, tone: "danger" })}
            />
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
