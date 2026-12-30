export interface WeekDay {
  day: string;
  /** What the app does by itself, or what the administrator does (`mine`). */
  text: string;
  mine?: boolean;
}

/**
 * A typical week of the demo society with the automations on: seven jobs of the app, two taps of the administrator.
 * Every line is a fact of the product (apps/api/src/jobs/catalog.ts); the names and the numbers are example data.
 */
export const WEEK: readonly WeekDay[] = [
  { day: "Lunedì", text: "Promemoria delle quote a chi deve pagare" },
  { day: "Martedì", text: "Il certificato di Luca scade tra 7 giorni: promemoria inviato" },
  { day: "Mercoledì", text: "Convocazione inviata a tutte le atlete" },
  { day: "Giovedì", text: "Sollecito a chi non ha ancora risposto" },
  { day: "Venerdì", text: "Registri un pagamento", mine: true },
  { day: "Venerdì", text: "Ricevuta numerata emessa e inviata" },
  { day: "Sabato", text: "Inserisci il risultato della partita", mine: true },
  { day: "Sabato", text: "Classifica ricalcolata" },
  { day: "Domenica", text: "Riepilogo per l'amministrazione: cosa resta da sistemare" },
];
