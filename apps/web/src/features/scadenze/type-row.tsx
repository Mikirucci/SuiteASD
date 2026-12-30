import { OpenRow, Skeleton } from "@/components/ui";
import type { DocumentType } from "@/features/tesserati/types";
import { TypeCounters } from "./type-counters";
import type { TypeStats } from "./types";

/** What the row can say about the people of its type: the figures, or why it cannot. */
export type TypeRowStats = TypeStats | { state: "loading" | "error" };

/** "Richiesto a tutti, valido 365 giorni": the terms of a document type in one line. */
export function describeType(type: DocumentType): string {
  const parts = [type.isRequired ? "Richiesto a tutti" : "Facoltativo", type.requiresExpiry ? "con scadenza" : "senza scadenza"];
  if (type.validityDays !== null) parts.push(`valido ${type.validityDays} giorni`);
  return parts.join(", ");
}

function Previews({ stats }: { stats: TypeRowStats }) {
  if (!("state" in stats)) return <TypeCounters stats={stats} />;
  if (stats.state === "loading") return <Skeleton aria-hidden="true" className="h-5 w-40" />;
  return <p className="text-sm text-fg-muted">Anteprima non disponibile</p>;
}

/** One document type of the society (certificate, enrolment form, privacy...): its terms and how people stand. The whole row opens it. */
export function TypeRow({ type, stats }: { type: DocumentType; stats: TypeRowStats }) {
  return <OpenRow as="h3" href={`/scadenze/${type.id}`} title={type.name} lines={[describeType(type)]} trailing={<Previews stats={stats} />} />;
}
