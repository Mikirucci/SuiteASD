import type { ReactNode } from "react";
import { AlertTriangle, Check, Clock } from "lucide-react";
import { Avatar, Chip, OpenRow, type ChipTone } from "@/components/ui";
import { formatDayShort, formatEuro } from "@/lib/format";
import type { PersonPaymentStatus, PlanPerson } from "./types";

const STATUS: Record<PersonPaymentStatus, { tone: ChipTone; label: string; icon: ReactNode }> = {
  PAID: { tone: "success", label: "In regola", icon: <Check strokeWidth={3} /> },
  PENDING: { tone: "warning", label: "In attesa", icon: <Clock /> },
  OVERDUE: { tone: "danger", label: "Scaduta", icon: <AlertTriangle /> },
};

function nextDueNote(person: PlanPerson): string {
  if (person.nextDueDate === null) return "tutto pagato";
  return person.status === "OVERDUE" ? `scaduta il ${formatDayShort(person.nextDueDate)}` : `entro il ${formatDayShort(person.nextDueDate)}`;
}

/** The share of the total that belongs to this plan, or when it falls due; the chip always speaks about this plan. */
function planNote(person: PlanPerson): string {
  if (person.totalDueCents === 0) return person.allPlansDueCents > 0 ? "Piano in regola" : "Tutto pagato";
  return `${formatEuro(person.totalDueCents)} in questo piano, ${nextDueNote(person)}`;
}

export interface PersonRowProps {
  person: PlanPerson;
  onOpen: (person: PlanPerson) => void;
}

/** A person of a plan: who they are, where they stand in the plan and how much is still to pay in total (also 0). */
export function PersonRow({ person, onOpen }: PersonRowProps) {
  const { tone, label, icon } = STATUS[person.status];
  const teams = person.teams.map((team) => team.name).join(", ");
  return (
    <OpenRow
      title={person.memberName}
      leading={<Avatar name={person.memberName} decorative />}
      lines={[teams || "Nessuna squadra", planNote(person)]}
      onOpen={() => onOpen(person)}
      trailing={
        <>
          <Chip tone={tone} icon={icon}>
            {label}
          </Chip>
          <span className="flex items-baseline gap-2 sm:min-w-28 sm:flex-col sm:items-end sm:gap-0">
            <span className="text-base font-semibold tabular-nums text-fg">{formatEuro(person.allPlansDueCents)}</span>
            <span className="text-xs text-fg-muted">da pagare in tutto</span>
          </span>
        </>
      }
    />
  );
}
