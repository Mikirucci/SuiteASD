# Screenshots della piattaforma

Le immagini del sito (`public/screens/*.webp`) sono fotografie della vera piattaforma con la società demo "Aquile Volley". Quando l'interfaccia cambia, si rigenerano. Non si toccano a mano e non si usano le porte 3000/4000, che sono quelle dello sviluppo.

1. API: `node apps/landing/scripts/start-demo-api.mjs` avvia l'API su una copia temporanea del database (porta 4100, file `landing-shots.db`) con i dati demo, e dà un file a tutti i documenti (`curate-demo.mjs`): senza, la demo mostra 354 documenti mancanti e le schermate non rappresentano una società in regola.
2. Web su porta 3200 con `NEXT_PUBLIC_API_URL=http://localhost:4100/api/v1`: `npm run build -w apps/web` e poi `npx next start --port 3200` da `apps/web`. Attenzione: la build scrive in `apps/web/.next`, quindi falla da un worktree separato se qualcuno sta usando il web in sviluppo.
3. `npm run screens -w apps/landing` salva i `.webp` e aggiorna `src/content/screens.json` (le dimensioni che `next/image` usa per non far saltare la pagina).
4. Guardare ogni immagine: i ritagli (`clip` in `capture-screens.mjs`) sono in pixel e vanno corretti se cambia il layout.

Lo script usa un percorso assoluto per il database: con quello relativo Prisma migra in un file e il seme scrive in un altro (su Windows dava «table main.Society does not exist»). Al termine fermare le porte 3200 e 4100 e cancellare `apps/api/prisma/landing-shots.db`.
