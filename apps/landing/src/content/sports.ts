export interface SportGroup {
  id: "squadra" | "individuali";
  title: string;
  /** What the society gets for the sports of this group. */
  covers: string;
  sports: readonly string[];
}

export const SPORTS_SECTION = {
  title: "Per la tua società, qualunque sia lo sport",
  highlight: "qualunque sia lo sport",
  description:
    "Tesserati, certificati, quote, calendario e comunicazioni funzionano allo stesso modo in ogni disciplina.",
  /** The one place where volleyball is different: the championship table follows its rules. */
  note: "La classifica automatica del girone segue oggi le regole a set della pallavolo. Tutto il resto vale per ogni sport.",
} as const;

/** Volleyball is the only sport whose results the platform turns into a championship table, so it is told apart. */
export const TABLE_SPORT = "Pallavolo";

export const SPORT_GROUPS: readonly SportGroup[] = [
  {
    id: "squadra",
    title: "Sport di squadra",
    covers: "Convocazioni con i posti che scegli tu, presenze, trasferte, divise e arbitri.",
    sports: ["Pallavolo", "Basket", "Calcio", "Calcio a 5", "Pallamano", "Rugby", "Pallanuoto"],
  },
  {
    id: "individuali",
    title: "Sport individuali e corsi",
    covers: "Iscritti, certificati medici, quote e ricevute, calendario di corsi e gare.",
    sports: ["Nuoto", "Ginnastica", "Danza", "Arti marziali", "Atletica", "Tennis"],
  },
];
