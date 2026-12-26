import { OpenRow } from "@/components/ui";
import { dayToDate, formatEuro, pluralize } from "@/lib/format";
import { CategoryTile } from "./category-tile";
import { formatRange } from "./period";
import type { LedgerKind, LedgerSummary } from "./types";

export interface CategoryRowProps {
  group: LedgerSummary["categories"][number];
  /** The page of the category, with the period of this page. */
  href: string;
  /** Costs read with a minus sign, incomes with a plus sign. */
  kind: LedgerKind;
}

/** All the entries of a category in the period as one row: what it holds, the days it covers and the total. The row opens the category. */
export function CategoryRow({ group, href, kind }: CategoryRowProps) {
  const count = kind === "INCOME" ? pluralize(group.count, "entrata", "entrate") : pluralize(group.count, "spesa", "spese");
  return (
    <OpenRow
      as="h3"
      href={href}
      title={group.category}
      leading={<CategoryTile category={group.category} />}
      lines={[group.names.length > 0 ? group.names.join(", ") : null, `${count} · ${formatRange({ from: dayToDate(group.firstOn), to: dayToDate(group.lastOn) })}`]}
      trailing={
        <span className="text-base font-semibold tabular-nums text-fg">
          {kind === "INCOME" ? "+" : "−"} {formatEuro(group.totalCents)}
        </span>
      }
    />
  );
}
