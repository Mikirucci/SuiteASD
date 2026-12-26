import { OpenRow, StateCounts } from "@/components/ui";
import { formatEuro, pluralize } from "@/lib/format";
import type { KitGroup } from "../types";

export function kitGroupHref(item: string): string {
  return `/altro/divise/${encodeURIComponent(item)}`;
}

/** One item of the wardrobe (every "Maglia gara", every "Tuta"): how many pieces, how many are out and what they cost. The row opens the group. */
export function KitGroupRow({ group }: { group: KitGroup }) {
  return (
    <OpenRow
      as="h3"
      href={kitGroupHref(group.item)}
      title={group.item}
      lines={[`${pluralize(group.total, "capo", "capi")}${group.totalCostCents > 0 ? ` · costo ${formatEuro(group.totalCostCents)}` : ""}`]}
      trailing={
        <StateCounts
          empty="Nessun capo"
          counts={[
            { count: group.assigned, label: group.assigned === 1 ? "assegnato" : "assegnati" },
            { count: group.inStock, label: "in magazzino" },
          ]}
        />
      }
    />
  );
}
