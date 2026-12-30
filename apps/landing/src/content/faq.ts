import { SOCIETY_MEMBER_LIMIT } from "./pricing";

export interface FaqItem {
  question: string;
  answer: string;
}

export const GENERAL_FAQ: readonly FaqItem[] = [
  {
    question: "Devo lasciare il gruppo WhatsApp?",
    answer:
      "No. Il gruppo può restare per le chiacchiere. Convocazioni, scadenze e quote stanno in SuiteASD: atleti e genitori rispondono dall'app e tu vedi chi ha confermato senza scorrere i messaggi.",
  },
  {
    question: "Posso portare i dati che ho già in Excel?",
    answer:
      "Sì. Importi l'elenco dei tesserati da un file CSV, gli eventi da un file di calendario (.ics) e le partite di un girone da un CSV. Prima di salvare vedi un'anteprima. Per far entrare atleti e genitori generi un link di iscrizione da mandare nel gruppo.",
  },
  {
    question: "Genitori e atleti devono installare qualcosa?",
    answer:
      "No. SuiteASD funziona dal browser del telefono e del computer. Ognuno ha la sua area personale con documenti, pagamenti, calendario e convocazioni. Un genitore può collegare più figli allo stesso accesso.",
  },
  {
    question: "Cosa succede se un atleta ha il certificato scaduto?",
    answer:
      "Viene segnalato e non può essere convocato. Solo l'amministratore può fare un'eccezione, e l'eccezione resta registrata. Atleta e genitori ricevono i promemoria prima della scadenza, con soglie che scegli tu.",
  },
  {
    question: "Le ricevute sono documenti fiscali?",
    answer:
      "Sono ricevute di quota numerate in PDF, generate quando registri un pagamento. Per gli obblighi fiscali della tua società confrontati con il tuo commercialista: dal bilancio puoi scaricargli un report in PDF del periodo che ti chiede.",
  },
  {
    question: "Si può pagare la quota online dall'app?",
    answer:
      "Non ancora. Il genitore preme «Ho pagato», l'amministrazione verifica e registra il pagamento (contanti, bonifico o carta) e la ricevuta parte da sola. I pagamenti online sono pensati per una fase successiva.",
  },
  {
    question: "Chi vede i dati dei tesserati?",
    answer:
      "Ogni ruolo vede solo ciò che gli serve: amministratore, segreteria, allenatore, staff, atleta e genitore hanno permessi diversi, applicati dal server e non solo nella schermata. I dati di una società sono separati da quelli di tutte le altre. I certificati medici e i dati dei minori sono dati delicati: informativa e consensi restano responsabilità della società.",
  },
  {
    question: "Funziona per il mio sport?",
    answer:
      "Sì per tutto ciò che riguarda la società: tesserati, certificati, quote, calendario, convocazioni (con i posti che scegli tu), trasferte e comunicazioni. L'unica parte legata a uno sport è la classifica automatica del girone, che oggi segue le regole a set della pallavolo.",
  },
];

export const PRICING_FAQ: readonly FaqItem[] = [
  {
    question: "Il prezzo cambia con il numero di tesserati?",
    answer: `No, entro il limite del piano. Il piano Società ha un prezzo annuale fisso per tutta la società fino a ${SOCIETY_MEMBER_LIMIT} tesserati: un presidente sa in anticipo quanto spende.`,
  },
  {
    question: "Posso provare prima di pagare?",
    answer:
      "Sì: con il piano Squadra provi convocazioni, presenze e scadenze con una squadra, senza pagare. Quando vuoi portare dentro tutta la società passi al piano Società.",
  },
  {
    question: "Posso esportare i miei dati se smetto?",
    answer:
      "Sì. L'elenco dei tesserati si esporta in CSV, gli eventi in un file di calendario e il bilancio in un report PDF, quando vuoi.",
  },
  {
    question: "Il piano include le email di avviso?",
    answer:
      "Sì. Le notifiche arrivano nell'app e per email, e per ogni automazione scegli i canali. Ogni persona può anche disattivare i tipi di avviso che non le servono.",
  },
];
