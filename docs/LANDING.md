# Sito di presentazione e vendita (`apps/landing`)

Sito pubblico di SuiteASD: serve per la pubblicità e per portare le società alla registrazione. È un'app a parte (Next.js 16, stesso stack del web) e non tocca né `apps/web` né `apps/api`. Vive su un branch separato (`feature/landing`) per non interferire con il lavoro sulla piattaforma.

## Comandi

Dalla root (o `-w apps/landing`):

| Comando | Cosa fa |
|---|---|
| `npm run dev:landing` | sviluppo su `http://localhost:3100` |
| `npm run build:landing` | build di produzione (vuole `NEXT_PUBLIC_SITE_URL` e `NEXT_PUBLIC_APP_URL`, vedi sotto) |
| `npm run lint`, `typecheck`, `test` | includono anche il landing |
| `npm run test:e2e:landing` | Playwright su build di produzione con URL di prova (porta 3100, mai un server già acceso) |
| `npm run screens -w apps/landing` | rigenera le immagini della piattaforma (leggere `apps/landing/scripts/README.md`) |

Variabili d'ambiente (`apps/landing/.env.example`):

- `NEXT_PUBLIC_SITE_URL`: indirizzo pubblico del sito (canonical, sitemap, anteprime social). In produzione è obbligatoria e deve essere `https`: la build si ferma se manca, per non pubblicare una sitemap con `localhost`.
- `NEXT_PUBLIC_APP_URL`: indirizzo dell'app SuiteASD. Tutti i pulsanti «Crea la tua società» vanno a `<APP_URL>/registrazione` e «Accedi» a `<APP_URL>/login`.

`vercel.json` ha un terzo progetto, `suiteasd-landing`, con directory `apps/landing`.

## Struttura

```
apps/landing/src/
  app/                  pagine: / , /funzionalita, /prezzi, /guide, /guide/[slug]; sitemap, robots, manifest, immagine social, 404
  components/           header, footer, FAQ (<details> nativo), JSON-LD, componenti `ui/` (stessi tratti di apps/web)
  content/              TUTTO il testo e i dati: site, nav (i tre menu), home, pricing, features (i sei argomenti e le dieci automazioni), week, faq, guides, screens (+ screens.json generato)
  features/             sezioni della home (hero, facts, questions, topics, week, start, promo-video, final-cta), pagina funzionalità (topic-section), prezzi, guide
  lib/                  env, seo (metadata), structured-data (JSON-LD), dates, cn, avatar
apps/landing/public/screens/   fotografie della piattaforma (.webp), PC in 16:10 (`laptop-*`) e telefono (`phone-*`)
apps/landing/public/video/     video di presentazione (26 MB, copia di `asserts_personal_row/SuiteASD_Promo_v2.mp4`) e fotogramma di copertina
apps/landing/scripts/          cattura immagini e dati demo
```

Regola: i testi stanno in `content/`, non nei componenti. Prezzi, limite di tesserati, numero di automazioni e dati strutturati leggono dalla stessa fonte, quindi pagina e markup non possono contraddirsi.

## Design

Stessi token della piattaforma (palette blu elettrico e menta, raggi, ombre, font Plus Jakarta Sans): il CSS importa `apps/web/src/app/globals.css`, quindi se cambiano là cambiano qui. Il sito però non eredita lo sfondo della piattaforma (bagliori e puntini): `globals.css` del landing lo azzera e rende il corpo bianco.

Regole (rifacimento del 25/10/2026, dopo che la versione scura e ricca di animazioni era stata giudicata «confusionaria»):

- **Un solo tema chiaro** per tutte le pagine, header e footer compresi. Fasce alternate bianco e grigio chiarissimo (`ink-50`). Un solo blocco colorato in tutta la pagina: la chiusura, in blu.
- **Un solo accento: il blu.** La parola chiave di ogni titolo è blu (`Highlight`); il verde menta compare solo come «fatto» (spunte). Niente sottolineature, gradienti vistosi, luci animate.
- **Forme**: tutto ciò che si preme è una pillola (`rounded-full`), ogni contenitore è `rounded-xl`, le fotografie della piattaforma dentro un contenitore sono `rounded-lg`.
- **Titoli**: 64 px nella prima schermata (`text-5xl`), 40 px nei titoli di pagina, 24-40 px nelle sezioni; un titolo, una frase sotto, mai testo che galleggia accanto.
- **Niente nomi di altre società** nelle pagine e nei dati strutturati (un test in `content.test.ts` e uno E2E lo verificano). Per questo non c'è più il confronto dei listini.
- **Fotografie vere**: nessuno schermo disegnato con i div. Il telefono è un contorno disegnato con dentro la fotografia vera; su telefono la sezione a schede mostra le schermate da telefono, perché quelle da PC sarebbero illeggibili.

Il metodo: analisi nel browser di alcuni siti di prodotto molto noti, ripreso solo lo schema (titolo grande, una frase, due pulsanti, un solo schermo del prodotto tagliato dal bordo della prima schermata, sezioni larghe con un'idea ciascuna) e nessun contenuto.

## Percorso della home (il visitatore è un presidente che deve decidere)

Otto blocchi, uno per messaggio, nell'ordine in cui un presidente se lo chiede (testi in `content/home.ts`, `content/features.ts`, `content/week.ts`):

1. **Prima schermata** (`hero`): `Tu fai il presidente. Al resto pensa l'app.`, una frase, «Crea la tua società» e «Guarda il video», e la home dell'amministratore tagliata dal bordo. L'`h1` contiene anche «Gestionale per società sportive» (solo per lettori di schermo e motori di ricerca).
2. **Tre numeri** (`facts`): 149 € l'anno per tutta la società, 10 automazioni, gratis per una squadra. Letti da `content/pricing.ts` e `content/features.ts`.
3. **Domande** (`questions`): «Sabato siamo in dodici?», «Il certificato di Sara è valido?», «Chi non ha ancora pagato?», ognuna con la risposta dell'app.
4. **Sei argomenti** (`topics`): persone e documenti, calendario e convocazioni, quote e bilancio, campionato e squadre, **logistica e organizzazione** (palestre, trasferte, divise, arbitri), comunicazioni e automazioni. Griglia a 6 colonne (4+2, 2+4, 3+3) con tre fotografie vere della piattaforma; ogni cella porta alla sua sezione di `/funzionalita`. Sostituisce le cinque schede «Tutta la società in un posto solo», giudicate confusionarie.
5. **Sport** (`sports`, testi in `content/sports.ts`): «Per la tua società, qualunque sia lo sport». Due gruppi, sport di squadra (pallavolo, basket, calcio, calcio a 5, pallamano, rugby, pallanuoto) e sport individuali e corsi (nuoto, ginnastica, danza, arti marziali, atletica, tennis), con ciò che la società ottiene in ciascuno. La pallavolo è segnata con la coppa perché è l'unico sport di cui la piattaforma calcola la classifica (regole a set, `validateMatchResult` e `DEFAULT_POINTS_RULES` nell'API): una nota lo dice, e la FAQ «Funziona per il mio sport?» ripete la stessa cosa. Il resto (tesserati, certificati, quote, calendario, convocazioni con posti configurabili, trasferte, comunicazioni) non dipende dallo sport. Nessuna voce promette classifiche per altri sport finché l'API non li supporta (`SPORTS = ['VOLLEY']`).
6. **Settimana** (`week`): sette giorni, sette lavori dell'app e due tocchi dell'amministratore. Una legenda («Automatico: lo fa l'app» e «Lo fai tu») e un'etichetta su ogni voce rendono evidente cosa è automatico.
7. **Prezzi** (`PricingPlans`): Squadra gratis e Società 149 €, prezzo fisso fino a 150 tesserati.
8. **Come si comincia** (`start`, id `video`): tre passi e il video di presentazione nel telefono, caricato solo al clic. Poi domande frequenti e chiusura blu.

### Menu di navigazione (`site-header`, `mobile-menu`, `content/nav.ts`)

Tre menu che si espandono: **Funzionalità** (i sei argomenti con le parole chiave), **Prezzi** (i due piani e le domande sui prezzi), **Guide** (le tre guide). Dati derivati da `TOPICS`, `PLANS` e `GUIDES`, quindi non possono puntare a qualcosa che non c'è (lo verifica un test). Si aprono al passaggio del mouse e al clic (un clic su un menu aperto dal mouse non lo richiude), si chiudono con Esc o uscendo con la tastiera, e un solo menu è aperto alla volta. I collegamenti sono sempre nell'HTML (anche con il pannello chiuso). Da telefono ogni menu è un `<details>` nativo dentro il pannello dell'hamburger.

### Pagina Funzionalità

Sei argomenti da sei voci ciascuno (`content/features.ts`, `TOPICS`), ognuna con una frase breve (massimo 16 parole, verificato da un test). Fasce alternate bianco e grigio; a sinistra nome, titolo e sintesi dell'argomento, a destra le voci in due colonne. Le voci che l'app fa da sola hanno un lampo verde (con testo «Automatico» per i lettori di schermo), spiegato in una riga sotto il titolo. Gli indici interni sono i sei argomenti. I dieci automatismi restano in `AUTOMATIONS` (contati nella home, non elencati).

### Movimento

Poco e motivato: il titolo della prima schermata entra dal basso, i blocchi appaiono scorrendo (solo CSS, `animation-timeline: view()`). Tutto è disattivato con «riduci animazioni» (un E2E verifica che non resti nessuna animazione attiva). La libreria `motion` non è più usata né installata.

Immagini: fotografie vere della piattaforma con la società demo «Aquile Volley». Il PC ha lo schermo 16:10 (ritagli di 976x610 pixel), il telefono 9:19,5 (390x844). Il sito ne usa solo quattro (`laptop-home`, `tesserati`, `classifica`, `automazioni`): le altre in `public/screens` sono ancora generate da `npm run screens` ma non sono più mostrate, e vanno tolte (insieme alle voci dello script) se non servono a una pagina futura.

## SEO

- Un solo `h1` per pagina, gerarchia dei titoli senza salti, `lang="it"`, canonical autoreferenziale, titolo e descrizione unici per pagina (verificati dai test).
- Dati strutturati: `Organization` e `WebSite` ovunque, `SoftwareApplication` con le offerte lette da `content/pricing.ts` (home e prezzi), `FAQPage` (home e prezzi), `BreadcrumbList` (pagine interne), `Article` (guide). Niente valutazioni o recensioni inventate.
- `sitemap.xml`, `robots.txt`, immagine social 1200x630 generata, manifest.
- Intestazioni di sicurezza: `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`. NON c'è una CSP.
- Parole chiave mappate una per pagina: home «gestionale per società sportive»; `/funzionalita` «funzionalità gestionale società sportive»; `/prezzi` «prezzi/abbonamento gestionale»; guide: «certificati medici sportivi società», «convocazioni pallavolo», «da Excel e WhatsApp a un gestionale» (le ricerche indicate in `business/03-piano-lancio.md`).
- Misure (build di produzione): Lighthouse accessibilità 100, best practice 100, SEO 100. Prestazioni 100 senza limitazioni; con la simulazione mobile di Lighthouse (4G lento, CPU 4x) 78-84, LCP 3,6 s e CLS 0. In un browser vero FCP e LCP sono 180-350 ms.

## Cosa serve prima di pubblicare (non è codice)

1. **Dominio e `NEXT_PUBLIC_SITE_URL`.** Poi inviare la sitemap a Google Search Console e a Bing Webmaster Tools.
2. **Pagine legali.** Mancano informativa privacy e dati dell'azienda (ragione sociale, P.IVA, contatti). Servono i dati veri del titolare: non sono inventati qui. Il sito non usa cookie né strumenti di analisi, quindi per ora non serve un banner.
3. **Contatto.** Non c'è un indirizzo email o un form: il sito non ne inventa uno. Quando c'è, va nel footer.
4. **Misura delle campagne.** Nessuno strumento di analisi è installato (scelta: niente cookie, niente consenso). Per le pubblicità conviene uno strumento senza cookie o l'inserimento dei parametri UTM letti dall'app alla registrazione.
5. **Acquisto dell'abbonamento.** Oggi i pulsanti portano alla registrazione dell'app; la piattaforma non ha un pagamento (nessun Stripe, nessun piano che limiti le funzioni). Per «comprare» davvero serve una decisione e lavoro su API e web: checkout, stato dell'abbonamento della società, limite di tesserati e di squadre dei piani. Finché non c'è, i prezzi della pagina sono un'offerta commerciale che il prodotto non fa rispettare.

## Ipotesi da confermare (cambiano solo `content/pricing.ts` e `content/faq.ts`)

- **Prezzi**: Squadra gratuita (1 squadra) e Società 149 euro all'anno fino a 150 tesserati. Vengono da `business/03-piano-lancio.md` (sezione 7), dove sono dichiarati ipotesi da validare con i pilota, e il file dice di non pubblicarli prima. Il valore più basso della forbice 149-199.
- **IVA**: la pagina non dice se il prezzo è con o senza IVA. Va deciso (molte ASD non la recuperano).
- **Email di avviso**: il sito dice che le notifiche arrivano nell'app e per email. Senza chiave Resend le email risultano `SKIPPED`: prima di vendere va configurata (vedi `docs/SECURITY.md`, P0.8).
- **Nessuna prova sociale**: non ci sono loghi, recensioni né numeri di società clienti, perché oggi non esistono. Quando ci saranno i pilota (`business/03`), una citazione vera con nome e ruolo è la prima cosa da aggiungere.

## Cosa il sito afferma (e dove è verificato)

Ogni frase sulle funzioni è stata controllata sul codice o sulla SPEC: soglie dei promemoria di certificati (30, 15, 7 e il giorno stesso: default in `apps/api/src/jobs/catalog.ts`), convocazioni solo per atleti idonei (`modules/convocations/auto.ts`), invio automatico a N giorni e sollecito ai non rispondenti (`convocation-dispatch`), 10 automazioni (`catalog.ts`), ricevute numerate in PDF (D-33, M-3), «Ho pagato» (D-33), import CSV con anteprima (`dryRun`), export CSV, import `.ics`, inviti monouso di 7 giorni (D-45), isolamento per società e permessi per ruolo (`docs/SECURITY.md`). Non afferma: cifratura dei dati, conformità GDPR, ricevute fiscali, pagamenti online, app per smartphone, WhatsApp o SMS, altri sport. Le pagelle non sono promosse perché la SPEC le dà per eliminate. Un test (`content.test.ts`) vieta nei testi trattini lunghi, segnaposto e promesse di funzioni assenti.

## Limiti noti

- Le immagini della piattaforma invecchiano quando l'interfaccia cambia (refactoring in corso): vanno rigenerate con `npm run screens -w apps/landing` e controllate a vista.
- Nel seed demo ogni documento è senza file, quindi con la regola D-39 le schermate mostrano 354 documenti mancanti. Lo script delle immagini dà un file ai documenti solo nel suo database temporaneo; il seed vero (`apps/api/prisma/seed/members-documents.ts`) dice «nessuno manca» ma non lo ottiene più. Va allineato da chi segue la piattaforma.
- L'immagine social usa il font di sistema del renderer (non Plus Jakarta Sans) e non ha il grassetto.
- Nessuna CSP (richiede un nonce con i `script` inline di Next).
