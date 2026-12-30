"use client";

import { PageHeader } from "@/components/ui";
import { RelatedLink } from "@/features/altro/related-link";
import { FeesPanel } from "./fees-panel";
import { PaymentsOverview } from "./payments-overview";
import { useQuoteAccess } from "./use-quote-access";

function describeAudience({ canSeeAll, isGuardian }: { canSeeAll: boolean; isGuardian: boolean }): string {
  if (canSeeAll) return "Quanto è entrato e chi deve ancora pagare, piano per piano.";
  return isGuardian
    ? "Le quote dei tuoi figli e le loro ricevute."
    : "Le tue quote e le loro ricevute.";
}

/** Module 03: the payments of the society grouped by plan for staff, the own fees with receipts for athletes and guardians. */
export function QuotePage() {
  const access = useQuoteAccess();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Pagamenti"
        description={describeAudience(access)}
        actions={access.canSeeAll ? <RelatedLink href="/altro/entrate/Quote" label="Vedi le quote incassate" /> : undefined}
      />
      {access.canSeeAll ? <PaymentsOverview /> : <FeesPanel />}
    </div>
  );
}
