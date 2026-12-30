# Sito di SuiteASD (`apps/landing`)

Sito Next.js del prodotto, di VATO24. Parte con `npm run dev:landing` sulla porta 3100.

## Pagine
- `/`: apertura con convocazione di prova, tre domande della settimana, la parte di ogni ruolo, la settimana automatica, sei argomenti, sport, prezzi, come si comincia, domande frequenti. Contatti VATO24 nel piè di pagina.
- `/funzionalita`, `/prezzi`, `/guide` e tre guide.

## Dove si cambiano le cose
- Testi: `src/content/`. Prezzi solo in `src/content/pricing.ts`; contatti in `src/content/site.ts`.
- Schermate: `apps/landing/scripts/README.md` (società demo, dati di esempio).
- Stile: `src/app/globals.css` importa i colori di `apps/web`; i caratteri Red Hat sono in `public/fonts`.

## Verifiche
`npm run lint`, `typecheck`, `test` e `test:e2e` in `apps/landing`. In produzione servono `NEXT_PUBLIC_SITE_URL` e `NEXT_PUBLIC_APP_URL` (https).

## Pubblicazione
Il sito è fatto di sole pagine statiche e non dipende da un server Node. I due indirizzi si leggono al momento della build.

- **Hosting statico** (dalla radice del repository): `NEXT_PUBLIC_SITE_URL=https://... NEXT_PUBLIC_APP_URL=https://... LANDING_STATIC=1 npm run build:landing`, poi si carica `apps/landing/out`. Le intestazioni sono in `public/_headers` (Cloudflare Pages, Netlify). Un hosting in una sottocartella (es. GitHub Pages senza dominio) non è previsto.
- **Docker**: `apps/landing/Dockerfile` (comando in testa al file). Il contenitore risponde sulla porta 8080; HTTPS e dominio stanno nel proxy davanti.

## Prima di pubblicare il sito
- Informativa privacy e dati del titolare (ragione sociale, P.IVA).
- Dominio e conferma dei prezzi.
