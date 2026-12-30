# Politica di conservazione e cancellazione

**Versione 1.0 — 12 dicembre 2026.** Art. 5(1)(e) GDPR. Applica la decisione D5. È la fonte dei tempi dell'informativa privacy, dell'accordo art. 28 e del lavoro di pulizia automatica del backend.

## 1. Regole generali

1. Ogni dato personale ha un tempo massimo e un evento che lo fa partire. Alla scadenza il dato si **cancella** o si **anonimizza** (cioè resta solo ciò che non identifica più una persona).
2. La pulizia è **automatica**, di notte, e scrive un rigo nel registro tecnico (quanti record, quale categoria; mai i dati).
3. Una persona che chiede la cancellazione prima della scadenza ottiene la cancellazione, salvo che la legge imponga di tenere il dato (es. ricevute): in quel caso resta il minimo e si spiega perché ([procedura diritti](procedura-diritti-interessati.md)).
4. Il dato cancellato sparisce anche dalle copie di sicurezza entro **30 giorni**.
5. «Stagione» = anno sportivo indicato dalla società (di norma 1 settembre-31 agosto).

## 2. Tabella dei tempi

| Dato | Evento di partenza | Tempo | Cosa succede alla fine |
| --- | --- | --- | --- |
| Scheda del tesserato (anagrafica, contatti, squadre, note) | Ultima stagione di tesseramento | **2 anni** | Restano solo nome, cognome e stagioni giocate |
| Contatti di genitori e tutori | Come la scheda del figlio | **2 anni** | Cancellati |
| Certificato medico: tipo, rilascio, scadenza | Come la scheda | **2 anni** | Cancellati con la scheda |
| **File** del certificato (solo se la società lo conserva) | Scadenza del certificato | **1 stagione** | File cancellato; resta l'esito |
| Presenze, convocazioni, motivi di rifiuto | Fine della stagione | **Stagione + 1** | Restano solo aggregati di squadra, senza nomi |
| Valutazioni e statistiche individuali | Fine della stagione | **Stagione + 1** | Come sopra |
| Quote, pagamenti, ricevute, prima nota, contratti di sponsor | Chiusura dell'esercizio | **10 anni** | Cancellati; durante i 10 anni del pagatore restano solo ricevuta, importo, data, nome e codice fiscale |
| Anagrafica di arbitri e collaboratori | Ultima designazione o collaborazione | **2 anni** | Cancellata; compensi 10 anni |
| Contatti di sponsor e partner | Fine del rapporto | **2 anni** | Cancellati |
| Staff e allenatori (anagrafica) | Fine del rapporto | **2 anni** | Cancellata; compensi 10 anni |
| Bacheca e annunci | Pubblicazione | **1 anno** | Cancellati |
| Notifiche ed email (con log di consegna) | Invio | **90 giorni** | Cancellate |
| Inviti chiusi (accettati, scaduti, annullati) | Chiusura | **30 giorni** | Cancellati |
| Sessioni di accesso e dispositivi | Scadenza | **30 giorni** | Cancellate (servono a riconoscere un token rubato che ritorna) |
| Link di accesso monouso | Scadenza | **7 giorni** | Cancellati |
| Registro degli accessi ai certificati | Evento | **6 mesi** | Cancellato |
| Log di sicurezza dell'applicazione | Evento | **6 mesi** | Cancellati |
| Log del server web (IP, browser, URL) | Evento | **30 giorni** | Ruotati e cancellati |
| Risposte memorizzate per evitare richieste doppie | Richiesta | **1 giorno** | Cancellate |
| Accettazioni di termini, accordo e presa visione dell'informativa | Evento | **durata del contratto + 5 anni** | Cancellate |
| Richieste degli interessati e relativi esiti | Chiusura | **5 anni** | Cancellate |
| Registro delle violazioni dei dati | Chiusura | **5 anni** | Cancellato |
| Dati dell'amministratore (account) e della società | Fine del contratto | **2 anni** | Cancellati; dati fiscali 10 anni |
| Fatture e dati di fatturazione del gestore | Emissione | **10 anni** | Cancellati |
| Messaggi al gestore | Chiusura della richiesta | **2 anni** | Cancellati |
| **Copie di sicurezza** | Creazione | **30 giorni** | Sovrascritte |

## 3. Cancellazione di una persona

Su richiesta, o alla scadenza dei tempi, la persona viene **anonimizzata** nelle schede: nome e contatti si tolgono, restano i dati aggregati e quelli che la legge impone (ricevute, con il minimo). L'operazione è registrata. Un tesserato che ritorna dopo l'anonimizzazione è un nuovo inserimento.

## 4. Cancellazione di una società (offboarding)

| Quando | Cosa |
| --- | --- |
| Alla cessazione del contratto | La società scarica tutti i suoi dati per **30 giorni** (esportazione completa) |
| Dal 31° giorno | Il gestore cancella i dati della società entro **30 giorni** |
| Restano | Dati di fatturazione e accettazioni (come al §2); ricevute e prima nota non restano nel sistema: sono nell'esportazione che la società conserva come suo obbligo di legge |
| Copie di sicurezza | Scadono entro **30 giorni** dalla cancellazione |
| Attestazione | Su richiesta, conferma scritta di cancellazione |

## 5. Eccezioni

I tempi si sospendono (il dato si **blocca** senza usarlo) solo per: richiesta di un'autorità; contenzioso in corso o ragionevolmente prevedibile; obbligo di legge. Il blocco ha una scadenza e una nota nel registro.

## 6. Controlli

- Ogni sei mesi: si verifica che la pulizia notturna abbia girato e che nessuna tabella superi il suo tempo.
- Ogni anno: si riesaminano questi tempi con la DPIA e il registro dei trattamenti.
