# Procedura di violazione dei dati personali (data breach)

**Versione 1.0 — 12 dicembre 2026.** Basi: GDPR artt. 4(12), 33, 34; Linee guida EDPB 9/2022; indicazioni del Garante sul data breach (<https://www.garanteprivacy.it/it/data-breach>), con notifica tramite la procedura telematica del Garante (<https://servizi.gpdp.it/databreach/s/1>). Prima di una notifica si apre il portale per verificare che l'indirizzo e il modulo siano ancora quelli.

## 1. Che cos'è

Una violazione di sicurezza che comporta, anche per errore, **distruzione, perdita, modifica, divulgazione non autorizzata o accesso** a dati personali. Esempi in SuiteASD: un account amministratore compromesso; un certificato medico visibile a chi non deve; un backup o un disco perso o non cifrato; un'email con dati di un minore alla persona sbagliata; un database esposto; un ransomware sul server; un'esportazione inviata a un indirizzo errato; una perdita di dati senza copia.

## 2. Ruoli e contatti

| Ruolo | Chi | Contatto |
| --- | --- | --- |
| Titolare | La società cliente | Email dell'amministratore, raccolta alla registrazione e tenuta aggiornata |
| Responsabile | Il gestore ({{GESTORE_NOME}}) | **{{GESTORE_EMAIL_PRIVACY}}**, telefono reperibile **{{GESTORE_TELEFONO_REPERIBILE}}** |
| Sostituto | Persona di fiducia indicata dal gestore (ferie, malattia) | Nel promemoria di continuità (policy di sicurezza §5) |

La casella **{{GESTORE_EMAIL_PRIVACY}}** si legge **ogni giorno**, anche nei festivi in caso di allarme: il tempo di 72 ore della società parte quando il responsabile la avvisa.

## 3. Passi

| # | Quando | Chi | Azione |
| --- | --- | --- | --- |
| 1 | **T0**: si viene a sapere | Chiunque | Segnalare subito al gestore. **Non cancellare nulla**: conservare log, copie, email. Annotare ora e come si è saputo |
| 2 | T0 + **2 ore** | Gestore | **Contenere**: revocare sessioni e chiavi, bloccare gli account coinvolti, isolare il server se serve, ruotare i segreti esposti (chiave di firma dei token, password del database, chiave del fornitore email, credenziali delle copie, chiave di cifratura), ripristinare i permessi |
| 3 | T0 + **8 ore** | Gestore | **Valutare**: quali dati, quanti interessati e di quali società, minori? dati sanitari? cifrati? Stimare il rischio: nessuno / rischio / **rischio elevato**. Aprire una voce nel registro delle violazioni |
| 4 | Entro **24 ore** da T0 | Gestore → società | **Avvisare ogni società coinvolta** (art. 33(2)) con: natura, categorie e numero approssimativo di interessati e registrazioni, conseguenze probabili, misure prese e proposte, contatto. L'avviso parte da **{{GESTORE_EMAIL_PRIVACY}}** all'email dell'amministratore, e per telefono se si tratta di dati sanitari di minori |
| 5 | Entro **72 ore** da quando la *società* ne è a conoscenza | Società, con aiuto del gestore | Se la violazione **può presentare un rischio** per i diritti e le libertà (con dati di minori o sanitari quasi sempre): **notificare al Garante** dal portale; se oltre le 72 ore, motivare il ritardo. Se **non** c'è rischio non si notifica, ma si documenta la valutazione (art. 33(5)). La notifica può essere fatta in più fasi |
| 6 | Senza ritardo | Società | Se il rischio è **elevato**: **comunicare agli interessati** (art. 34), in linguaggio semplice, con consigli pratici (es. cambia la password); per i minori ai genitori. Non serve se i dati erano cifrati in modo robusto, se le misure successive escludono il rischio o se è sproporzionato (allora comunicazione pubblica) |
| 7 | Dopo | Gestore e società | **Rimediare e imparare**: causa, correzione, prova, aggiornamento di misure, registro e DPIA |

## 4. Quando il gestore è titolare (dati degli amministratori, fatturazione)

Il gestore stesso fa la valutazione e, se serve, **notifica al Garante entro 72 ore** e avvisa gli interessati.

## 5. Contenuto della notifica al Garante (art. 33(3))

Natura della violazione, categorie e numero approssimativo di interessati e registrazioni; contatto privacy; conseguenze probabili; misure adottate o proposte.

## 6. Messaggio tipo alla società (24 ore)

> Oggetto: Avviso di violazione dei dati — [data]
> Gentile amministratore, il [data e ora] abbiamo verificato che [che cosa è successo]. Sono coinvolti circa [numero] interessati della vostra società e questi dati: [categorie]. Conseguenze probabili: [..]. Abbiamo già [misure]. Vi proponiamo di [passi]. Il termine per la notifica al Garante è di 72 ore dal momento in cui ne siete a conoscenza: siamo a vostra disposizione per preparare la notifica. Contatto: {{GESTORE_EMAIL_PRIVACY}}, {{GESTORE_TELEFONO_REPERIBILE}}.

## 7. Registro delle violazioni (art. 33(5))

Ogni violazione, anche non notificata, con data e ora di scoperta, descrizione, dati e interessati, valutazione del rischio, decisione e motivo, misure, esito. Si conserva **5 anni**.

| Data e ora | Descrizione | Dati e interessati | Rischio | Notificata al Garante? | Comunicata agli interessati? | Misure | Chiusura |
| --- | --- | --- | --- | --- | --- | --- | --- |
| | | | | | | | |

## 8. Preparazione

1. Un **reperibile** con telefono e una casella letta ogni giorno, e un sostituto.
2. L'elenco aggiornato dei **contatti privacy di ogni società** (nell'app, alla registrazione).
3. L'accesso ai **registri** (applicazione, server web) con conservazione adeguata e il registro degli accessi ai certificati per sapere *chi* ha letto *che cosa*.
4. Il messaggio tipo del punto 6 pronto.
5. Una **prova di violazione simulata ogni 6 mesi** e una **prova di ripristino** delle copie, con registro dell'esito.
