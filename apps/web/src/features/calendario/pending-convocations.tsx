"use client";

import { CardHeader, DataBoundary } from "@/components/ui";
import { useAuth } from "@/features/auth/auth-provider";
import { usePendingConvocations } from "./api";
import { ConvocationAnswer } from "./convocation-answer";
import { pluralize } from "./format";

// A weekly training series asks for dozens of answers: only the nearest ones are shown here, the rest is in the calendar.
const SHOWN = 3;

/** Athletes and guardians: the convocations waiting for an answer, with the two buttons to answer right there. */
export function PendingConvocations() {
  const { me } = useAuth();
  const showName = me?.roles.includes("GENITORE") ?? false;
  const pending = usePendingConvocations(true);
  const all = pending.data ?? [];
  const items = all.slice(0, SHOWN);
  const hidden = all.length - items.length;
  return (
    <section aria-labelledby="pending-convocations">
      <CardHeader
        as="h2"
        title={<span id="pending-convocations">Da confermare</span>}
        description={
          all.length > 0
            ? `${pluralize(all.length, "convocazione aspetta", "convocazioni aspettano")} la tua risposta.`
            : undefined
        }
      />
      <DataBoundary
        isLoading={pending.isLoading}
        error={pending.error}
        onRetry={() => void pending.refetch()}
        loadingLabel="Caricamento delle convocazioni"
        skeletonRows={1}
        isEmpty={all.length === 0}
        empty={
          <p className="rounded-lg bg-surface p-4 text-sm text-fg-muted shadow-soft">
            Nessuna convocazione da confermare. Quando ne arriva una, la trovi qui.
          </p>
        }
      >
        <ul className="divide-y divide-line rounded-lg bg-surface shadow-soft">
          {items.map((convocation) => (
            <li key={convocation.id} className="p-4">
              <ConvocationAnswer convocation={convocation} showEvent showName={showName} />
            </li>
          ))}
        </ul>
        {hidden > 0 ? (
          <p className="mt-3 text-sm text-fg-muted">
            {hidden === 1 ? "Un'altra è nel calendario: rispondi quando si avvicina." : `Le altre ${hidden} sono nel calendario: rispondi quando si avvicinano.`}
          </p>
        ) : null}
      </DataBoundary>
    </section>
  );
}
