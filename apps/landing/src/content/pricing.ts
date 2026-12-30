// Prices are business hypotheses (business/03-piano-lancio.md, section 7): change them here and nowhere else.
export const SOCIETY_MEMBER_LIMIT = 150;

export interface Plan {
  id: "squadra" | "societa";
  name: string;
  /** Numeric price in euro per year; 0 means free. */
  priceEuro: number;
  /** Full price shown struck through while the plan is on promotion. */
  listPriceEuro?: number;
  audience: string;
  summary: string;
  features: readonly string[];
  featured: boolean;
}

export const PLANS: readonly Plan[] = [
  {
    id: "squadra",
    name: "Squadra",
    priceEuro: 0,
    audience: "Per un allenatore che vuole provare con una squadra.",
    summary: "Una squadra con convocazioni, presenze e scadenze dei certificati.",
    features: [
      "1 squadra",
      "Convocazioni con risposta di atleti e genitori",
      "Presenze agli allenamenti",
      "Scadenze dei certificati medici con promemoria",
    ],
    featured: false,
  },
  {
    id: "societa",
    name: "Società",
    priceEuro: 220,
    listPriceEuro: 340,
    audience: "Per presidente, segreteria e allenatori di tutta la società.",
    summary: `Tutta la società in una sola app, con prezzo fisso fino a ${SOCIETY_MEMBER_LIMIT} tesserati.`,
    features: [
      `Squadre e tesserati fino a ${SOCIETY_MEMBER_LIMIT}`,
      "Quote, solleciti e ricevute numerate in PDF",
      "Classifiche, tornei e statistiche",
      "10 automazioni con soglie, orari e registro",
      "Area personale per atleti e genitori",
      "Import da CSV e link di iscrizione",
      "Bilancio e report per il commercialista",
    ],
    featured: true,
  },
];

export const PRICE_CURRENCY = "EUR";

export function formatPrice(priceEuro: number): string {
  return priceEuro === 0 ? "Gratis" : `${priceEuro.toLocaleString("it-IT")} €`;
}
