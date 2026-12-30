"use client";

import { BackLink, PageHeader, StatGroup, StatTile } from "@/components/ui";
import { formatEuro, pluralize } from "@/lib/format";
import { ResourceView } from "../crud/resource-view";
import { kitsConfig } from "../resources/kits";
import { useKitGroups } from "./api";

function decodeItem(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

/** One item of the wardrobe: its totals side by side and its pieces, with the search and the filter that only apply here. */
export function KitGroupPage({ item: segment }: { item: string }) {
  const item = decodeItem(segment);
  const groups = useKitGroups();
  const group = groups.data?.data.find((candidate) => candidate.item === item);
  const total = group?.total ?? 0;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={item} description={pluralize(total, "capo", "capi")} back={<BackLink href="/altro/divise">Tutte le divise</BackLink>} />
      {groups.data ? (
        <StatGroup label="Rendiconto del capo">
          <StatTile label="Capi" value={total} />
          <StatTile label="Assegnati" value={group?.assigned ?? 0} note="in mano ai tesserati" />
          <StatTile label="In magazzino" value={group?.inStock ?? 0} note="pronti da consegnare" />
          <StatTile label="Costo" value={formatEuro(group?.totalCostCents ?? 0)} note="registrato nel bilancio" />
        </StatGroup>
      ) : null}
      <ResourceView config={kitsConfig} extraQuery={{ item }} createPresets={{ item }} />
    </div>
  );
}
