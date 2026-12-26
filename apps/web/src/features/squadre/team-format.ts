import type { Team } from "@/features/tesserati/types";
import { TEAM_GENDER_LABEL, isTeamGender, type TeamGender } from "./team-schema";

export function genderLabelOf(team: Pick<Team, "gender">): string | null {
  return isTeamGender(team.gender) ? TEAM_GENDER_LABEL[team.gender] : null;
}

const GENDER_DOTS: Record<TeamGender, string> = {
  FEMALE: "bg-avatar-rose",
  MALE: "bg-avatar-blue",
  MIXED: "bg-avatar-emerald",
};

/** Colour of the small dot next to the gender of a team, which is always written too. */
export function dotOfGender(gender: TeamGender): string {
  return GENDER_DOTS[gender];
}

const startFormat = new Intl.DateTimeFormat("it-IT", {
  weekday: "short",
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** "sab 14 nov, 20:30". */
export function formatEventStart(iso: string): string {
  return startFormat.format(new Date(iso));
}
