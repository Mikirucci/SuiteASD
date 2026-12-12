# Segnaposto di configurazione dei testi legali

Tutti i testi in `docs/gdpr/` e in `docs/gdpr/pubblicazione/` usano segnaposto tra doppie graffe. **Per cambiare i dati del gestore (nuovo indirizzo, partita IVA aperta, nuova casella) si modifica un solo valore qui sotto e nella configurazione del backend**: i testi non si toccano.

> Nota: questi testi sono scritti per essere pronti all'uso, ma non sostituiscono un parere legale. Un avvocato può sempre migliorarli; se lo fa, si aumenta la versione e si pubblica di nuovo.

## 1. Dati del gestore (configurazione unica)

Il backend sostituisce questi segnaposto quando serve la pagina pubblica o genera il PDF dell'accordo. Valore attuale = quello da inserire in configurazione.

| Segnaposto | Che cosa contiene | Valore | Dove compare |
| --- | --- | --- | --- |
| `{{GESTORE_NOME}}` | Nome e cognome del gestore (persona fisica; con la ditta individuale: nome della ditta) | Michele Rucci | Termini, accordo, privacy, sub-responsabili, cookie |
| `{{GESTORE_SEDE}}` | Indirizzo completo (via, numero, CAP, città, provincia) di residenza o, aperta la partita IVA, della sede | da inserire in configurazione | Termini, accordo, privacy del gestore |
| `{{GESTORE_IDENTIFICATIVO_FISCALE}}` | Frase fiscale già pronta: «C.F. XXXXXXXXXXXXXXXX» oggi; «C.F. XXXXXXXXXXXXXXXX, P. IVA NNNNNNNNNNN» dopo l'apertura della partita IVA | da inserire in configurazione | Termini, accordo, privacy del gestore |
| `{{GESTORE_EMAIL_PRIVACY}}` | **Unica casella** per privacy e sicurezza (D1). Va letta ogni giorno: la società ha 72 ore per notificare una violazione | da inserire in configurazione (sul dominio del prodotto) | Tutte le pagine, procedure |
| `{{GESTORE_TELEFONO_REPERIBILE}}` | Telefono del reperibile per le violazioni dei dati. **Non compare nelle pagine pubbliche**, solo nelle procedure interne e nelle email di servizio alle società | da inserire in configurazione | Procedura data breach, policy di sicurezza |
| `{{GESTORE_FORO}}` | Città del foro competente: il luogo di residenza o di sede del gestore | da inserire in configurazione | Termini, accordo |

## 2. Dati della società cliente (riempiti dalla piattaforma da sola)

Questi segnaposto compaiono nell'informativa P-3, nel modello P-8 e nell'accordo P-2. Il backend li prende dalla scheda della società; se una pagina è mostrata senza una società (visitatore), compare la dicitura «la tua società sportiva».

| Segnaposto | Contenuto |
| --- | --- |
| `{{SOCIETA_NOME}}` | Denominazione |
| `{{SOCIETA_FORMA}}` | Forma giuridica (es. associazione sportiva dilettantistica) |
| `{{SOCIETA_SEDE}}` | Sede legale |
| `{{SOCIETA_IDENTIFICATIVO_FISCALE}}` | Codice fiscale e/o partita IVA |
| `{{SOCIETA_RAPPRESENTANTE}}` | Nome del legale rappresentante |
| `{{SOCIETA_EMAIL_PRIVACY}}` | Email privacy della società (raccolta alla registrazione) |
| `{{SOCIETA_DPO}}` | Frase sul DPO della società, solo se nominato (altrimenti vuota) |
| `{{MINORE_NOME}}` | Nome del minore, nelle schermate di iscrizione |
| `{{VERSIONE}}` | Versione del testo che si sta accettando |
| `{{DATA_ACCETTAZIONE}}` | Data e ora dell'accettazione |

## 3. Regole

- I segnaposto si scrivono sempre così: due graffe, nome in maiuscolo, due graffe.
- Un segnaposto non risolto **non deve mai arrivare all'utente**: il backend rifiuta di pubblicare una pagina con segnaposto di sezione 1 senza valore.
- Cambiare un dato del gestore non è una modifica del testo: non aumenta la versione e non richiede una nuova accettazione, a meno che cambi il soggetto (altra persona o altra società): in quel caso è una nuova versione di Termini e accordo.
- Il telefono del reperibile e la casella privacy vanno sempre tenuti aggiornati: sono parte della procedura di violazione dei dati.
