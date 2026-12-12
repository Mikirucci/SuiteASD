# Testi pubblicabili

Un file per pagina, pronto per essere caricato dal backend. Il corpo è identico al documento omonimo in `docs/gdpr/`; **si modifica prima il documento in `docs/gdpr/`, poi si riporta il corpo qui** (stesso testo dopo il titolo) e si aumenta la versione.

| File | Indirizzo | Documento sorgente | Si accetta? |
| --- | --- | --- | --- |
| `termini.md` | `/termini` | `termini-di-servizio.md` | Sì, alla registrazione |
| `accordo-trattamento.md` | `/accordo-trattamento` | `nomina-responsabile-dpa.md` | Sì, alla registrazione e a ogni nuova versione |
| `privacy.md` | `/privacy` | `informativa-privacy.md` | Presa visione registrata |
| `sub-responsabili.md` | `/sub-responsabili` | `sub-responsabili.md` | No |
| `privacy-gestore.md` | `/privacy-gestore` | `privacy-gestore.md` | Presa visione |
| `cookie.md` | `/cookie` | `cookie.md` | No |
| `autorizzazione-trasferte-minori.md` | modulo nell'area personale | `autorizzazione-trasferte-minori.md` | Sì, dal genitore, per ogni attività |

## Frontmatter

```yaml
slug: percorso dell'indirizzo, senza barra iniziale
titolo: titolo della pagina
versione: "1.0"      # in testo; aumenta a ogni modifica
data: 2026-12-12     # data della versione (ISO)
tipo: modulo         # solo per i moduli
```

## Segnaposto

I testi contengono segnaposto `{{...}}` descritti in [`../PLACEHOLDER.md`](../PLACEHOLDER.md): i dati del gestore sono configurazione unica del backend; quelli della società li riempie la piattaforma. Un segnaposto non risolto non va mai pubblicato.

## Storico

Ogni versione resta consultabile: il backend conserva le versioni precedenti con la loro data.
