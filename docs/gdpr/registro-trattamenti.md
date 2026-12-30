# Registro dei trattamenti (art. 30 GDPR)

**Versione 1.1 — 30 dicembre 2026.** Il registro è in forma scritta ed elettronica, aggiornato e a disposizione del Garante. Le associazioni che trattano dati particolari rientrano nell'obbligo (art. 30(5); FAQ del Garante dell'8 ottobre 2018). Tempi: [politica di conservazione](politica-conservazione.md).

## Parte 1 — Registro del TITOLARE (modello per la società sportiva) — art. 30(1)

**Titolare:** {{SOCIETA_NOME}}, {{SOCIETA_SEDE}}, {{SOCIETA_EMAIL_PRIVACY}}. **Contitolare:** nessuno. **DPO:** {{SOCIETA_DPO}}. **Responsabile:** {{GESTORE_NOME}} (accordo art. 28, versione {{VERSIONE}}).

| # | Trattamento | Finalità | Interessati | Dati | Destinatari | Extra-UE | Conservazione | Misure |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| T1 | Anagrafica dei tesserati e delle squadre | Rapporto associativo, tesseramento | Atleti (anche minori) | Nome, cognome, data e luogo di nascita, sesso, CF, email, telefono, indirizzo, ruolo, taglia, stato, note | Segreteria, amministratori; allenatori e staff (sola lettura); gestore e sub-responsabili; federazione o ente per il tesseramento | No | Rapporto + 2 anni, poi solo nome, cognome, stagioni | Accesso per ruolo, HTTPS, copie cifrate, isolamento per società |
| T2 | Account e accessi | Autenticare e proteggere | Utenti di ogni ruolo | Email, hash della password, nome, telefono, ultimo accesso, sessioni (browser), dispositivi, verifica in due passaggi (codice via email); per chi sceglie Google, conferma dell'indirizzo | Gestore, sub-responsabili; Google (titolare autonomo), solo per chi lo sceglie | No | Rapporto; sessioni +30 giorni | Hash, token ruotati e revocati, limite ai tentativi, due passaggi per amministratori e segreteria |
| T3 | Genitori e tutori | Rapporto con la famiglia; responsabilità genitoriale | Genitori, tutori, pagatori | Nome, contatti, rapporto, collegamento al minore, dichiarazione registrata | Come T1 | No | Come T1 | Come T1 |
| T4 | **Certificati medico-sportivi** (base: obbligo di legge; art. 9(2)(a), consenso esplicito raccolto dalla società) | Verifica dell'idoneità e scadenza | Atleti, anche minori | **Salute (art. 9):** tipo, rilascio, scadenza; file solo se scelto dalla società | Segreteria e amministratori (file); famiglia; allenatori e staff (solo stato) | No | Esito come T1; file scadenza + 1 stagione | File visibili solo a chi gestisce i documenti, registro degli accessi (6 mesi), file cifrati dalla piattaforma |
| T5 | Quote, pagamenti, ricevute | Contabilità, solleciti | Atleti, genitori, pagatori | Importo, scadenza, pagata il, metodo, nome ed email del pagatore (l'email si toglie quando la scheda è ridotta), riferimento, numero ricevuta | Segreteria, amministratori; consulente fiscale | No | 10 anni (pagatore ridotto all'essenziale) | Come T1 |
| T6 | Contabilità e sponsor | Prima nota, sponsorizzazioni | Referenti di sponsor, fornitori | Nome del referente, email, telefono, importi, contratti | Amministratori, consulente fiscale | No | 10 anni; contatti 2 anni dopo | Come T1 |
| T7 | Presenze e convocazioni | Organizzare allenamenti e gare | Atleti | Presenza, note, risposta, motivo (scelte) | Allenatori, staff, amministratori | No | Stagione + 1, poi aggregati | Come T1; campi liberi ridotti |
| T8 | Valutazioni e statistiche | Crescita sportiva, formazioni | Atleti, minori | Voto, note, statistiche | Allenatori, amministratori, famiglia | No | Stagione + 1, poi aggregati | Come T1 |
| T9 | Notifiche ed email di servizio | Informare di scadenze, convocazioni, inviti, solleciti | Utenti | Testo, stato, preferenze, canale, esito di invio | Gestore, **Resend** (email) | **USA**: Resend vi conserva i dati di invio (DPF, clausole standard); invio da regione UE | 90 giorni nella piattaforma | TLS, accordo art. 28 con il fornitore |
| T10 | Bacheca e annunci | Comunicazioni della società | Atleti, genitori, staff | Testo, autore, squadra | Utenti della società | No | 1 anno (cancellazione a cura della società) | Accesso per ruolo |
| T11 | Arbitri e designazioni | Gare e compensi | Arbitri | Nome, email, telefono, qualifica, compenso, allegati | Amministratori, segreteria | No | Anagrafica 2 anni; compensi 10 anni | Come T1 |
| T12 | Logistica (sedi, divise, trasferte) | Organizzazione | Atleti, partner | Taglia, trasferte, indirizzi | Amministratori, staff | No | Stagione + 1 | Come T1 |
| T13 | Convenzioni | Vantaggi per i tesserati | Partner (persone fisiche), tesserati | Nome del partner, condizioni, logo | Tesserati della società | No | Validità + 1 anno | Come T1 |
| T14 | Autorizzazioni dei genitori per trasferte e attività (raccolte su modulo, fuori dalla piattaforma) | Responsabilità e sicurezza dei minori | Minori, genitori | Autorizzazione, data, versione, eventuali esigenze indicate | Amministratori, staff responsabile | No | Stagione + 1 | Come T1 |
| T15 | Consensi, accettazioni e richieste degli interessati | Dimostrare consensi, gestire diritti | Utenti | Tipo, versione, data, utente, richieste, esiti | Amministratori | No | 5 anni | Come T1 |

**Federazioni ed enti di promozione sportiva** ricevono i dati per il tesseramento come **titolari autonomi**: la società li indica nell'informativa.

## Parte 2 — Registro del RESPONSABILE (gestore) — art. 30(2)

**Responsabile:** {{GESTORE_NOME}}, {{GESTORE_SEDE}}, {{GESTORE_EMAIL_PRIVACY}}. **DPO:** nessuno (vedi sotto).

| Elemento | Contenuto |
| --- | --- |
| Titolari per conto dei quali si tratta | Le società clienti (elenco estratto dalla piattaforma e tenuto aggiornato) |
| Categorie di trattamenti | Conservazione e hosting; consultazione e aggiornamento tramite il Servizio; invio di notifiche ed email; copie di sicurezza; cancellazione e restituzione (T1-T15) |
| Trasferimenti extra-UE | Resend, Inc. (USA) per l'invio delle email, con DPF e clausole contrattuali standard. Nessun altro |
| Misure di sicurezza (art. 32) | Vedi la [policy di sicurezza](policy-sicurezza-accessi.md) e l'Allegato A dell'accordo |
| Sub-responsabili | Aruba S.p.A. (server e copie di sicurezza); Resend, Inc. (email); elenco pubblico in /sub-responsabili |
| Violazioni | [Procedura di violazione dei dati](procedura-data-breach.md) con registro |

## Parte 3 — Registro del gestore come TITOLARE autonomo

| Trattamento | Finalità | Dati | Base | Conservazione |
| --- | --- | --- | --- | --- |
| Contratto e fatturazione | Fornire e fatturare il Servizio | Nome e contatti dell'amministratore e del legale rappresentante, dati fiscali della società | 6(1)(b), 6(1)(c) | 10 anni |
| Account degli amministratori e account personali | Gestire l'accesso e l'assistenza | Nome, email, telefono, ruolo, chi si è dichiarato di essere | 6(1)(b) | Fino alla chiusura della società o alla richiesta di cancellazione |
| Risposte sulla società in registrazione | Conoscere i clienti e migliorare il servizio | Sport, tipo di società, numero indicativo di atleti | 6(1)(f) | Con la società; dopo, senza dati identificativi |
| Sicurezza del servizio | Registri, limite ai tentativi, difesa da abusi | IP, browser, orari | 6(1)(f) | IP per il limite ai tentativi: in memoria; log tecnici con IP abbreviato e rotazione; sessioni 30 giorni |
| Prove di accettazione | Dimostrare accettazioni di termini e accordo | Versione, data e ora, utente, IP, browser | 6(1)(f) | Contratto + 5 anni (IP e browser tolti alla chiusura o cancellazione) |
| Corrispondenza e assistenza | Rispondere a richieste | Messaggio e contatti | 6(1)(b), 6(1)(f) | 2 anni |

## Parte 4 — Perché non c'è un DPO

Il gestore **non nomina un responsabile della protezione dei dati** (decisione D6, art. 37 GDPR). Motivi:

1. Non è un'autorità o un organismo pubblico.
2. Le sue attività principali non consistono in trattamenti che richiedono un **monitoraggio regolare e sistematico degli interessati su larga scala**: SuiteASD non osserva né traccia le persone, ma tiene schede che la società aggiorna.
3. Non tratta **su larga scala** categorie particolari di dati: i dati sulla salute sono limitati a tipo, rilascio e scadenza del certificato, con il file facoltativo scelto dalla società; per volumi e numero di persone (Linee guida WP243: numero di interessati, volume, durata, estensione geografica) il trattamento è di piccola scala.
4. Tratta quei dati **per conto delle società**, che ne sono titolari.

**Riesame:** la valutazione si rifà ogni anno e **subito** se il servizio supera circa 10.000 interessati, se si introducono foto o video, se si trattano più dati sanitari o se un'autorità lo richiede. Se un consulente legale giudicasse necessario un DPO, si nomina un DPO esterno senza modifiche al prodotto. Contatto per ogni tema privacy: **{{GESTORE_EMAIL_PRIVACY}}**.
