"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { Button, EmptyState, ErrorState, RowList, SkeletonRows, StatGroup, StatGroupSkeleton, StatTile } from "@/components/ui";
import { usePermission } from "@/hooks/use-permission";
import { describeError } from "@/lib/api";
import { formatEuro, pluralize } from "@/lib/format";
import { ResourceFormDialog, type ResourceDialogState } from "../crud/resource-form-dialog";
import { kitsConfig } from "../resources/kits";
import type { Kit } from "../types";
import { useKitGroups } from "./api";
import { KitGroupRow } from "./kit-group-row";

/** The wardrobe of the society: totals on top, then one row for each item. The pieces, with search and filters, are inside each of them. */
export function KitsOverview() {
  const canWrite = usePermission(kitsConfig.writePermission);
  const groups = useKitGroups();
  const [form, setForm] = useState<ResourceDialogState<Kit> | null>(null);

  if (groups.isLoading) {
    return (
      <div className="flex flex-col gap-6">
        <StatGroupSkeleton label="Caricamento delle divise" />
        <SkeletonRows rows={3} label="Caricamento dei capi" />
      </div>
    );
  }
  if (groups.error || !groups.data) {
    return <ErrorState title="Divise non disponibili" message={describeError(groups.error)} onRetry={() => void groups.refetch()} />;
  }

  const list = groups.data.data;
  const sum = (pick: (group: (typeof list)[number]) => number) => list.reduce((total, group) => total + pick(group), 0);
  const newButton = canWrite ? (
    <Button leftIcon={<Plus />} onClick={() => setForm({ mode: "create" })}>
      {kitsConfig.copy.newLabel}
    </Button>
  ) : undefined;

  return (
    <div className="flex flex-col gap-6">
      {list.length > 0 ? (
        <StatGroup label="Rendiconto delle divise">
          <StatTile label="Capi" value={sum((group) => group.total)} note={pluralize(list.length, "tipo di capo", "tipi di capo")} />
          <StatTile label="Assegnati" value={sum((group) => group.assigned)} note="in mano ai tesserati" />
          <StatTile label="In magazzino" value={sum((group) => group.inStock)} note="pronti da consegnare" />
          <StatTile label="Costo" value={formatEuro(sum((group) => group.totalCostCents))} note="registrato nel bilancio" />
        </StatGroup>
      ) : null}

      <section aria-labelledby="kit-groups-heading" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="kit-groups-heading" className="text-lg font-semibold tracking-title text-fg">
            Capi
          </h2>
          {list.length > 0 ? newButton : null}
        </div>
        {list.length === 0 ? (
          <EmptyState icon={kitsConfig.icon} title={kitsConfig.copy.emptyTitle} description={kitsConfig.copy.emptyDescription} action={newButton} />
        ) : (
          <RowList label="Capi">
            {list.map((group) => (
              <KitGroupRow key={group.item} group={group} />
            ))}
          </RowList>
        )}
      </section>

      <ResourceFormDialog config={kitsConfig} state={form} onClose={() => setForm(null)} />
    </div>
  );
}
