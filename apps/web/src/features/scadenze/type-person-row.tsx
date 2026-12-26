import { Avatar, OpenRow } from "@/components/ui";
import { cn } from "@/lib/cn";
import { describeExpiryLine, expiryTone, type ExpiryTone } from "@/features/tesserati/document-format";
import { DocumentStatusChip } from "@/features/tesserati/document-status-chip";
import type { TypePerson } from "./types";

/** Colour sits on the text only: the words say the same thing, so colour is never the sole signal. */
const TONE_CLASSES: Record<ExpiryTone, string> = {
  danger: "font-medium text-danger",
  warning: "font-medium text-warning",
  neutral: "text-fg-muted",
};

function describePerson(person: TypePerson): { text: string; tone: ExpiryTone } {
  if (person.status === "MISSING") {
    if (person.documentId !== null && !person.hasFile) return { text: "File non ancora caricato", tone: "danger" };
    return { text: "Non ancora consegnato", tone: "danger" };
  }
  if (person.expiresAt === null) return { text: "Consegnato, senza scadenza", tone: "neutral" };
  return { text: describeExpiryLine(person.expiresAt, person.daysRemaining), tone: expiryTone(person.daysRemaining) };
}

/** A person of a document type: who they are, when the document expires and its state. The row opens the member's file. */
export function TypePersonRow({ person }: { person: TypePerson }) {
  const { text, tone } = describePerson(person);
  const teams = person.teams.map((team) => team.name).join(", ");
  return (
    <OpenRow
      href={`/tesserati/${person.memberId}`}
      title={person.memberName}
      leading={<Avatar name={person.memberName} decorative />}
      lines={[teams || "Nessuna squadra"]}
      trailing={
        <>
          <span className={cn("text-sm", TONE_CLASSES[tone])}>{text}</span>
          <DocumentStatusChip status={person.status} />
        </>
      }
    />
  );
}
