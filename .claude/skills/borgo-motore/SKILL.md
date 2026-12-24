---
name: borgo-motore
description: Convenzioni del ciclo di gioco e del disegno su canvas 2D per questo progetto. Consulta questa skill prima di scrivere o modificare qualunque codice dentro src/game/, o quando aggiungi entità, nemici, effetti o logica che gira a ogni frame.
---

# Ciclo di gioco e disegno

La mappa dei file sta in `docs/ARCHITETTURA.md`. Qui ci sono le regole.

- **Un solo canvas.** Mai un elemento DOM per un'entità di gioco.
- **Passo fisso** di 1/60 di secondo, con un massimo di passi per fotogramma. La velocità ×2 e ×3 fa più passi, non passi più lunghi.
- **Il motore non tocca lo schermo.** Da `caso.js` a `partita.js` niente `window`, `document`, `Math.random`: solo `caso(p)`. È quello che fa funzionare simulatore e salvataggio.
- **Lo stato è un oggetto solo, `p`.** Il motore racconta quello che è successo con `p.eventi`; disegno, suoni e avvisi leggono da lì.
- **Tutto da elenchi già pronti.** Nemici, proiettili, pozze ed effetti sono allocati all'inizio (`partita.json` → `limiti`): si accende e si spegne `attivo`. Nel ciclo niente `new`, `.map()`, `.filter()`.
- **Per confrontare distanze si usa il quadrato.**
- **Le sagome si disegnano una volta sola** in `sprite.js` e poi si copiano.
- **React non si aggiorna a ogni fotogramma**: `gioco.js` lo avvisa quando serve.

## Le trappole già viste

- **Distanze delle strade in `Float64Array`**: con meno precisione mezza orda perde la strada.
- **Origine `eco`** per ogni danno nato da un altro effetto, o due sinergie si rincorrono per sempre.
- **Dopo aver cambiato una struttura** si ricalcolano le strade; dopo aver preso o perso qualcosa si chiama `ricalcola(p)`.
- **`impacchetta` e `riapri`** devono conoscere ogni campo nuovo di `p` che conta fra un'ondata e l'altra.

## Quando si aggiunge un effetto

1. Nome in `SPECIALI`. 2. Codice dove il fatto succede (quasi sempre `colpisci` o `uccidi` in `danni.js`). 3. Voce in `config`. 4. `npm run simula`: senza partite bloccate, senza che il nuovo effetto faccia da solo metà del danno.
