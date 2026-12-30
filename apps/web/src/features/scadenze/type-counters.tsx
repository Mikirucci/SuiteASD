import { StateCounts } from "@/components/ui";
import type { TypeStats } from "./types";

/** How the people of a document type stand: who must bring it back first, then who is about to, then who is in order. */
export function TypeCounters({ stats }: { stats: TypeStats }) {
  return (
    <StateCounts
      empty="Nessuna persona"
      counts={[
        { count: stats.expiredPeople, label: stats.expiredPeople === 1 ? "scaduto" : "scaduti", tone: "danger" },
        { count: stats.missingPeople, label: stats.missingPeople === 1 ? "mancante" : "mancanti", tone: "danger" },
        { count: stats.expiringPeople, label: "in scadenza", tone: "warning" },
        { count: stats.validPeople, label: "in regola" },
      ]}
    />
  );
}
