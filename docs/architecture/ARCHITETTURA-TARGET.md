# SuiteASD — Architettura target (proposta)

Stato: **PROPOSTA, da ratificare**. Nessun codice è stato toccato. Data: 2026-11-12.
Diagramma: [`architettura-target.drawio`](architettura-target.drawio) (3 pagine: deploy sul VPS, moduli del backend, percorso di migrazione). Si apre con diagrams.net o con l'estensione draw.io di VS Code.

Come leggere questo documento: la sezione 1 è la decisione in una pagina, le sezioni 2-4 spiegano perché, le sezioni 5-12 descrivono l'architettura, la 13 i costi, la 14 come si scrive il codice, la 15 come ci si arriva, la 16 cosa resta aperto.

---

## 1. Sintesi

**Richiesta:** microservizi atomici, Docker-first, un solo VPS Aruba, costo totale 10-20 euro al mese, backend che tu (sviluppatore Java/Spring Boot) puoi capire e mantenere, frontend sottile, codice pulito, ottimo storico Git.

**Raccomandazione in breve**

| Tema | Scelta proposta |
|---|---|
| Stile | **Modular monolith** in Spring Boot, con moduli che si comportano come microservizi (confini rigidi, comunicazione solo via interfaccia ed eventi, verifica automatica). Si estrae un modulo in servizio solo quando un numero lo giustifica. |
| Backend | Java + Spring Boot (Spring Modulith, Spring Security, Spring Data JPA, Flyway). Stesso contratto `/api/v1` di oggi. |
| Database | **PostgreSQL**, non MongoDB (sezione 6). |
| File | Volume Docker sul VPS dietro un'interfaccia `FileStorage`; backup cifrato fuori dal VPS. **Niente S3 al lancio** (sezione 7). |
| Frontend | Next.js in un container, "client sottile": nessuna regola di business, tutto arriva dal backend (sezione 8). |
| Edge | Caddy: HTTPS automatico, intestazioni di sicurezza, instradamento. Un solo dominio, frontend e API sulla stessa origine. |
| Deploy | Docker Compose su un VPS Aruba da 4 GB. |
| Costo | **circa 8 euro al mese IVA inclusa** (circa 6,5 se l'IVA è detraibile). Dentro il tuo obiettivo, con margine. |
| Migrazione | Strangler: il nuovo backend Java prende le rotte una alla volta dietro Caddy, mentre quello TypeScript continua a servire il resto. |

**Dove non seguo alla lettera la tua idea, e perché.** Hai chiesto microservizi veri (un servizio per utenti, uno per immagini, ecc.). Li ho valutati con i numeri (sezione 4): ogni servizio Spring Boot occupa circa 500-600 MB di RAM, quindi sei servizi non entrano in un VPS da 4 GB insieme a PostgreSQL e al frontend e servirebbe un server da 8 GB (circa 14 euro al mese). Il costo in euro è ancora accettabile. Il problema vero è un altro: in questo dominio i contesti si parlano di continuo (un tesserato nuovo genera quote, convocazioni e controlli sui documenti; ogni costo di palestra, divisa o trasferta finisce nel bilancio). Separarli in processi diversi vuol dire transazioni distribuite, consistenza eventuale e debug su più log, per una persona sola che deve fare anche manutenzione. Per questo propongo i **confini dei microservizi senza il costo di rete**, con una strada già pronta per estrarre un servizio quando serve. La decisione resta tua: se preferisci i microservizi subito, l'opzione A (sezione 4) è dimensionata e costata.

---

## 2. Punto di partenza (fatti verificati sul codice)

| Fatto | Valore |
|---|---|
| Backend | Fastify + TypeScript, circa 17.600 righe di sorgente, circa 140 endpoint (conteggio approssimato), 45 modelli Prisma |
| Database | SQLite su file; lo schema è portabile su PostgreSQL (decisione D1) |
| File | Disco locale, già dietro un'interfaccia `FileStorage` (`save`, `open`, `remove`), massimo 5 MB, PDF/JPG/PNG con controllo dei byte iniziali |
| Job | `node-cron` dentro il processo dell'API, idempotenti, con log |
| Email | Resend, attivo solo se la chiave è configurata |
| Frontend | Next.js 16, circa 31.800 righe, 148 file con `"use client"`: in pratica una SPA; il token è in `localStorage` |
| Contratto | OpenAPI generato dagli schemi Zod; 1.088 test API, 40 E2E su backend reale |
| Docker | **Nessun Dockerfile né compose esiste oggi** |
| Rischi di sicurezza dichiarati | rate limit in memoria, nessuna CSP/HSTS, refresh token in `localStorage`, nessuna cifratura a riposo, nessun registro di audit (`docs/SECURITY.md`) |

Due conseguenze utili per questa decisione:

1. Il contratto `/api/v1` + gli E2E su backend reale sono già un **banco di prova indipendente dal linguaggio**: un backend Java che li fa passare è equivalente per il frontend.
2. L'interfaccia `FileStorage` esiste già: cambiare dove vivono i file sarà un adattatore, non una riscrittura.

---

## 3. Requisiti e vincoli

| # | Requisito | Come lo misuro |
|---|---|---|
| R1 | Costo fisso totale 10-20 euro al mese | tabella costi, sezione 13 |
| R2 | Docker-first, tutto su un VPS Aruba, database incluso | un solo `docker compose up` |
| R3 | Tu devi poter leggere e modificare il backend | regole di codice, sezione 14 |
| R4 | Manutenzione minima | pochi contenitori, backup e aggiornamenti automatici |
| R5 | Sicurezza (dati di minori, certificati medici) | sezione 10 |
| R6 | Scalabile | scalini con trigger misurabili, sezione 11 |
| R7 | Frontend sottile | regole in sezione 8 |
| R8 | Storico Git ordinato | sezione 15 |

Sulla "scalabilità al 100%": nessun sistema su un solo VPS lo è. Quello che posso garantire è che l'architettura non contenga **colli di bottiglia strutturali**: API senza stato, stato solo in PostgreSQL e nei file dietro un'interfaccia, scheduler che può girare in un solo processo alla volta. Così si scala prima in verticale (VPS più grande), poi si separano i ruoli, poi si aggiunge un secondo server. I numeri di capacità qui sotto sono **stime**, da confermare con un test di carico (k6) prima del lancio.

---

## 4. Opzioni valutate

**Opzione 0 (riferimento):** tenere TypeScript e metterlo in Docker con PostgreSQL. Costa meno e fa subito, ma non risolve il tuo obiettivo (capire e mantenere il codice). La uso come primo passo di sicurezza nel piano (fase 1).

**Opzione A — microservizi veri.** Un servizio per contesto: identità, anagrafica, documenti, calendario, quote e bilancio, competizioni, comunicazioni, logistica, report; più gateway e frontend.

**Opzione B — modular monolith (consigliata).** Un solo servizio API Spring Boot diviso in moduli con confini verificati dai test.

**Opzione C — B più due servizi estratti** (worker per job e notifiche, servizio documenti). È la traiettoria naturale di B quando i trigger della sezione 11 scattano.

| Criterio | A: microservizi | B: modular monolith | C: B + 2 servizi |
|---|---|---|---|
| Contenitori applicativi | 8-10 | 2 (api, web) | 4 |
| Processi JVM | 6-9 | 1 | 3 |
| RAM stimata (applicazioni + DB) | circa 4,5-6 GB | circa 2 GB | circa 3 GB |
| VPS necessario | 8 GB | 4 GB | 4 GB (stretto) o 8 GB |
| Costo mensile (IVA inclusa, stima) | 14-16 euro | circa 8 euro | 8-14 euro |
| Transazioni tra contesti | distribuite (saga/outbox) | una transazione di database | miste |
| Debug | log e tracce su più servizi | un log, uno stack trace | misto |
| Rischio per una persona sola | alto | basso | medio |
| Percorso di scalata | già pronto | si estrae un modulo alla volta | già avviato |
| Leggibilità per te | più progetti da tenere in testa | un progetto, cartelle per modulo | intermedia |

Le stime di RAM sono da misurare; i valori per servizio vengono dalla sezione 9.

**Perché B oggi.** I contesti di SuiteASD sono accoppiati dalle regole stesse del prodotto. Due esempi già nel codice: la regola D-48 (chi entra dopo riceve tutto quello che esisteva prima) fa aggiornare quote e convocazioni quando nasce un tesserato; la decisione D-60 fa alimentare il bilancio da sponsor, quote e costi di palestre, divise, trasferte e arbitri. In un monolite sono due chiamate nella stessa transazione. In microservizi sono eventi con garanzie da progettare (outbox, idempotenza, ritentativi), e un errore a metà lascia dati incoerenti.

**Cosa tengo della tua idea.** Atomicità e delega: ogni modulo ha un solo compito, espone solo un'interfaccia e degli eventi, e non può toccare le tabelle di un altro modulo. Lo impone un test automatico, non una convenzione.

---

## 5. Architettura target

### 5.1 Componenti (pagina 1 del diagramma)

| Componente | Ruolo | Note |
|---|---|---|
| **edge** (Caddy) | Unico punto esposto: porte 80/443, certificato Let's Encrypt automatico, HSTS e CSP, instradamento `/` verso web e `/api/v1` verso api | Stessa origine per frontend e API: niente CORS, cookie `HttpOnly` possibili |
| **web** (Next.js, modalità `standalone`) | Serve le pagine; nessuna logica di business | Alternativa a costo zero di RAM: file statici serviti da Caddy (da verificare con un prototipo, perché ci sono rotte dinamiche come `/tesserati/[id]`) |
| **api** (Spring Boot) | Tutto il backend: REST `/api/v1`, OpenAPI, autenticazione, regole, scheduler | Un'immagine, un processo |
| **worker** (stessa immagine di api, profilo `worker`) | Opzionale: esegue solo job e recapito notifiche | Si accende quando lo scheduler disturba l'API (sezione 11) |
| **db** (PostgreSQL 16) | Unica fonte di verità dei dati | Nessuna porta pubblicata, solo rete interna |
| **files** (volume Docker) | Documenti e allegati | Dietro l'interfaccia `FileStorage` |
| **backup** (restic + `pg_dump`) | Backup notturno cifrato verso un archivio esterno | Test di ripristino periodico |
| Servizi esterni | Let's Encrypt (TLS), Resend (email), Backblaze B2 (backup), GitHub (repository, CI, registro immagini) | Tutti con piano gratuito o quasi |

Reti Docker: una rete `edge` (caddy, web, api) e una rete `backend` interna (api, worker, db, backup) senza porte esposte.

### 5.2 Moduli del backend (pagina 2 del diagramma)

Raggruppamento **proposto** dei moduli attuali; va validato sul codice nella fase 2.

| Modulo | Contiene (moduli TypeScript di oggi) |
|---|---|
| `identity` | auth, users, guardian-links, devices, invitations |
| `registry` | members, teams, staff, enrolment |
| `documents` | documents, attachments, storage |
| `scheduling` | events, convocations, attendance |
| `billing` | fees, ledger (pagamenti, ricevute, bilancio, spese) |
| `competitions` | competitions, evaluations, referees |
| `communication` | notifications, announcements, automations |
| `logistics` | venues, trips, kits, sponsors |
| `reporting` | reports, statistics |
| `platform` | nucleo condiviso: tenant, errori RFC 7807, paginazione, idempotenza, configurazione |

Eventi tra moduli (esempi dalle regole già in SPEC e DECISIONS):

| Evento | Chi lo emette | Chi reagisce |
|---|---|---|
| `MemberJoined` | registry | billing (quote), scheduling (convocazioni) |
| `CertificateChanged` | documents | scheduling (idoneità alle convocazioni) |
| `PaymentRecorded` | billing | communication (ricevuta, avviso) |
| `CostRecorded` | logistics, competitions | billing (uscita di bilancio) |
| `ConvocationSent` | scheduling | communication |

Regole dei moduli: un modulo = un package Java; è pubblica solo l'interfaccia del modulo e i suoi eventi; i sotto-package sono interni. Il test `ApplicationModules.of(...).verify()` di Spring Modulith e le regole ArchUnit fanno fallire la build se un modulo importa le classi interne di un altro.

### 5.3 Identità e utenti

Resta un **modulo** dentro l'API (`identity`): JWT d'accesso breve più refresh opaco ruotato, password con Argon2id, magic link, inviti. Un servizio dedicato come Keycloak occupa da solo circa 0,5-1 GB di RAM (stima), cioè quanto tutto il resto dell'app: non conviene a questa scala. Se in futuro servono SSO o 2FA complessi, il modulo ha già un confine pulito per essere sostituito.

---

## 6. Dati: PostgreSQL, non MongoDB

La domanda era giusta: "il data modeling preciso in un database non relazionale costa meno?". Su questo progetto la risposta è no, per quattro motivi.

1. **Il costo non cambia.** Entrambi girano in Docker sullo stesso VPS: 0 euro di licenza. Un MongoDB gestito (Atlas gratuito) ha 512 MB condivisi, nessun SLA e i dati dei minori fuori dal tuo controllo.
2. **I dati sono relazionali.** 45 tabelle con chiavi esterne: tesserato↔squadra↔quote↔pagamenti↔ricevute↔bilancio. Con i documenti JSON si duplicano dati o si fanno join a mano (`$lookup`).
3. **Servono transazioni vere.** Numero di ricevuta progressivo senza buchi, pagamenti idempotenti, sincronizzazione quote e convocazioni (D-48): sono vincoli `UNIQUE` e transazioni su più tabelle, il punto forte di PostgreSQL. In MongoDB le transazioni multi-documento richiedono un replica set.
4. **Spring e report.** Spring Data JPA, Flyway e Testcontainers sono maturi su PostgreSQL; i riepiloghi del bilancio e delle spese sono aggregazioni SQL.

Scelte di dettaglio:

- **Multi-tenant:** colonna `society_id` su ogni tabella con filtro automatico in Hibernate (`@TenantId`), più Row-Level Security di PostgreSQL come seconda difesa. Oggi l'isolamento è un client Prisma riscritto (D3): si mantiene lo stesso principio, risposta 404 per le risorse di altre società.
- **Migrazioni:** Flyway, file SQL versionati nel repository. Il primo file (baseline) nasce dallo schema Prisma già portato su PostgreSQL (fase 1).
- **Importi** in centesimi interi, date in UTC: invariati rispetto al contratto di oggi.
- **Sequenze delle ricevute** con `UNIQUE (society_id, number)` e sequenza per società.
- **Memoria di PostgreSQL:** `shared_buffers` circa 256 MB su un VPS da 4 GB (da tarare).

---

## 7. Storage dei file: serve S3?

**Al lancio no.** Stima del volume (ipotesi): una società con 118 tesserati e 3 documenti da circa 1 MB ciascuno occupa circa 350 MB. Cinquanta società: circa 18 GB. Il VPS ha 40 GB di disco, condivisi con sistema, immagini Docker e database.

| Opzione | Costo | Giudizio |
|---|---|---|
| **Volume Docker sul VPS** (al lancio) | 0 euro | Semplice, veloce, nessun servizio in più. Va con il backup esterno. |
| Aruba Cloud Object Storage (S3) | pagina di listino non univoca: dichiarato "da 0,011 euro/GB/mese" altrove; dai prezzi a consumo calcolo circa 0,02 euro/GB/mese più 0,50 euro ogni 10 GB in uscita, IVA esclusa; minimo non indicato | Possibile come passo successivo, dati in Italia. I pacchetti partono da 60 euro al mese: non per noi. |
| Backblaze B2 | circa 0,006 dollari/GB/mese, primi 10 GB gratis (fonti secondarie) | **Scelto per i backup**: economico, regione europea disponibile |
| Cloudflare R2 | circa 0,015 dollari/GB/mese, nessun costo di uscita, 10 GB gratis | Ottimo se un domani i file vanno serviti ai browser |
| AWS S3 | a consumo, con costi di uscita e fatturazione difficile da prevedere | **Sconsigliato** per il tuo obiettivo di spesa |

I certificati medici sono dati sensibili: i backup si cifrano **prima** di lasciare il VPS (restic cifra lato client), quindi la sede del fornitore conta meno.

**Trigger per passare a un archivio a oggetti:** disco oltre il 60%, oppure secondo VPS. Si scrive un adattatore `S3FileStorage` accanto a `LocalFileStorage`; nessun altro codice cambia.

---

## 8. Frontend sottile

Principio: **il frontend mostra e raccoglie, il backend decide.**

Il frontend può: disegnare, formattare date e importi (`Intl`), gestire lo stato della schermata (finestre aperte, campi in modifica), fare la validazione di comodità sui campi. Non può: calcolare stati, totali o permessi, decidere che cosa vede un ruolo, tenere cataloghi di regole.

Cosa deve offrire il backend:

1. `GET /me` restituisce utente, ruoli e **capacità già risolte** (che cosa può fare), così il frontend non ricalcola i permessi.
2. Voci di menu e pagine accessibili arrivano dal backend, non da una tabella nel frontend.
3. Stati derivati (documento Mancante, classifica, totale da pagare) calcolati solo lato server.
4. Una risposta per schermata dove oggi il frontend compone più chiamate (la home, i riepiloghi): endpoint "a vista", come già `GET /ledger/summary`.
5. Testi di dominio (etichette degli stati, delle automazioni) dal backend quando fanno parte di una regola.

Candidati da controllare nell'audit (non li ho letti, ne conosco solo nome e dimensione): `features/shell/nav-items.ts` (195 righe), `features/automazioni/config.ts` (361 righe), `features/notifiche/catalog.ts`, `features/personale/personal-home-model.ts`.

Altri effetti dell'edge sulla stessa origine: il refresh token passa da `localStorage` a cookie `HttpOnly` `SameSite=Strict` (voce P1 di `docs/SECURITY.md`), senza CORS.

Il frontend resta Next.js: non serve riscriverlo per questa decisione.

---

## 9. Docker e deploy sul VPS

Stima della RAM su un VPS da 4 GB (valori indicativi, **da misurare**):

| Contenitore | RAM stimata | Limite consigliato |
|---|---|---|
| Sistema + demone Docker | circa 500 MB | n.a. |
| caddy | circa 30 MB | 64 MB |
| web (Next.js standalone) | circa 200 MB | 384 MB |
| api (Spring Boot, `-Xmx350m`) | circa 600 MB | 768 MB |
| db (PostgreSQL) | circa 500 MB | 768 MB |
| backup (a ore fisse) | circa 100 MB | 256 MB |
| **Totale** | **circa 2 GB** | margine circa 2 GB |

Il margine serve a: un secondo processo JVM (worker), picchi di PostgreSQL, generazione dei PDF. Con microservizi veri ogni JVM pesa 500-600 MB, quindi sei servizi superano da soli 3 GB.

Regole di buona fattura:

- Dockerfile **multi-stage** (build separata dall'immagine finale), utente non root, filesystem in sola lettura dove possibile, immagini fissate a una versione.
- Spring Boot con jar a livelli e impostazioni JVM consapevoli del contenitore (`MaxRAMPercentage`); AOT/CDS per ridurre avvio e memoria. GraalVM native ridurrebbe la RAM per servizio, ma complica la build: non lo adotto all'inizio.
- `healthcheck` su ogni contenitore, `restart: unless-stopped`, `mem_limit` per non far morire il VPS se un contenitore sfugge.
- Configurazione solo da variabili d'ambiente (come oggi con `env.ts`); segreti in file con permessi `600` fuori dal repository, o Docker secrets.
- Aggiornamenti: CI su GitHub Actions costruisce le immagini, le pubblica nel registro di GitHub; sul VPS `docker compose pull && up -d`. Interruzione di pochi secondi, accettabile in fase pilota.
- Java: versione LTS (21 o 25) e Spring Boot corrente; **la versione si fissa in un ADR all'avvio**, perché dipende da cosa è disponibile in quel momento.

---

## 10. Sicurezza

| Area | Misura | Chiude |
|---|---|---|
| Rete | Solo 80/443 aperti; SSH solo con chiave, `ufw` e `fail2ban`; PostgreSQL e API non pubblicati | nuovo |
| TLS e intestazioni | Let's Encrypt automatico, HSTS, CSP, `X-Frame-Options` in Caddy | P0 di SECURITY.md (CSP/HSTS) |
| Proxy fidato | L'API legge l'IP reale solo da Caddy (equivalente di `TRUST_PROXY`) | P0 |
| Sessioni | Refresh token in cookie `HttpOnly`, `SameSite=Strict`, stessa origine | P1 |
| Password | Argon2id (Spring Security) | già presente |
| Limite richieste | Bucket4j nell'API; con un solo processo il contatore in memoria è corretto. Con più repliche passa a PostgreSQL | P0 |
| Isolamento tenant | `@TenantId` in Hibernate più RLS in PostgreSQL | rafforza D3 |
| Dati sensibili | Cifratura a livello applicativo (AES-GCM) di codice fiscale e riferimenti ai certificati; backup cifrati | P1 (cifratura a riposo) |
| Registro di audit | Tabella di eventi di accesso ai dati dei minori | P1 |
| Segreti | Mai nel repository; `JWT_SECRET` diverso da quello di sviluppo, come già imposto oggi | P0 |
| Dipendenze | Dependabot e controllo in CI | procedura D-46 |
| GDPR | Dati in Italia (Aruba, da confermare la sede con il contratto); accordo di trattamento con Aruba e con il fornitore del backup | da fare |

Restano decisioni tue, perché non sono in SPEC: 2FA, registro di audit, retention dei dati.

---

## 11. Scalabilità: scalini e trigger

I numeri di utenti sono ipotesi di lavoro, non misure.

| Scalino | Scenario | Cosa si fa | Trigger per salire |
|---|---|---|---|
| 0 — pilota | 3-5 società, centinaia di utenti | 1 VPS da 4 GB, modulith | RAM sopra 75% o p95 delle API oltre 500 ms per una settimana |
| 1 | decine di società | VPS da 8 GB; si accende il `worker` separato | job che rallentano l'API; scheduler da isolare |
| 2 | un centinaio di società | database su un secondo server; archivio a oggetti per i file; 2 repliche API dietro Caddy; blocco dei job con ShedLock su PostgreSQL | CPU del database oltre 70% o disco oltre 60% |
| 3 | oltre | estrazione dei moduli con carico dedicato (communication, documents); valutare orchestrazione | solo con dati di misura |

Perché la scalata è realistica: l'API è senza stato (le sessioni vivono nel token e in PostgreSQL), i file stanno dietro un'interfaccia, i job sono idempotenti con log. Un test di carico con k6 sul percorso più frequente (accesso, home, calendario) **va fatto prima del lancio** per sostituire queste stime con numeri.

---

## 12. Osservabilità, backup e ripristino

- **Log:** JSON su `stdout`, con `docker logs`; rotazione dei log di Docker impostata (altrimenti riempiono il disco).
- **Metriche e salute:** Spring Actuator + Micrometer; endpoint di salute interno. Controllo esterno gratuito (UptimeRobot o simili) o Uptime Kuma (circa 100 MB di RAM) se si vuole tenerlo sul VPS.
- **Backup:** `pg_dump` notturno più copia dei file, cifrati con restic, verso Backblaze B2. Conservazione 7 giornalieri, 4 settimanali, 6 mensili.
- **Obiettivi:** RPO 24 ore (perdita massima di dati), RTO 1-2 ore. Sono obiettivi, non garanzie: **un ripristino su un VPS vuoto va provato** prima del lancio e ogni trimestre.
- **Crescita:** con clienti paganti si passa ad archiviazione continua dei WAL (pgBackRest o WAL-G) per il ripristino a un istante preciso.
- **Punto singolo di guasto:** un solo VPS. Si accetta in fase pilota; lo si dichiara ai clienti pilota.

---

## 13. Costi

I prezzi di Aruba sono stati letti dalle pagine ufficiali il 2026-11-12 e sono **IVA esclusa**.

### 13.1 Listino VPS Aruba (Linux, SSD)

| Piano | vCPU | RAM | Disco | Prezzo di listino/mese | Promo primi 3 mesi |
|---|---|---|---|---|---|
| H.1-1 | 1 | 1 GB | 20 GB | 2,99 euro | n.a. |
| H.1-2 | 1 | 2 GB | 40 GB | 3,99 euro | n.a. |
| **H.2-4** | 2 | 4 GB | 40 GB | **5,49 euro** | 3,00 euro |
| H.4-8 | 4 | 8 GB | 80 GB | 10,49 euro | 5,00 euro |
| H.8-16 | 8 | 16 GB | 160 GB | 18,99 euro | 13,00 euro |
| O2A4 (Cloud VPS, NVMe) | 2 | 4 GB | 40 GB | 6,29 euro | nessuna indicata |
| O4A8 (Cloud VPS, NVMe) | 4 | 8 GB | 80 GB | 11,79 euro | nessuna indicata |

Note: la promo vale per le nuove attivazioni fino al 12 gennaio 2027 e solo per le serie H; il ritorno al prezzo di listino avviene al primo rinnovo. Il sistema operativo di ogni blocco di prezzi è **dedotto** dalla pagina, che non lo etichetta in modo esplicito: verificare "Linux" al momento dell'acquisto. Le pagine non riportano prezzi di backup o snapshot né durata minima del contratto: da chiedere o leggere nei termini.

Il piano da 2 GB (H.1-2) non basta: la stima di RAM dell'opzione B è circa 2 GB.

### 13.2 Costo mensile per scenario

| Voce | B consigliato (4 GB) | A microservizi (8 GB) |
|---|---|---|
| VPS | 5,49 | 10,49 |
| Dominio (stima 12 euro/anno) | 1,00 | 1,00 |
| Backup esterno (B2, sotto i 10 GB gratis, stima) | 0-0,50 | 0-0,50 |
| Email (Resend, piano gratuito; limiti da verificare) | 0 | 0 |
| TLS, CI, monitoraggio | 0 | 0 |
| **Totale IVA esclusa** | **circa 6,5-7,0** | **circa 11,5-12,0** |
| **Totale con IVA 22% sul VPS** | **circa 7,7-8,2** | **circa 13,8-14,3** (circa 16 con il piano NVMe O4A8) |

Con la promo i primi tre mesi del consigliato scendono a circa 5 euro al mese. Con il piano NVMe O2A4 il consigliato sale a circa 9 euro.

Scalino 2 (secondo server per il database, archivio a oggetti, backup): circa 22-25 euro al mese, stima. È oltre il tuo tetto e coincide con il momento in cui ci sono più società paganti.

Costo non monetario da mettere in conto: la riscrittura del backend in Java. Non so stimarla con affidabilità prima di scrivere il primo modulo (sezione 15, controllo di velocità).

---

## 14. Come si scrive il codice (per poterci mettere mani)

Lo standard è pensato per chi viene da Java e Spring Boot.

**Struttura (package per funzionalità, non per tipo)**

```
services/api/src/main/java/it/suiteasd/
  platform/            tenant, errori, paginazione, idempotenza
  identity/            interfaccia pubblica + eventi
    web/               controller e DTO (record)
    service/           casi d'uso
    persistence/       entità JPA e repository
  registry/            stessa forma
  ...
```

**Regole**

1. Controller sottili: leggono la richiesta, chiamano un caso d'uso, restituiscono un DTO. Nessuna regola dentro.
2. Un caso d'uso = una classe di servizio con metodi da pochi righe e un solo livello di astrazione per metodo (obiettivo: metodi brevi, ben sotto 20 righe, controllato da Checkstyle).
3. DTO come `record` Java; nessuna entità JPA esposta dall'API.
4. Niente catene lunghe di chiamate o stream annidati: si nomina il passaggio intermedio con un metodo.
5. Iniezione dal costruttore, niente magia: niente Lombok, niente MapStruct all'inizio; mapper scritti a mano.
6. Validazione solo ai confini (Bean Validation sui DTO); le regole di dominio nei servizi.
7. Errori RFC 7807 come oggi (`ProblemDetail` di Spring), un solo gestore globale.
8. Commenti rari e solo sul "perché" (come già richiesto in `CLAUDE.md`).
9. Test: unitari sui casi d'uso, Testcontainers con PostgreSQL vero per i repository, un test d'architettura (Modulith + ArchUnit), contratto verificato con gli E2E esistenti.
10. Formattazione automatica (Spotless) e analisi statica in CI: la build fallisce, nessuna eccezione concordata a voce.

Gli strumenti citati (Spring Modulith, Flyway, Testcontainers, springdoc-openapi, ShedLock, Bucket4j, Spring Security) sono standard dell'ecosistema Spring; l'elenco con versioni si fissa nell'ADR di avvio.

---

## 15. Piano di migrazione e Git

Si usa il pattern **strangler** (skill `deprecation-and-migration`): vecchio e nuovo convivono, Caddy instrada per percorso, si spegne il vecchio quando non riceve più traffico. Pagina 3 del diagramma.

| Fase | Contenuto | Uscita verificabile |
|---|---|---|
| 0. Messa in sicurezza | Commit del lavoro non committato (Movimenti, landing), merge e push di `develop`, snapshot OpenAPI come contratto | repository pulito, contratto congelato |
| 1. Docker e PostgreSQL sull'esistente | Dockerfile e compose con Caddy, PostgreSQL al posto di SQLite (lo schema è portabile), backup e CI. Il TypeScript resta | l'app gira in Docker sul VPS, backup ripristinato una volta |
| 2. Scheletro Java | Progetto Spring Boot, Flyway baseline dallo schema, modulo `platform` e `identity`, salute, OpenAPI | gli E2E su backend reale passano sulle rotte di accesso |
| 3. Porting per modulo | `registry`, `documents`, `scheduling`, `billing`, `competitions`, `communication`, `logistics`, `reporting`; un modulo alla volta, instradato da Caddy | ogni modulo: test del vecchio comportamento passano sul nuovo |
| 4. Spegnimento del TypeScript | Quando il vecchio backend non riceve più traffico: rimozione codice, test, configurazione | build senza `apps/api` TypeScript |
| 5. Frontend sottile | Audit della logica nel frontend, endpoint a vista, `GET /me` con capacità | nessuna regola di business nel frontend |

Controllo di velocità: dopo il modulo `identity` si misura quanto è costato e si **rivede la stima delle fasi successive**, prima di impegnarsi su tutto.

Regole del database durante la convivenza: dalla fase 1 lo schema lo governa Flyway; il backend TypeScript non aggiunge più migrazioni. Ogni modifica distruttiva dello schema segue expand/contract in deploy separati.

**Git**

- Un solo repository, cartelle chiare (`services/api`, `apps/web`, `platform/` per compose e Caddy, `docs/`). Un repository per servizio, per una persona sola, è solo attrito; lo storico per servizio si filtra comunque per percorso.
- Commit atomici con Conventional Commits (`feat(identity): ...`, `fix(billing): ...`), una pull request per fetta verticale, messaggi che spiegano il perché.
- `develop` per l'integrazione, branch per fetta, tag per le versioni, un ADR per decisione.
- Le decisioni di questo documento, una volta accettate, passano in `docs/DECISIONS.md` con la numerazione D-NN esistente.

---

## 16. Rischi, ipotesi e domande aperte

**Rischi**

| Rischio | Mitigazione |
|---|---|
| Riscrittura più lunga del previsto | strangler, controllo di velocità dopo `identity`, contratto già testato |
| Regressioni funzionali | gli stessi E2E e il contratto OpenAPI girano sul nuovo backend |
| VPS unico punto di guasto | backup provato, obiettivi RPO/RTO dichiarati, upgrade di scalino pronto |
| Stime di RAM sbagliate | misurare con `docker stats` sotto carico k6 prima del lancio |
| Prezzi e promo Aruba cambiano | verifica al momento dell'acquisto; il piano resta valido anche con 8 GB |
| JVM su pochi MB di RAM | `mem_limit`, `-Xmx` esplicito, un solo processo JVM al lancio |

**Cosa non ho verificato**

- Il sistema operativo del blocco di prezzi H (dedotto, non etichettato sulla pagina) e le condizioni contrattuali (durata minima, disdetta, prezzo di backup/snapshot).
- Il prezzo di dominio, i limiti del piano gratuito di Resend e le tariffe di Backblaze (fonti secondarie o mia conoscenza).
- La sede esatta del data center Aruba (le pagine dicono Italia, senza città).
- Tutte le stime di RAM e capacità: non misurate.
- Se Next.js si può servire come file statici (rotte dinamiche).

**Decisioni che servono da te**

1. Modular monolith (B), microservizi subito (A), oppure B con estrazione guidata (C)?
2. Riscrivere il backend in Java come descritto, oppure Opzione 0 (resta TypeScript in Docker)?
3. VPS da 4 GB (consigliato) o da 8 GB per stare larghi?
4. Backup esterno: Backblaze B2 (consigliato) o Aruba Object Storage (dati in Italia, costo e minimo da chiarire)?
5. Hai un dominio? Dobbiamo comprarne uno per Let's Encrypt e per il mittente delle email.
6. Mettiamo l'IVA nei conti? (dipende se sei in partita IVA e se la detrai)

---

## 17. Decisioni da ratificare

| ID | Decisione proposta |
|---|---|
| A-01 | Docker-first: tutto in Docker Compose su un VPS Aruba |
| A-02 | Backend in Java e Spring Boot come modular monolith (Spring Modulith), contratto `/api/v1` invariato |
| A-03 | PostgreSQL con Flyway; niente MongoDB |
| A-04 | File su volume dietro `FileStorage`; backup cifrato fuori dal VPS; S3 solo a trigger |
| A-05 | Frontend sottile; il backend decide permessi, stati e totali |
| A-06 | Caddy come unico punto di ingresso; frontend e API sulla stessa origine |
| A-07 | Migrazione strangler per percorso; contratto verificato dagli E2E |
| A-08 | Estrazione di un modulo in servizio solo al superamento di trigger misurabili |
| A-09 | Un repository, Conventional Commits, una pull request per fetta |
| A-10 | Regole di codice della sezione 14, imposte in CI |

---

## Fonti

- Aruba Cloud, [VPS](https://www.arubacloud.com/vps/) e [listino VPS](https://www.arubacloud.com/pricing/bare-metale-vps/vps-server-virtuali-privati) (lette il 2026-11-12, prezzi IVA esclusa)
- Aruba Cloud, [listino Object Storage](https://www.arubacloud.com/pricing/public-cloud/cloud-object-storage)
- Confronti terzi su Backblaze B2 e Cloudflare R2 (fonti secondarie, da verificare): [DEV Community](https://dev.to/devtoolpicks/cloudflare-r2-vs-aws-s3-vs-backblaze-b2-for-indie-hackers-in-2026-h56), [SpeedTestHQ](https://www.speedtesthq.com/compare/cloudflare-r2-vs-backblaze-b2)
- Interno: `docs/SPEC.md`, `docs/DECISIONS.md`, `docs/SECURITY.md`, `docs/PROGRESS.md`
