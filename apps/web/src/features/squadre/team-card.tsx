import { Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { DropdownMenuItem, RowMenu, Skeleton } from "@/components/ui";
import type { Team } from "@/features/tesserati/types";
import { cn } from "@/lib/cn";
import { pluralize } from "@/lib/format";
import type { WeekLoadState } from "./api";
import { dotOfGender } from "./team-format";
import { TEAM_GENDER_LABEL, isTeamGender } from "./team-schema";

function WeekLoad({ week, teamId }: { week: WeekLoadState; teamId: string }) {
  if (week.status === "unavailable") return null;
  if (week.status === "pending") return <Skeleton className="h-5 w-3/4" />;
  const count = week.byTeam.get(teamId) ?? 0;
  return (
    <p className={cn("text-sm", count > 0 ? "font-medium text-fg" : "text-fg-muted")}>
      {count === 0 ? "Nessun impegno questa settimana" : `${pluralize(count, "impegno", "impegni")} questa settimana`}
    </p>
  );
}

export interface TeamCardProps {
  team: Team;
  week: WeekLoadState;
  onEdit?: () => void;
  onDelete?: () => void;
}

/**
 * One team, always the same three lines so that every card has the same size: the name, how many members and of which
 * gender (a dot in its colour next to the word), how many commitments this week. The name is the link to the team page
 * and its box stretches over the whole card; edit and delete sit behind the menu in the corner.
 */
export function TeamCard({ team, week, onEdit, onDelete }: TeamCardProps) {
  return (
    <div className="relative flex h-full flex-col gap-1 rounded-lg bg-surface p-5 shadow-soft transition-shadow duration-200 ease-soft hover:shadow-raised">
      <div className="flex min-h-11 items-center gap-2">
        <h2 className="min-w-0 flex-1 truncate text-base font-semibold tracking-title text-fg" title={team.name}>
          <Link
            href={`/squadre/${team.id}`}
            className="after:absolute after:inset-0 after:rounded-lg focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-focus"
          >
            {team.name}
          </Link>
        </h2>
        {onEdit || onDelete ? (
          <RowMenu name={team.name}>
            {onEdit ? (
              <DropdownMenuItem icon={<Pencil />} aria-label={`Modifica ${team.name}`} onSelect={onEdit}>
                Modifica
              </DropdownMenuItem>
            ) : null}
            {onDelete ? (
              <DropdownMenuItem icon={<Trash2 />} tone="danger" aria-label={`Elimina ${team.name}`} onSelect={onDelete}>
                Elimina
              </DropdownMenuItem>
            ) : null}
          </RowMenu>
        ) : null}
      </div>
      <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-fg-muted">
        <span>{pluralize(team.membersCount, "tesserato", "tesserati")}</span>
        {isTeamGender(team.gender) ? (
          <span className="inline-flex items-center gap-2">
            <span aria-hidden="true" className={cn("size-2 rounded-full", dotOfGender(team.gender))} />
            {TEAM_GENDER_LABEL[team.gender]}
          </span>
        ) : null}
      </p>
      <WeekLoad week={week} teamId={team.id} />
    </div>
  );
}
