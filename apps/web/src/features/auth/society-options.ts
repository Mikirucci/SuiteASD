import type { AthleteRange, Sport } from "@/lib/api";

/** The choices asked while a society signs up. The values are the ones of the API. */
export const SPORTS: ReadonlyArray<{ value: Sport; label: string }> = [
  { value: "VOLLEY", label: "Pallavolo" },
  { value: "FOOTBALL", label: "Calcio" },
  { value: "BASKETBALL", label: "Basket" },
  { value: "RUGBY", label: "Rugby" },
  { value: "SWIMMING", label: "Nuoto" },
  { value: "ATHLETICS", label: "Atletica" },
  { value: "GYMNASTICS", label: "Ginnastica" },
  { value: "DANCE", label: "Danza" },
  { value: "MARTIAL_ARTS", label: "Arti marziali" },
  { value: "TENNIS", label: "Tennis e padel" },
  { value: "MULTISPORT", label: "Polisportiva, più sport" },
  { value: "OTHER", label: "Altro" },
];

export const ATHLETE_RANGES: ReadonlyArray<{ value: AthleteRange; label: string }> = [
  { value: "UP_TO_50", label: "Fino a 50" },
  { value: "FROM_51_TO_150", label: "Da 51 a 150" },
  { value: "FROM_151_TO_300", label: "Da 151 a 300" },
  { value: "OVER_300", label: "Più di 300" },
];
