# Dove si mettono le mani

## I file

| File | Cosa fa |
| --- | --- |
| `config/valle.json` | la mappa a lettere, le terre, la vista, il salvataggio |
| `config/natura.json` | semi, alberi, vene, erba, attrezzi, spiritello |
| `config/roba.json` | tutto quello che sta nel paniere |
| `config/ricette.json` | cosa si fa al banco |
| `config/edifici.json` | costi, macchine, forza del ruscello |
| `config/traguardi.json` | ere e traguardi |
| `config/aspetto.json` | luce del giorno, tetti agli effetti |
| `src/game/config.js` | carica i file e **controlla** che siano coerenti (`trovaErrori`) |
| `src/game/partita.js` | **le regole.** Non sa niente dello schermo: la usa anche il simulatore |
| `src/game/salvataggio.js` | l'unico che tocca la memoria del telefono |
| `src/game/pixel.js` | il pennello a pixel: griglia, palla illuminata, contorno, copia |
| `src/game/sprite.js` | tutti i disegni in pixel art, fatti una volta e poi copiati |
| `src/game/disegno.js` | la scena, riga per riga dall'alto in basso |
| `src/game/effetti.js` | granelli, cose che volano, scritte |
| `src/game/suono.js` | rumori e musica, senza file audio |
| `src/game/gioco.js` | ciclo, dito, vista, consigli; trasforma gli eventi in effetti e suoni |
| `src/ui/` | interfaccia React e stile; `cornici.js` disegna legno e pergamena |
| `strumenti/simula.mjs` | il giocatore finto |
| `strumenti/pagina.mjs` | tutto il gioco in un file solo |

## Il giro

Il dito → `gestoPer` decide il gesto quando si appoggia → `applica` su ogni cella toccata → il motore scrive in `p.eventi` → `gioco.js` li legge e fa partire effetti, suoni, avvisi → React si aggiorna quattro volte al secondo, o subito se è successo qualcosa.

## Le trappole già viste

- **La scena si disegna su una tela piccola**, un punto per pixel, e solo alla fine si ingrandisce. Quello che si disegna direttamente su quella grande esce con i pixel di un'altra misura.
- **Il tempo del primo fotogramma può essere negativo**: `giro` lo taglia a zero, o gli elenchi di disegni si leggono fuori posto.
- **Un campo maturo si libera sempre**, anche a paniere pieno. Prima no, e la partita si bloccava.
- **L'alveare senza lavanda vicina non fa niente.** È voluto, ma va detto: campo `dove` in `edifici.json` e fumetto con la lavanda.
- **Cambiare la mappa cambia la durata**: dopo, si rifà `npm run simula`.
- **I pannelli lunghi**: ogni griglia ha `minmax(0, 1fr)`, o il contenuto la allarga fuori dallo schermo.
- **Un campo nuovo di `p`** che conta deve passare da `impacchetta` e `riapri`.
- **Una cosa larga 2 o 3 celle** occupa la cella in alto a sinistra; le altre sono `{ t: 'parte', di }`. `ancora(p, i)` trova quella giusta.
