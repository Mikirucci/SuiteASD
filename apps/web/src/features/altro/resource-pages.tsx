"use client";

import { ResourceView } from "./crud/resource-view";
import { KitsOverview } from "./kits/kits-overview";
import { PageShell } from "./page-shell";
import { RelatedLink } from "./related-link";
import { staffConfig } from "./resources/staff";
import { tripsConfig } from "./resources/trips";

export function TripsPage() {
  return (
    <PageShell
      title="Trasferte"
      description="Orari, mezzo e costo di ogni trasferta."
      actions={<RelatedLink href="/altro/uscite/Trasferte" label="Vedi i costi delle trasferte" />}
    >
      <ResourceView config={tripsConfig} />
    </PageShell>
  );
}

export function KitsPage() {
  return (
    <PageShell
      title="Divise"
      description="Ogni capo con taglie, numeri e a chi è assegnato."
      actions={<RelatedLink href="/altro/uscite/Divise" label="Vedi i costi delle divise" />}
    >
      <KitsOverview />
    </PageShell>
  );
}

export function StaffPage() {
  return (
    <PageShell
      title="Staff"
      description="Allenatori e dirigenti, con le squadre che seguono."
    >
      <ResourceView config={staffConfig} />
    </PageShell>
  );
}
