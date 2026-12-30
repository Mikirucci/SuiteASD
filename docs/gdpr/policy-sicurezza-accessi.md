# Policy di sicurezza, gestione degli accessi, SLA e continuità

**Versione 1.1 — 30 dicembre 2026.** Art. 32 GDPR. Vale per il gestore ({{GESTORE_NOME}}) e per chiunque lo aiuti. Si legge insieme alla [procedura di violazione dei dati](procedura-data-breach.md).

## 1. Principi

Minimo necessario, accessi personali, tutto cifrato in viaggio e a riposo, nulla di segreto nel codice, ogni accesso ai dati sensibili lascia una traccia.

## 2. Accessi dei dipendenti e dei collaboratori del gestore

| Regola | Dettaglio |
| --- | --- |
| Accessi personali | Ogni persona ha il proprio accesso ai sistemi (chiave SSH personale, account nominali). Nessun account o password condivisi |
| Privilegi minimi | Si dà solo l'accesso che serve al compito, per il tempo che serve. Nessun accesso permanente al database di produzione per chi non gestisce il servizio |
| Verifica in due passaggi | Obbligatoria su tutti gli account di amministrazione (fornitori, repository di codice, posta della casella privacy) |
| Riservatezza | Chi ha accesso ai sistemi firma un impegno di riservatezza prima di ottenerlo |
| Accesso ai dati delle società | Solo per assistenza richiesta, per il tempo necessario, con traccia della richiesta; mai per curiosità né per altri scopi |
| Fine del rapporto | Revoca di accessi e chiavi **il giorno stesso**; rotazione dei segreti a cui la persona aveva accesso |
| Revisione | Ogni 6 mesi si riesamina chi ha quale accesso |

## 3. Accessi degli utenti della piattaforma

- **Ruoli:** amministratore e segreteria vedono quanto serve a gestire; allenatore e staff vedono dati sportivi e lo stato dei documenti dei tesserati delle proprie squadre, mai il file del certificato; atleta e genitore vedono i propri dati e quelli dei figli.
- **Verifica in due passaggi:** obbligatoria per amministratore e segreteria, facoltativa per gli altri.
- **Registro degli accessi** ai file dei certificati (chi, quando, se consentito), conservato 6 mesi e consultabile dall'amministratore.
- **Sessioni:** revocabili dall'utente; si chiudono a catena se un token rubato viene riusato.
- **Password:** salvate solo come hash; limite ai tentativi di accesso.
- La società toglie l'accesso a chi esce dal suo gruppo; il gestore lo ricorda negli avvisi di servizio.

## 4. Sicurezza tecnica

| Area | Misura |
| --- | --- |
| Rete | HTTPS con certificato automatico; HSTS; porte chiuse tranne quelle del server web; accesso al server solo con chiave SSH |
| Applicazione | Separazione dei dati per società; intestazioni di sicurezza; errori senza dettagli; consoli di gestione non esposte |
| Dati a riposo | File dei documenti cifrati dalla piattaforma; copie cifrate con chiave custodita anche fuori dal server. Cifratura del disco del server: da attivare presso il fornitore |
| Segreti | In file di configurazione fuori dal repository; ruotati dopo ogni sospetto di violazione e comunque ogni 12 mesi |
| Aggiornamenti | Sistema operativo, immagini e librerie aggiornati almeno **ogni mese**; correzioni di sicurezza critiche entro **7 giorni**, alte entro **30** |
| Vulnerabilità | Controllo automatico delle dipendenze; **prova di intrusione** (pen test) prima del lancio pubblico e poi ogni 12 mesi; risultati e correzioni registrati |
| Registri | Log tecnici con IP abbreviato, a rotazione; accessi ai file dei certificati 6 mesi; accesso ai log solo al gestore |
| Sviluppo | Revisione del codice prima di ogni rilascio; dati veri mai usati per i test |

## 5. SLA e continuità

| Obiettivo | Valore |
| --- | --- |
| Disponibilità mensile | **99%**, escluse manutenzioni annunciate (circa 7 ore al mese) |
| Tempo di risposta all'assistenza | **2 giorni lavorativi** |
| Tempo di risposta a un incidente di sicurezza | Presa in carico entro **2 ore** dalla segnalazione, avviso alle società entro **24 ore** |
| Obiettivo di ripristino (RTO) | **24 ore** |
| Perdita massima di dati (RPO) | **24 ore** (copia giornaliera) |
| Copie di sicurezza | Giornaliere, cifrate, in un data center Aruba diverso da quello del server, conservate **30 giorni** |
| Controllo delle copie | Controllo automatico di integrità a ogni copia; **prova di ripristino ogni 6 mesi** con registro dell'esito |
| Punto di guasto | Un solo server: in caso di guasto si ripristina da copia su un nuovo server; il piano è scritto e provato (sotto) |

**Piano di ripristino (in sintesi):** 1) accertare il guasto e avvisare le società; 2) creare un nuovo server dallo stesso schema di configurazione; 3) ripristinare l'ultima copia valida; 4) controllare che i dati siano coerenti; 5) riportare i collegamenti sul nuovo server; 6) scrivere cosa è successo e correggere la causa.

**Lavoro da solo:** poiché il gestore è una sola persona, ferie e malattie sono un rischio. Una persona di fiducia ha, in busta chiusa o in un gestore di password condiviso, le istruzioni minime per spegnere e per ripristinare il servizio e per avvisare le società.

## 6. NIS2 e Cyber Resilience Act

Alla data della versione il gestore, per dimensioni e settore, non rientra tra i soggetti obbligati dalla direttiva NIS2 (D.Lgs. 138/2024). Il riesame annuale ricontrolla il quadro: le misure sopra sono già coerenti con quanto la NIS2 chiede in generale (gestione dei rischi, incidenti, continuità, catena di fornitura, crittografia, autenticazione a più fattori). Il Cyber Resilience Act riguarda i prodotti con elementi digitali messi sul mercato: SuiteASD è un servizio online (SaaS) e non rientra salvo cambiamenti; si riverifica quando il regolamento diventa pienamente applicabile.

## 7. Fornitori

Si usano solo fornitori con un accordo art. 28 e sede in UE o con garanzie adeguate (elenco pubblico). Ogni anno si verifica che i contratti siano in vigore e che i dati restino nelle regioni indicate.

## 8. Formazione

Chi lavora con i sistemi legge questa policy e la procedura di violazione ogni 12 mesi e svolge la prova di violazione semestrale.
