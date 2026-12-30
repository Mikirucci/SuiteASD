export type GuideBlock =
  | { type: "h2"; text: string }
  | { type: "p"; text: string }
  | { type: "ul"; items: readonly string[] }
  | { type: "ol"; items: readonly string[] }
  | { type: "template"; title: string; text: string }
  | { type: "note"; title: string; text: string };

export interface Guide {
  slug: string;
  /** Page title for search results (without the brand suffix). */
  title: string;
  /** On-page headline. */
  heading: string;
  description: string;
  /** ISO date (yyyy-mm-dd). */
  publishedAt: string;
  updatedAt: string;
  intro: string;
  body: readonly GuideBlock[];
}

export const GUIDES: readonly Guide[] = [
  {
    slug: "certificati-medici-sportivi-societa",
    title: "Certificati medici della squadra sotto controllo",
    heading: "Certificati medici sportivi: come tenerli sotto controllo in una società",
    description:
      "Un metodo semplice per sapere chi ha il certificato in regola, chi sta per scadere e chi non va convocato, senza fogli sparsi.",
    publishedAt: "2026-10-23",
    updatedAt: "2026-10-23",
    intro:
      "Per una segreteria di volontari il certificato medico è la scadenza più difficile da seguire. Sono decine di date diverse, consegnate in momenti diversi, e il problema si scopre il sabato della partita.",
    body: [
      { type: "h2", text: "Cosa serve davvero sapere" },
      {
        type: "p",
        text: "Per ogni atleta bastano quattro informazioni: il tipo di certificato (agonistico o non agonistico), la data di emissione, la data di scadenza e chi lo ha consegnato. Se un atleta ne ha consegnati due, vale quello con la scadenza più lontana.",
      },
      {
        type: "p",
        text: "Conserva solo ciò che serve a gestire la scadenza. Il certificato è un dato sulla salute: meno copie ne tieni in giro, meno cose devi proteggere.",
      },
      { type: "h2", text: "Un solo elenco, ordinato per scadenza" },
      {
        type: "p",
        text: "Il metodo più semplice è un foglio unico con nome, squadra, tipo e scadenza, ordinato dalla data più vicina. I primi dieci nomi sono il lavoro del mese. Colora in rosso chi è già scaduto e in arancione chi scade entro trenta giorni.",
      },
      {
        type: "p",
        text: "Il limite del foglio è che non avvisa nessuno: sei tu che devi ricordarti di aprirlo. Per questo il passo successivo conta più dell'elenco.",
      },
      { type: "h2", text: "Quando e chi avvisare" },
      {
        type: "p",
        text: "Un'abitudine che funziona è avvisare a trenta, quindici e sette giorni dalla scadenza e il giorno stesso. Il primo avviso lascia il tempo di prenotare la visita, l'ultimo è un sollecito.",
      },
      {
        type: "p",
        text: "Per i minorenni avvisa anche un genitore, perché è lui che prenota la visita. Un messaggio all'atleta quattordicenne da solo spesso resta senza risposta.",
      },
      { type: "h2", text: "Cosa fare con un certificato scaduto" },
      {
        type: "p",
        text: "Decidi la regola prima che serva e scrivila: l'atleta con il certificato scaduto non viene convocato finché non consegna quello nuovo. Le regole su chi può scendere in campo dipendono dal campionato e dalla federazione, quindi controlla quelle del tuo comitato.",
      },
      {
        type: "p",
        text: "Se si fa un'eccezione, che abbia un nome e un motivo scritti. Quando qualcuno chiederà conto di quella decisione, la risposta sarà già lì.",
      },
      { type: "h2", text: "La verifica di fine mese" },
      {
        type: "ol",
        items: [
          "Ordina l'elenco per data di scadenza.",
          "Contatta chi scade nei prossimi trenta giorni, genitori inclusi per i minorenni.",
          "Controlla che nessun convocato del fine settimana abbia il certificato scaduto.",
          "Segna chi ha consegnato quello nuovo e aggiorna la data.",
        ],
      },
      {
        type: "note",
        title: "Come lo fa SuiteASD",
        text: "Ogni documento ha la sua scadenza. Atleta e genitori ricevono i promemoria a 30, 15 e 7 giorni e il giorno stesso, con soglie che scegli tu. Un certificato scaduto non permette la convocazione, e solo l'amministratore può fare un'eccezione, che resta registrata. Atleti e genitori caricano il documento dalla loro area e la scadenza si aggiorna da sola.",
      },
      {
        type: "p",
        text: "Questa guida dà indicazioni organizzative generali e non è un parere medico o legale. La validità di un certificato e gli obblighi della tua società dipendono dal tipo di attività e dal tuo ente: verifica con la tua federazione o con il medico dello sport.",
      },
    ],
  },
  {
    slug: "convocazioni-pallavolo",
    title: "Convocazioni pallavolo senza rincorrere nessuno",
    heading: "Convocazioni di pallavolo: come organizzarle senza rincorrere nessuno",
    description:
      "Un metodo in cinque mosse e due modelli di messaggio pronti per convocare una squadra di pallavolo e sapere chi c'è prima del sabato.",
    publishedAt: "2026-10-23",
    updatedAt: "2026-10-23",
    intro:
      "Convocare dodici persone sembra facile, finché non diventano dodici conversazioni separate, due genitori che rispondono per lo stesso figlio e un «forse» che sul campo vale un'assenza.",
    body: [
      { type: "h2", text: "Perché il gruppo WhatsApp non basta" },
      {
        type: "p",
        text: "Nel gruppo la convocazione scivola in alto dopo tre messaggi. Le risposte arrivano a pezzi, qualcuno scrive «vediamo», e la sera prima rifai il conto a mano scorrendo la chat. Il lavoro è tuo, e si ripete ogni settimana.",
      },
      { type: "h2", text: "Un metodo in cinque mosse" },
      {
        type: "ol",
        items: [
          "Scegli la lista tre o quattro giorni prima: abbastanza presto perché le famiglie si organizzino, abbastanza tardi perché il quadro sia chiaro.",
          "Manda a ogni atleta e al suo genitore un messaggio con tutto dentro: avversario, data, ora, luogo e orario di ritrovo.",
          "Chiedi una risposta chiara, sì o no, con una scadenza.",
          "Fai un solo sollecito a chi non ha risposto, due giorni prima della gara.",
          "Tieni in lista le riserve: chi dice no libera il posto per un'altra.",
        ],
      },
      { type: "h2", text: "Due messaggi pronti da copiare" },
      {
        type: "template",
        title: "Convocazione",
        text: "Convocazione: Aquile Volley - Delfini Volley, sabato 14 novembre, ore 20:30, Palazzetto. Ritrovo alle 19:45 in palestra. Rispondi entro giovedì sera: ci sei o non ci sei? Se non ci sei, scrivimi il motivo, così chiamo una riserva.",
      },
      {
        type: "template",
        title: "Sollecito",
        text: "Ciao, mi manca ancora la tua risposta per sabato. Ci sei? Mi basta un sì o un no entro stasera, grazie.",
      },
      { type: "h2", text: "Una soglia decisa in anticipo" },
      {
        type: "p",
        text: "Scegli prima della settimana il numero sotto il quale chiami le riserve, ad esempio nove conferme a due giorni dalla gara. Avere la soglia scritta toglie l'ansia dell'ultimo momento e ti evita di decidere sotto pressione.",
      },
      { type: "h2", text: "Prima di inviare, controlla i certificati" },
      {
        type: "p",
        text: "Una convocazione è inutile se metà della lista ha il certificato medico scaduto. Guarda le scadenze prima di scegliere i nomi: nella nostra guida sui certificati medici trovi un metodo per tenerle in ordine.",
      },
      {
        type: "note",
        title: "Come lo fa SuiteASD",
        text: "Appena crei una partita, gli atleti idonei della squadra la vedono e rispondono con un tocco, anche i genitori per i figli. Chi ha il certificato scaduto non viene convocato. Il contatore «5/12 confermate» si aggiorna a ogni risposta, il sollecito a chi non risponde parte da solo e chi declina libera il posto per un sostituto.",
      },
    ],
  },
  {
    slug: "da-excel-e-whatsapp-a-un-gestionale",
    title: "Da Excel e WhatsApp a un gestionale in un pomeriggio",
    heading: "Da Excel e WhatsApp a un gestionale: cosa fare in un pomeriggio",
    description:
      "Cambiare strumento a stagione in corso fa paura. Cinque passi per portare anagrafica, squadre e iscrizioni in un gestionale senza perdere niente.",
    publishedAt: "2026-10-23",
    updatedAt: "2026-10-23",
    intro:
      "Cambiare strumento a stagione in corso fa paura: e se si perde qualcosa? Si può fare in un pomeriggio, senza spegnere quello che usi oggi.",
    body: [
      { type: "h2", text: "Cosa ti serve prima di cominciare" },
      {
        type: "p",
        text: "Tre cose che hai già: l'elenco dei tesserati (di solito un foglio Excel), le date di scadenza dei certificati e lo stato delle quote. Non serve che siano perfetti, basta sapere dove sono.",
      },
      { type: "h2", text: "Cinque passi" },
      {
        type: "ol",
        items: [
          "Metti in ordine l'anagrafica: una riga per persona, con nome, cognome, data di nascita, squadra ed email. Salva il foglio come file CSV.",
          "Crea la società e le squadre. La registrazione richiede due passi: prima la società, poi il tuo accesso da amministratore.",
          "Importa il CSV. Prima di salvare vedi un'anteprima, correggi le righe dubbie e confermi.",
          "Invita lo staff con un link per ruolo (amministrazione, segreteria, allenatore, staff). Il link vale una volta sola e scade dopo sette giorni.",
          "Incolla nel gruppo WhatsApp il link di iscrizione: atleti e genitori si iscrivono da soli e caricano il certificato dalla loro area, e la scadenza si aggiorna da sola.",
        ],
      },
      { type: "h2", text: "Cosa lasciare dov'è" },
      {
        type: "p",
        text: "Il gruppo WhatsApp può restare per le chiacchiere, le foto della trasferta e gli auguri. Quello che si sposta sono le cose che oggi ti costano tempo: convocazioni, scadenze e quote.",
      },
      {
        type: "p",
        text: "Se il tuo commercialista lavora ancora su Excel, tienilo finché serve: dal bilancio puoi scaricare un report in PDF del periodo che ti chiede.",
      },
      { type: "h2", text: "Il primo mese" },
      {
        type: "ul",
        items: [
          "Fai partire la prossima convocazione dal sistema e guarda quante persone rispondono entro un giorno.",
          "Controlla le soglie dei promemoria dei certificati e delle quote nelle automazioni.",
          "Chiedi ad allenatori e genitori cosa non hanno capito: è la lista delle cose da spiegare meglio.",
        ],
      },
      {
        type: "note",
        title: "Da dove si comincia in SuiteASD",
        text: "Una società nuova trova il percorso «Per iniziare» in home: crea la squadra, aggiungi i tesserati o genera il link di iscrizione, imposta le quote e pianifica il primo evento. Lo stato di ogni passo si ricava dai dati, quindi si aggiorna da solo.",
      },
    ],
  },
];

export function guideBySlug(slug: string): Guide | undefined {
  return GUIDES.find((guide) => guide.slug === slug);
}

const WORDS_PER_MINUTE = 200;

function blockText(block: GuideBlock): string {
  switch (block.type) {
    case "ul":
    case "ol":
      return block.items.join(" ");
    case "template":
    case "note":
      return block.text;
    default:
      return block.text;
  }
}

export function readingMinutes(guide: Guide): number {
  const text = [guide.intro, ...guide.body.map(blockText)].join(" ");
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}
