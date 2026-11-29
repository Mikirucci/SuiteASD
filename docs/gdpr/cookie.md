# Cookie e archiviazione nel browser (P-6)

> **BOZZA DA FAR VALIDARE.** Versione `1.0-bozza`, 29/11/2026. Decisioni applicate: D1, D9. Pagina pubblica `/cookie`.
> Rispecchia il codice a questa data (`apps/web/src/lib/api/token-store.ts`): va aggiornata se cambia.

SuiteASD **non usa cookie**: né di profilazione, né pubblicitari, né statistici, né di terze parti. Per questo non ti
chiediamo un consenso e non vedi un banner.

Per tenerti collegato salviamo nel tuo browser **una sola informazione tecnica**, necessaria al servizio:

| Nome | Dove | A cosa serve | Quanto dura |
| --- | --- | --- | --- |
| `suiteasd.refreshToken` | Archiviazione locale del browser (`localStorage`) | Ti mantiene collegato quando ricarichi la pagina o apri un'altra scheda, senza rifare l'accesso | Fino a **30 giorni** dall'ultimo rinnovo, oppure finché esci |

Il codice di accesso a breve durata (15 minuti) resta solo nella memoria della pagina e non viene salvato.

**Come cancellarla:** premi «Esci» (la cancelliamo noi e chiudiamo la sessione anche sul server), oppure da «Il tuo
account» esci da tutti i dispositivi, oppure cancella i dati del sito dalle impostazioni del browser.

Il Gestore non usa strumenti di statistica o tracciamento. Se un giorno li introdurrà, questa pagina cambierà prima e,
dove la legge lo richiede, ti verrà chiesto il consenso.

Contatti: Michele Rucci, [casella dedicata].
