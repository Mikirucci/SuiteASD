import type { ScreenName } from "./screens";

export type TopicId = "persone" | "calendario" | "soldi" | "campionato" | "logistica" | "comunicazioni";

export type TopicIcon = "users" | "calendar" | "wallet" | "trophy" | "truck" | "zap";

export interface TopicItem {
  name: string;
  /** One short sentence: what it does, in the words of a president. */
  text: string;
  /** The app does it by itself, without the administrator doing anything. */
  auto?: true;
}

export interface Topic {
  id: TopicId;
  name: string;
  icon: TopicIcon;
  /** Headline of the topic, in the voice of the promo video. */
  tagline: string;
  summary: string;
  /** The four things a visitor should notice first: shown as chips on the home and in the menu. */
  highlights: readonly string[];
  /** A photograph of the platform that shows the topic, for the topics that have a good one. */
  shot?: { screen: ScreenName; alt: string };
  items: readonly TopicItem[];
}

// Every line is a fact of the product (docs/SPEC.md, apps/api/src/jobs/catalog.ts). Six topics, six items each:
// the page is an index to scan, not a manual.
export const TOPICS: readonly Topic[] = [
  {
    id: "persone",
    name: "Persone e documenti",
    icon: "users",
    tagline: "Tutti i tesserati, in ordine.",
    summary: "Atleti, genitori e staff in un solo elenco, con i documenti sempre sotto controllo.",
    highlights: ["Tesserati", "Certificati", "Iscrizioni", "Area personale"],
    shot: {
      screen: "tesserati",
      alt: "L'elenco dei tesserati: riepilogo, ricerca, filtri per squadra e le card di ogni persona con lo stato dei documenti",
    },
    items: [
      { name: "Tesserati", text: "Scheda di ogni persona con squadra, ruolo e stato dei documenti." },
      { name: "Iscrizione da link", text: "Atleti e genitori si iscrivono da soli. Sotto i 14 anni solo tramite un genitore." },
      { name: "Scadenze dei certificati", text: "Promemoria a 30, 15 e 7 giorni dalla scadenza.", auto: true },
      { name: "Documenti mancanti", text: "Sollecito di quelli non ancora caricati.", auto: true },
      { name: "Area personale", text: "Atleti e genitori vedono solo ciò che li riguarda, anche con più figli." },
      { name: "Staff e accessi", text: "Inviti monouso di 7 giorni, con il ruolo giusto per ognuno." },
    ],
  },
  {
    id: "calendario",
    name: "Calendario e convocazioni",
    icon: "calendar",
    tagline: "Partite e convocazioni, già organizzate.",
    summary: "Crei la partita e gli atleti idonei rispondono con un tocco, senza scorrere una chat.",
    highlights: ["Partite", "Allenamenti", "Convocazioni", "Presenze"],
    items: [
      { name: "Calendario", text: "Partite, allenamenti e trasferte, con export iCal e import da file .ics." },
      { name: "Solo atleti idonei", text: "Con il certificato scaduto non si viene convocati." },
      { name: "Convocazioni", text: "Partono a qualche giorno dalla gara, senza che tu le mandi.", auto: true },
      { name: "Solleciti", text: "Chi non ha risposto viene ricontattato.", auto: true },
      { name: "Risposte in diretta", text: "Il contatore «5/12 confermate» si aggiorna a ogni risposta." },
      { name: "Presenze", text: "Agli allenamenti, con storico e percentuale di ogni atleta." },
    ],
  },
  {
    id: "soldi",
    name: "Quote e bilancio",
    icon: "wallet",
    tagline: "Quote incassate, spese sotto controllo.",
    summary: "Ogni euro che entra o esce, con il suo stato e la sua categoria.",
    highlights: ["Quote", "Ricevute", "Bilancio", "Sponsor"],
    items: [
      { name: "Piani di quota", text: "Per squadra, con rate e data di scadenza." },
      { name: "Pagamenti", text: "Registri contanti, bonifico o carta. I genitori premono «Ho pagato»." },
      { name: "Ricevute numerate", text: "In PDF, appena registri il pagamento.", auto: true },
      { name: "Promemoria e solleciti", text: "Prima e dopo la scadenza, ad atleti e genitori.", auto: true },
      { name: "Bilancio e report", text: "Entrate e uscite per categoria, con il PDF per il commercialista." },
      { name: "Sponsor", text: "Contratti, importi e scadenze, con avviso prima che finiscano.", auto: true },
    ],
  },
  {
    id: "campionato",
    name: "Campionato e squadre",
    icon: "trophy",
    tagline: "Classifiche che si aggiornano da sole.",
    summary: "Inserisci il risultato e la classifica si ricalcola. I numeri della stagione, senza foglio a parte.",
    highlights: ["Classifiche", "Tornei", "Statistiche", "Squadre"],
    shot: {
      screen: "classifica",
      alt: "La classifica del girone B di Serie D con Aquile Volley al primo posto con 32 punti",
    },
    items: [
      { name: "Classifica del girone", text: "Punti, posizioni e quozienti si ricalcolano a ogni risultato.", auto: true },
      { name: "Punteggio configurabile", text: "Vittorie, quoziente set e quoziente punti." },
      { name: "Tornei", text: "Gironi e classifica per ognuno." },
      { name: "Importazione", text: "Partite e risultati da file CSV, set per set se vuoi." },
      { name: "Statistiche", text: "I numeri della società, con la spiegazione di come leggerli." },
      { name: "Squadre", text: "Allenatori e atleti collegati, ognuno con i suoi accessi." },
    ],
  },
  {
    id: "logistica",
    name: "Logistica e organizzazione",
    icon: "truck",
    tagline: "Il resto della società, nello stesso posto.",
    summary: "Palestre, trasferte, divise e arbitri: quello che oggi vive in fogli a parte.",
    highlights: ["Palestre", "Trasferte", "Divise", "Arbitri"],
    items: [
      { name: "Palestre", text: "Impianti, indirizzi e orari, con i costi collegati al bilancio." },
      { name: "Trasferte", text: "Mezzi, posti e costi di ogni trasferta." },
      { name: "Divise", text: "Taglie, magazzino e assegnazioni a ogni tesserato." },
      { name: "Arbitri", text: "Designazioni e rimborsi." },
      { name: "Allegati", text: "Contratti e documenti in PDF, JPG o PNG fino a 5 MB." },
      { name: "Costi nel bilancio", text: "Palestre, divise e trasferte finiscono tra le uscite." },
    ],
  },
  {
    id: "comunicazioni",
    name: "Comunicazioni e automazioni",
    icon: "zap",
    tagline: "Tu pensi alla squadra. Al resto, l'app.",
    summary: "Dieci attività ripetitive che l'app svolge al posto tuo, ognuna visibile e disattivabile.",
    highlights: ["Bacheca", "Notifiche", "Automazioni", "Registro"],
    shot: {
      screen: "automazioni",
      alt: "La schermata delle automazioni: 10 attività su 10 attive e, per ognuna, orari, soglie e registro",
    },
    items: [
      { name: "Bacheca", text: "Comunicazioni alla società, anche programmate, al posto delle chat." },
      { name: "Notifiche", text: "Nell'app e per email, con le preferenze di ognuno." },
      { name: "Dieci automazioni", text: "Soglie, giorni, ora e canali si scelgono per ciascuna." },
      { name: "Registro", text: "Ogni esecuzione resta scritta e consultabile." },
      { name: "Avvisi all'amministrazione", text: "Pagamenti ricevuti, documenti caricati, nuove iscrizioni.", auto: true },
      { name: "Riepilogo", text: "Quote scadute e documenti da sistemare in un solo avviso.", auto: true },
    ],
  },
];

export interface Automation {
  name: string;
  description: string;
}

/** The ten automations of the platform (apps/api/src/jobs/catalog.ts), in the order of its dashboard. */
export const AUTOMATIONS: readonly Automation[] = [
  { name: "Ricordare le quote", description: "Promemoria prima della scadenza e solleciti dopo, ad atleti e genitori." },
  { name: "Controllare i certificati", description: "Avvisa atleti e genitori quando un documento sta per scadere o è scaduto." },
  { name: "Sollecitare i documenti mancanti", description: "Ricorda i documenti richiesti che non sono ancora stati caricati." },
  { name: "Inviare le convocazioni", description: "Le manda a qualche giorno dalla gara e ricorda a chi non ha risposto." },
  { name: "Aggiornare le classifiche", description: "Si ricalcolano a ogni risultato inserito. Sempre attiva." },
  { name: "Emettere le ricevute", description: "La ricevuta numerata parte appena registri un pagamento." },
  { name: "Avvisare atleti e genitori", description: "Recapita le notifiche in coda e riprova se un invio non va a buon fine." },
  { name: "Avvisare l'amministrazione", description: "Pagamenti ricevuti, documenti caricati e nuove iscrizioni, subito." },
  { name: "Riepilogo per l'amministrazione", description: "Quote scadute e documenti da sistemare, riassunti in un avviso." },
  { name: "Contratti sponsor in scadenza", description: "Avvisa l'amministrazione prima che un contratto scada." },
];

/** Link of a topic on the features page: the target of the menu, the home and the in-page navigation. */
export function topicHref(id: TopicId): string {
  return `/funzionalita#${id}`;
}
