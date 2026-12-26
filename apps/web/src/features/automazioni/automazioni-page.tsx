"use client";

import { Lock, Zap } from "lucide-react";
import { useState } from "react";
import { DataBoundary, EmptyState, PageHeader, Skeleton } from "@/components/ui";
import { useApiQuery } from "@/lib/api";
import { AutomationRow } from "./automation-row";
import { ConfigDialog } from "./config-dialog";
import { RunsDrawer } from "./runs-drawer";
import { SummaryCard } from "./summary-card";
import type { Automation, AutomationDashboard } from "./types";
import { useAutomationsAccess } from "./use-automations-access";

function DashboardSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Caricamento delle attività" className="flex flex-col gap-6">
      <Skeleton className="h-32 rounded-lg" />
      <Skeleton className="h-96 rounded-lg" />
    </div>
  );
}

/** Module 08: the activities the app handles by itself, with their state, settings and execution log. */
export function AutomazioniPage() {
  const { canRead, canWrite } = useAutomationsAccess();
  const [configuring, setConfiguring] = useState<Automation | null>(null);
  const [viewingRuns, setViewingRuns] = useState<Automation | null>(null);
  const dashboard = useApiQuery<AutomationDashboard>(["automations"], "/automations", { enabled: canRead });

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Automazioni"
        description="Promemoria, convocazioni, ricevute e avvisi che partono da soli."
      />
      {canRead ? (
        <DataBoundary
          isLoading={dashboard.isLoading}
          error={dashboard.error}
          onRetry={() => void dashboard.refetch()}
          isEmpty={!dashboard.data || dashboard.data.data.length === 0}
          skeleton={<DashboardSkeleton />}
          empty={
            <EmptyState
              icon={Zap}
              title="Nessuna attività da mostrare"
              description="Le attività gestite dall'app compaiono qui appena la società è configurata."
            />
          }
        >
          {dashboard.data ? (
            <div className="flex flex-col gap-6">
              <SummaryCard summary={dashboard.data.summary} />
              <section className="flex flex-col gap-3">
                <h2 id="automations-checklist-title" className="text-lg font-semibold tracking-title text-fg">
                  Checklist delle attività
                </h2>
                <ul aria-labelledby="automations-checklist-title" className="divide-y divide-line overflow-hidden rounded-lg bg-surface shadow-soft">
                  {dashboard.data.data.map((automation) => (
                    <li key={automation.key}>
                      <AutomationRow automation={automation} canWrite={canWrite} onConfigure={setConfiguring} onShowRuns={setViewingRuns} />
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          ) : null}
        </DataBoundary>
      ) : (
        <EmptyState
          icon={Lock}
          title="Sezione riservata"
          description="Le attività gestite dall'app sono visibili ad amministratori e segreteria."
        />
      )}
      <ConfigDialog automation={configuring} onClose={() => setConfiguring(null)} />
      <RunsDrawer automation={viewingRuns} onClose={() => setViewingRuns(null)} />
    </div>
  );
}
