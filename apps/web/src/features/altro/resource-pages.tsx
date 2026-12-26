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
      description="Destinazione, orari, mezzo, posti e costo di ogni trasferta."
      related={<RelatedLink href="/altro/uscite/Trasferte" label="Vedi i costi delle trasferte nelle uscite" />}
    >
      <ResourceView config={tripsConfig} />
    </PageShell>
  );
}

export function KitsPage() {
  return (
    <PageShell
      title="Divise"
      description="Un capo per volta: apri una card per vedere taglie, numeri e a chi è assegnato."
      related={<RelatedLink href="/altro/uscite/Divise" label="Vedi i costi delle divise nelle uscite" />}
    >
      <KitsOverview />
    </PageShell>
  );
}

export function StaffPage() {
  return (
    <PageShell
      title="Staff"
      description="Allenatori, dirigenti e qualifiche, con i contatti a portata di mano."
    >
      <ResourceView config={staffConfig} layout="grid" columns={2} />
    </PageShell>
  );
}
