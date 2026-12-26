"use client";

import { SectionHeading } from "@/components/ui";
import { RelatedLink } from "@/features/altro/related-link";
import { FeesPanel } from "./fees-panel";
import { PaymentsOverview } from "./payments-overview";
import { useQuoteAccess } from "./use-quote-access";

function describeAudience({ canSeeAll, isGuardian }: { canSeeAll: boolean; isGuardian: boolean }): string {
  if (canSeeAll) return "Un piano per volta: apri una card per vedere chi ha pagato, chi è in attesa e chi è scaduto.";
  return isGuardian
    ? "Le quote dei tuoi figli e le loro ricevute."
    : "Le tue quote e le loro ricevute.";
}

/** Module 03: the payments of the society grouped by plan for staff, the own fees with receipts for athletes and guardians. */
export function QuotePage() {
  const access = useQuoteAccess();

  return (
    <div className="flex flex-col gap-8">
      <SectionHeading
        as="h1"
        title="Pagamenti"
        description={describeAudience(access)}
      />
      {access.canSeeAll ? <RelatedLink href="/altro/entrate/Quote" label="Vedi le quote incassate nelle entrate" /> : null}
      {access.canSeeAll ? <PaymentsOverview /> : <FeesPanel />}
    </div>
  );
}
