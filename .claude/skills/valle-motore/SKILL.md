---
name: valle-motore
description: Convenzioni del ciclo di gioco e del disegno su canvas 2D per questo progetto. Consulta questa skill prima di scrivere o modificare qualunque codice dentro src/game/, o quando aggiungi piante, macchine, effetti o logica che gira a ogni frame.
---

# Ciclo di gioco e disegno

La mappa dei file e le trappole già viste stanno in `docs/ARCHITETTURA.md`. Qui ci sono le regole.

- **Un solo canvas.** Mai un elemento DOM per una cosa di gioco.
- **Il motore non tocca lo schermo.** `partita.js`, `animali.js`, `persone.js` e `mercato.js` non conoscono `window` né `document`: è quello che fa funzionare il simulatore.
- **Lo stato è un oggetto solo, `p`.** Il motore racconta quello che è successo con `racconta(p, tipo, ...)`; effetti, suoni e avvisi partono da lì, in `ascoltaEventi` di `gioco.js`.
- **Ogni gesto passa da `gestoPer` e dalle funzioni del motore.** Anche il simulatore, e anche chi lavora nella valle. Mai una scorciatoia nell'interfaccia.
- **I disegni si fanno una volta sola** in `modelli.js` e `sprite_roba.js`, con il pennello di `pixel.js`, e poi si copiano con `copia`. L'origine è il centro del bordo basso.
- **Un pixel è uno solo** (`PX` = 3 unità, 16 per cella). Mai `arc`, sfumature o ingrandimenti a metà: si usa `griglia`, e nella scena `tinta`. Le cose che girano sono serie di disegni già girati.
- **Effetti da elenchi già pronti**, con il tetto in `aspetto.json` → `limiti`.
- **Nella scena si disegna solo quello che si vede** (`r0`, `r1`).
- **React si aggiorna quattro volte al secondo**, non a ogni fotogramma.

## Quando si aggiunge una macchina

1. Voce in `edifici.json`. 2. Disegno in `modelli.js` e parte che si muove in `edificio()` di `disegno.js`. 3. Se fa qualcosa di nuovo, in `passo` di `partita.js`. 4. Traguardo che la sblocca, e il suo consiglio in `guida.js`. 5. Insegnala al giocatore finto. 6. `npm run simula`, poi il browser.
