export const HERO = {
  lines: ["Tu fai il presidente.", "Al resto pensa l'app."],
  /** Read by search engines and screen readers: what the product is. */
  topic: "Gestionale per società sportive",
  subtitle: "Il gestionale per la tua società sportiva: convocazioni, certificati, quote e ricevute partono da sole.",
  secondaryCta: "Guarda come funziona",
  imageAlt: "L'area di un'atleta sul telefono: il prossimo allenamento, i documenti da sistemare e le quote",
} as const;

export interface Question {
  question: string;
  answer: string;
}

/** What every president asks, and the one-line answer of the product. */
export const QUESTIONS: readonly Question[] = [
  {
    question: "Sabato siamo in dodici?",
    answer: "Atleti e genitori rispondono alla convocazione dal telefono. Tu vedi chi c'è, senza scorrere una chat.",
  },
  {
    question: "Il certificato di Sara è valido?",
    answer: "Ogni documento ha la sua scadenza. Il promemoria parte da solo e con il certificato scaduto non si viene convocati.",
  },
  {
    question: "Chi non ha ancora pagato?",
    answer: "Ogni quota ha il suo stato. Solleciti e ricevute numerate partono appena registri il pagamento.",
  },
];

export const START_STEPS = [
  { title: "Crea la società", text: "Due passi: prima la società, poi il tuo accesso da amministratore." },
  { title: "Porta dentro le persone", text: "Importi il CSV dei tesserati, oppure incolli nel gruppo il link di iscrizione." },
  { title: "Lascia lavorare le automazioni", text: "In home vedi solo quello che richiede ancora la tua attenzione." },
] as const;

export const CLOSING = {
  title: "Prova la prossima convocazione senza rincorrere nessuno.",
  text: "Crei la società in due passi, porti dentro i tesserati e lasci che le automazioni facciano il resto. Una squadra è gratis.",
} as const;

/** Who opens the app and what they find there: each role sees only its own part. */
export const ROLES = [
  {
    id: "presidente",
    label: "Presidente",
    title: "Apri e sai cosa fare",
    points: ["In cima quello che aspetta te: iscrizioni, documenti, quote, convocati senza risposta", "I numeri della società a colpo d'occhio", "Bilancio e sponsor sotto controllo"],
    shots: [{ screen: "admin-home", alt: "La home dell'amministratore con l'elenco delle cose da fare adesso" }],
  },
  {
    id: "segreteria",
    label: "Segreteria",
    title: "Quote e documenti senza rincorse",
    points: ["Chi ha pagato, chi è in attesa, chi è in ritardo", "Certificati in regola, in scadenza, scaduti o mancanti", "Ricevute numerate appena registri il pagamento"],
    shots: [
      { screen: "pagamenti", alt: "I pagamenti: incassato, da incassare, scaduto e i piani di quota" },
      { screen: "scadenze", alt: "Scadenze e documenti: quanti sono in regola, in scadenza, scaduti e mancanti" },
    ],
  },
  {
    id: "allenatore",
    label: "Allenatore",
    title: "La squadra pronta per sabato",
    points: ["Calendario di partite e allenamenti", "Convocazioni con le risposte in diretta", "Presenze agli allenamenti"],
    shots: [{ screen: "calendario", alt: "Il calendario della settimana con l'allenamento di giovedì" }],
  },
  {
    id: "famiglie",
    label: "Atleta e genitori",
    title: "Tutto dal telefono, senza installare niente",
    points: ["Rispondi alla convocazione con un tocco", "Carichi il certificato e vedi quando scade", "Controlli le quote e scarichi le ricevute"],
    shots: [
      { screen: "phone-calendario", alt: "Dal telefono: le convocazioni a cui rispondere Ci sono o Non ci sono" },
      { screen: "phone-documenti", alt: "Dal telefono: i documenti dell'atleta con il loro stato" },
      { screen: "phone-pagamenti", alt: "Dal telefono: le quote da pagare e quelle pagate" },
    ],
  },
] as const;
