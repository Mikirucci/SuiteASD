"use client";

import { Select } from "@/components/ui/select";
import type { CompetitionScope } from "./use-competition-scope";

const KIND_LABEL = { LEAGUE: "Campionato", TOURNAMENT: "Torneo" } as const;

export interface ScopePickerProps {
  scope: CompetitionScope;
  /** For who only reads: a level with a single option is written, not offered as a choice. */
  compact?: boolean;
}

/** Season, championship or tournament, group. Each native select is disabled until its parent has options. */
export function ScopePicker({ scope, compact = false }: ScopePickerProps) {
  const levels = [
    {
      label: "Stagione",
      value: scope.season?.id,
      onSelect: scope.selectSeason,
      options: (scope.seasons.data ?? []).map((item) => ({ value: item.id, label: item.isCurrent ? `${item.name} (in corso)` : item.name })),
    },
    {
      label: "Campionato o torneo",
      value: scope.competition?.id,
      onSelect: scope.selectCompetition,
      options: (scope.competitions.data ?? []).map((item) => ({ value: item.id, label: `${item.name} (${KIND_LABEL[item.kind].toLowerCase()})` })),
    },
    {
      label: "Girone",
      value: scope.group?.id,
      onSelect: scope.selectGroup,
      options: (scope.groups.data ?? []).map((item) => ({ value: item.id, label: item.name })),
    },
  ];
  const choices = compact ? levels.filter((level) => level.options.length > 1) : levels;
  // From the narrowest to the widest: the championship matters more than the season
  const fixed = [scope.competition?.name, scope.group?.name, scope.season?.name].filter(Boolean).join(" · ");
  return (
    <div className="flex flex-col gap-3">
      {choices.length > 0 ? (
        <div className="grid gap-3 sm:grid-cols-3">
          {choices.map((level) => (
            <Select
              key={level.label}
              label={level.label}
              value={level.value ?? ""}
              onChange={(event) => level.onSelect(event.target.value)}
              options={level.options}
              disabled={level.options.length === 0}
            />
          ))}
        </div>
      ) : null}
      {compact && choices.length < levels.length && fixed ? <p className="text-base font-medium text-fg">{fixed}</p> : null}
    </div>
  );
}
