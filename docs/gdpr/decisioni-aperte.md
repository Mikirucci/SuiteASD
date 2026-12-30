# Decisioni e verifiche (stato al 30/12/2026)

Le decisioni D1-D10 sono state prese dal titolare del progetto il 29/11/2026 (`PIANO-UNICO.md` §2.1) e applicate ai testi versione 1.0 del 12/12/2026. Questo elenco, derivato da `docs/GDPR.md`, dice cosa è **chiuso** e cosa resta **aperto**. «T» = verifica tecnica del team; «O» = azione operativa del gestore.

> I testi non sostituiscono un parere legale: se un avvocato li rivede, si aumenta la versione.

## Chiuse

| # | Decisione / verifica | Come è chiusa |
| --- | --- | --- |
| 1 | Chi è il gestore | D1: Michele Rucci, persona fisica; dati come segnaposto in `PLACEHOLDER.md` |
| 2 | Validazione dei testi | Testi v1.0 scritti con formulazioni prudenti; la revisione di un legale è facoltativa e non blocca |
| 3 | Soglia dei 14 anni | Non serve: l'iscrizione di tutti i minori è sempre del genitore (D3); dai 14 anni accesso proprio solo con permesso del genitore |
| 4 | Iscrizione dei minorenni | D3: la fa il genitore, con dichiarazione registrata |
| 5 | Verifica della responsabilità genitoriale | Autodichiarazione registrata con data e versione; la società può chiederne conferma (testo in `testi-schermate.md`) |
| 6 | Base art. 9 per i certificati | **Corretta il 30/12/2026**: l'art. 9(2)(d) vale solo per enti con finalità politiche, filosofiche, religiose o sindacali, non per le ASD. Base: consenso esplicito (art. 9(2)(a)), raccolto dalla società con il modulo dell'Allegato A dell'informativa; l'obbligo del certificato resta di legge |
| 7 | Durate di conservazione | D5, scritte in `politica-conservazione.md` |
| 8 | Obblighi contabili | Ricevute e pagamenti 10 anni con pagatore ridotto all'essenziale (D5) |
| 9 | DPO | D6: nessun DPO; motivazione in `registro-trattamenti.md` Parte 4, riesame annuale |
| 10 | DPIA | `dpia.md` v1.0; firma del gestore; riesame 12/12/2027 |
| 11 | Foto e video | D8: non si introducono |
| 13 | Chi vede cosa nei documenti | Allenatori e staff: solo lo stato, mai il file (informativa, accordo; lavoro A4 nel prodotto) |
| 17 | Campi liberi | Scelte al posto del testo libero per i motivi di assenza (lavoro A6); avvisi accanto ai campi note |
| 18 | Registro degli accessi | Registro 6 mesi ai file dei certificati (lavoro A2) |
| 19 | Cookie e `localStorage` | Un cookie tecnico `HttpOnly` per la sessione e un segno senza dati in `localStorage`: nessun banner; descritti in `cookie.md` |
| 20 | Log del proxy | 30 giorni (`politica-conservazione.md`) |
| 21 | Notifiche push | Non si usano; se si introducono si rifà la DPIA |
| 22 | Condanne e reati | Fuori dalla piattaforma (informativa, modulo 5) |
| 23 | Forma dell'accettazione online | D2: clic con versione, data, utente, IP; secondo clic per le clausole dell'art. 1341 c.c. |
| 24 | Più società con lo stesso referente | Ogni società ha i propri dati e la propria accettazione; nessuna contitolarità |
| 25 | Tempi di risposta ai diritti | D10: 5 giorni lavorativi del gestore, 30 giorni della società (`procedura-diritti-interessati.md`) |
| 26 | Prova di ripristino | Ogni 6 mesi (`policy-sicurezza-accessi.md` §5) |
| 28 | Lista pubblica dei sub-responsabili | `sub-responsabili.md`; preavviso di 30 giorni |
| 29 | Fonti `[DA VERIFICARE]` | Risolte con le formulazioni dei testi (vedi `PIANO-UNICO.md` §5) |

## Aperte (azioni operative, non testi)

| # | Voce | Chi | Perché | Priorità |
| --- | --- | --- | --- | --- |
| 12 | **Cifratura a riposo** del disco del server (i file dei documenti e le copie sono già cifrati) | O | I testi non la dichiarano; va attivata prima dei dati reali | P0 |
| 14 | **Resend**: impostare la regione UE, accettare il DPA, verificare la certificazione DPF | O | I testi lo dichiarano | P0 |
| 15 | **Copie di sicurezza su Aruba** (object storage, data center diverso dal server), conservazione 30 giorni; accettare l'accordo art. 28 di Aruba | T, O | D7; sostituisce B2 | P0 |
| 16 | **Aruba**: contratto con accordo art. 28 e server in Italia | O | Hosting | P0 |
| 27 | Assicurazione per violazioni dei dati e responsabilità civile | U | Rischio economico | P2 |
| 30 | **Dati del gestore** in configurazione (sede, codice fiscale, casella, telefono, foro) | U | Senza, le pagine non si pubblicano (`PLACEHOLDER.md`) | P0 |
| 31 | Prova di intrusione prima del lancio pubblico | T | Policy di sicurezza §4 | P0 |
| 33 | Consenso ai dati sanitari: **casella nell'app fatta il 30/12/2026** (facoltativa, revocabile dal Profilo); resta valido anche il modulo su carta | U | La prova è nel registro delle accettazioni (`HEALTH_DATA_CONSENT`) | chiuso |
| 34 | Resend: la certificazione DPF risulta «in riesame per il rinnovo»; ricontrollarla su dataprivacyframework.gov prima di pubblicare | O | I testi la dichiarano | P0 |
| 32 | Fattura o prestazione occasionale per l'abbonamento (verificare con il commercialista) | C | D1 | P1 |

**Regola di lavoro:** nessuna società reale carica dati personali di minori o certificati finché i punti P0 aperti (12, 14, 15, 16, 30) non sono chiusi; fino ad allora solo dati di prova.
