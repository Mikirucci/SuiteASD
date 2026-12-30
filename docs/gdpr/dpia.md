# Valutazione d'impatto sulla protezione dei dati (DPIA) — SuiteASD

**Versione 1.1 — 30 dicembre 2026.** Art. 35 GDPR; criteri delle Linee guida WP248 e dell'elenco del Garante (provv. n. 467 dell'11 ottobre 2018). Titolare di questa valutazione: il gestore ({{GESTORE_NOME}}, {{GESTORE_EMAIL_PRIVACY}}), perché progetta e gestisce il trattamento; le società clienti la ricevono su richiesta come supporto alla loro. Riesame: ogni 12 mesi e a ogni cambio rilevante (foto, nuovi sub-responsabili, nuovi dati sensibili).

## 1. Perché la facciamo

Il trattamento ricade in più criteri di rischio elevato: dati di **minori** (soggetti vulnerabili), dati sulla **salute** (art. 9), **valutazioni** di persone, uso di una piattaforma online da più società. Non c'è decisione automatizzata, né monitoraggio sistematico, né larga scala di dati sanitari, ma la prudenza consiglia di documentare comunque.

## 2. Descrizione del trattamento

- **Natura:** piattaforma online per gestire tesserati, squadre, calendari, convocazioni, documenti, quote e comunicazioni di società sportive.
- **Ruoli:** società = titolare; gestore = responsabile (art. 28); fornitori = sub-responsabili (Aruba, Resend).
- **Dati e interessati:** vedi il [registro dei trattamenti](registro-trattamenti.md). Dati particolari: solo tipo, rilascio e scadenza del certificato medico; la copia del certificato solo se la società la sceglie. Niente foto, video, biometria, geolocalizzazione, pagamenti con carta, dati su condanne e reati.
- **Flusso:** i dati entrano dal tesserato o dal genitore (iscrizione, area personale) o dalla società; sono conservati nel database sul server in Italia; le copie di sicurezza cifrate vanno in un altro data center di Aruba; le email di servizio passano da Resend (invio dalla regione UE, dati di invio conservati negli USA).
- **Conservazione:** secondo la [politica di conservazione](politica-conservazione.md).

## 3. Necessità e proporzionalità

| Principio | Valutazione |
| --- | --- |
| Finalità | Determinate: gestione dell'attività sportiva. Nessun uso per marketing o profilazione |
| Base giuridica | Contratto/rapporto associativo, obbligo di legge, interesse legittimo; art. 9(2)(a), consenso esplicito raccolto dalla società, per la salute |
| Minimizzazione | Certificato: solo esito e date come dato principale; file facoltativo. Allenatori e staff senza accesso ai file. Campi liberi ridotti. Niente foto |
| Esattezza | Rettifica dall'area personale; la società aggiorna i dati sportivi |
| Conservazione | Tempi brevi e cancellazioni automatiche (notturne) |
| Informazione | Informativa a moduli per categoria, versione breve per i minori |
| Diritti | Scarico dei dati incluse le note interne; rettifica; cancellazione/anonimizzazione; procedura scritta |
| Responsabili e trasferimenti | Accordo art. 28; sub-responsabili pubblici; unico trasferimento USA coperto da DPF e clausole standard |

## 4. Rischi per le persone e misure

Scala: probabilità e gravità **bassa / media / alta**. Il rischio residuo è quello dopo le misure.

| # | Rischio | Prob. | Gravità | Misure | Residuo |
| --- | --- | --- | --- | --- | --- |
| R1 | Accesso non autorizzato ai certificati di minori (account rubato, ruolo troppo ampio) | Media | Alta | Verifica in due passaggi per amministratori e segreteria; allenatori e staff senza accesso ai file; registro di ogni accesso ai file; file facoltativo e cancellato dopo la scadenza + 1 stagione; limite tentativi; sessioni revocabili | Basso |
| R2 | Perdita o furto dei dati dal server o dalle copie | Bassa | Alta | File dei documenti cifrati dalla piattaforma; copie cifrate in un data center diverso con chiave fuori dal server; aggiornamenti e gestione vulnerabilità; prova di ripristino semestrale | Basso |
| R3 | Dati sanitari scritti in campi liberi (motivo di assenza, note) | Media | Media | Motivi di assenza come scelte, avvisi accanto ai campi note, divieto nei Termini; la società risponde dei campi liberi | Basso |
| R4 | Un genitore falso iscrive un minore | Bassa | Media | Dichiarazione registrata (data, versione); la società può chiederne conferma; invito e codice controllati dalla società | Basso |
| R5 | Valutazioni sportive viste da chi non deve o usate in modo punitivo | Bassa | Media | Visibili solo ad allenatori, amministrazione e famiglia; conservate stagione + 1; poi aggregate; possibilità di opposizione | Basso |
| R6 | Email con dati di minori recapitata alla persona sbagliata | Bassa | Media | Email di servizio con il minimo dei dati; link e non allegati; indirizzi verificati all'iscrizione | Basso |
| R7 | Un fornitore tratta i dati per scopi propri o ne subisce una violazione | Bassa | Alta | Accordi art. 28, elenco pubblico, preavviso di 30 giorni, verifica annuale dei contratti | Basso |
| R8 | Dati conservati troppo a lungo | Media | Media | Cancellazioni notturne automatiche, anonimizzazione, backup a 30 giorni; controllo annuale di ciò che si cancella a mano | Basso |
| R9 | Violazione non vista o notificata in ritardo | Bassa | Alta | Casella letta ogni giorno, reperibile, procedura scritta con tempi (24 ore alla società, 72 ore al Garante), registro delle violazioni | Basso |
| R10 | Impossibilità di rispondere ai diritti entro 30 giorni | Bassa | Media | Scarico automatico dei dati; procedura con impegno di 5 giorni lavorativi del gestore | Basso |
| R11 | Interruzione del servizio con perdita di dati sportivi | Media | Bassa | Copie giornaliere; obiettivo di ripristino 24 ore; SLA e continuità | Basso |
| R13 | Il consenso ai dati sanitari non è raccolto dalla società | Media | Media | Obbligo nell'accordo art. 28; modulo pronto nell'informativa; la piattaforma non lo registra: il gestore lo ricorda all'attivazione | Medio |
| R14 | Database non cifrato a riposo sul server | Bassa | Alta | Accesso al server solo con chiave; cifratura del disco da attivare presso il fornitore | Medio |
| R12 | Accessi di personale del gestore ai dati | Bassa | Alta | Un solo operatore con accessi personali e chiave, impegno di riservatezza, accessi ai dati solo per assistenza richiesta | Basso |

## 5. Conclusione

Con le misure indicate **nessun rischio residuo è elevato** (R13 e R14 restano medi): non serve la consultazione preventiva del Garante (art. 36). Questa conclusione vale **solo** finché restano vere le premesse: niente foto, un solo trasferimento extra-UE, certificato ridotto a esito e date con file facoltativo, verifica in due passaggi attiva, file dei documenti cifrati, consenso ai dati sanitari raccolto dalle società. Se una premessa cambia, la DPIA si rifà prima di attivare la novità.

## 6. Riesame e approvazione

| Voce | Valore |
| --- | --- |
| Approvata da | {{GESTORE_NOME}}, in qualità di responsabile e titolare dei trattamenti propri |
| Data | 12 dicembre 2026 |
| Prossimo riesame | 12 dicembre 2027, o prima in caso di: nuovi dati sensibili, foto o video, nuovi sub-responsabili, violazione grave, oltre 10.000 interessati |
| Parere dell'interessato | Non richiesto in questa fase; si raccoglie tramite le società in caso di cambi rilevanti |
