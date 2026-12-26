import { Badge, OpenRow, Skeleton } from "@/components/ui";
import { formatEuro } from "@/lib/format";
import { describePlan } from "./format";
import { PlanCounters } from "./plan-counters";
import type { FeePlan, PlanStats, TeamRef } from "./types";

/** What the row can say about the people of its plan: the figures, or why it cannot (still loading, failed, no fees yet). */
export type PlanRowStats = PlanStats | { state: "loading" | "error" | "empty" };

export interface PlanRowProps {
  plan: FeePlan;
  teams: readonly TeamRef[];
  stats: PlanRowStats;
}

function Collected({ stats }: { stats: PlanRowStats }) {
  if ("state" in stats) {
    if (stats.state === "loading") return <Skeleton aria-hidden="true" className="h-5 w-40" />;
    return <p className="text-sm text-fg-muted">{stats.state === "error" ? "Anteprima non disponibile" : "Nessuna quota in questo piano"}</p>;
  }
  return (
    <p className="text-sm tabular-nums text-fg-muted">
      <span className="text-base font-semibold text-fg">{formatEuro(stats.incassatoCents)}</span> incassati su {formatEuro(stats.incassatoCents + stats.daIncassareCents)}
    </p>
  );
}

/** One plan of the society: its name and terms, how its people stand and how much of it has been collected. The whole row opens it. */
export function PlanRow({ plan, teams, stats }: PlanRowProps) {
  return (
    <OpenRow
      as="h3"
      href={`/quote/${plan.id}`}
      title={plan.name}
      badge={plan.isActive ? null : <Badge variant="neutral">Non attivo</Badge>}
      lines={[describePlan(plan, teams, 3)]}
      trailing={
        <div className="flex flex-col gap-1 sm:items-end">
          <Collected stats={stats} />
          {"state" in stats ? null : <PlanCounters stats={stats} />}
        </div>
      }
    />
  );
}
