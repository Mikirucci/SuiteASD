import { StateCounts } from "@/components/ui";
import type { PlanStats } from "./types";

/** How the people of a plan stand: the late ones in red, the ones still to pay, the settled ones. */
export function PlanCounters({ stats }: { stats: Pick<PlanStats, "paidPeople" | "pendingPeople" | "overduePeople"> }) {
  return (
    <StateCounts
      empty="Nessuna persona"
      counts={[
        { count: stats.overduePeople, label: stats.overduePeople === 1 ? "scaduta" : "scadute", tone: "danger" },
        { count: stats.pendingPeople, label: "in attesa" },
        { count: stats.paidPeople, label: "in regola" },
      ]}
    />
  );
}
