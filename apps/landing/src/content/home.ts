export const HERO = {
  lines: ["Tu fai il presidente.", "Al resto pensa l'app."],
  /** Read by search engines and screen readers: what the product is. */
  topic: "Gestionale per società sportive",
  subtitle: "Il gestionale per la tua società sportiva: convocazioni, certificati, quote e ricevute partono da sole.",
  secondaryCta: "Guarda il video",
  imageAlt: "La home dell'amministratore: «Da fare adesso» con una quota scaduta e sei convocati senza risposta, poi i servizi della società",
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

export const VIDEO = {
  src: "/video/suiteasd-promo.mp4",
  poster: "/video/suiteasd-promo-poster.webp",
  seconds: 74,
} as const;

export const CLOSING = {
  title: "Prova la prossima convocazione senza rincorrere nessuno.",
  text: "Crei la società in due passi, porti dentro i tesserati e lasci che le automazioni facciano il resto. Una squadra è gratis.",
} as const;
