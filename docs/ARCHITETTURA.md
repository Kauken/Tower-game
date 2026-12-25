# Dove si mettono le mani

## I file

| File | Cosa fa |
| --- | --- |
| `config/valle.json` | la mappa a lettere, i terreni da comprare, la vista, il salvataggio |
| `config/natura.json` | semi, alberi, vene, spinta, nastri, livelli, scorte |
| `config/roba.json` | le merci e i loro prezzi |
| `config/edifici.json` | macchine: prezzo, cosa entra, cosa esce, ogni quanto |
| `config/mezzi.json` | dal carretto all'aereo: quanto porta, quanto ci mette |
| `config/missioni.json` | le cinque fasi, le 25 missioni, gli ordini senza fine |
| `config/aspetto.json` | tetti agli effetti |
| `src/game/config.js` | carica i file e **controlla** che siano coerenti (`trovaErrori`) |
| `src/game/partita.js` | **le regole.** Non sa niente dello schermo: la usa anche il simulatore |
| `src/game/mercato.js` | mezzi, vendite, missioni, ordini. Regole anche queste |
| `src/game/trasporti.js` | i nastri: trovano la strada, si uniscono, portano. Regole anche queste |
| `src/game/salvataggio.js` | l'unico che tocca la memoria del telefono |
| `src/game/pixel.js` | il pennello a pixel |
| `src/game/sprite.js` | tutti i disegni, fatti una volta e poi copiati |
| `src/game/sprite_roba.js` | le merci e gli attrezzi |
| `src/game/tinte.js` | le tinte |
| `src/game/disegno.js` | la scena, riga per riga dall'alto in basso |
| `src/game/effetti.js` | granelli, cose che volano, scritte |
| `src/game/suono.js` | rumori e musica, senza file audio |
| `src/game/gioco.js` | ciclo, dito, vista, consigli; trasforma gli eventi in effetti e suoni |
| `src/ui/` | interfaccia React e stile |
| `strumenti/simula.mjs` | il giocatore finto |
| `strumenti/pagina.mjs` | tutto il gioco in un file solo |

## Il giro

Il dito → `gestoPer` decide il gesto quando si appoggia → `applica` su ogni cella toccata → il motore scrive in `p.eventi` → `gioco.js` li legge e fa partire effetti, suoni, avvisi → React si aggiorna quattro volte al secondo, o subito se è successo qualcosa.

## Le trappole già viste

- **La scena si disegna su una tela piccola**, un punto per pixel, e solo alla fine si ingrandisce. Quello che si disegna direttamente su quella grande esce con i pixel di un'altra misura.
- **Il fondo (prato, terra, nastri) si ridisegna solo quando cambia `p.disegno` o `p.fase`.** Chi cambia la mappa deve passare da `riordina`.
- **Il tempo del primo fotogramma può essere negativo**: `giro` lo taglia a zero.
- **Quello che viaggia su un nastro "prenota" il posto all'arrivo** (`inArrivo`). Senza contare la lunghezza, un nastro lungo rendeva meno di uno corto: `posto` ne tiene conto.
- **Dal magazzino si preleva a fine giro, prima chi è più a corto** (`prelievi`). Prima vinceva sempre la stessa macchina e l'altra restava ferma.
- **`o.pieno` vale fino al passo dopo**, anche se la macchina è appena stata svuotata col dito: `fermo` guarda se c'è davvero roba.
- **Un nastro può entrare in un altro** (`entra`, `dove`). Togliendo quello che porta, il primo che ci entrava si prende il pezzo che gli serve.
- **Cambiare la mappa cambia la durata**: dopo, si rifà `npm run simula`.
- **I pannelli lunghi**: ogni griglia ha `minmax(0, 1fr)`, o il contenuto la allarga fuori dallo schermo.
- **I file delle regole si importano a vicenda**: quello che serve appena si carica il file (`indice`, `colonna`, `riga`) sta in `config.js`, o la build si rompe anche se in sviluppo va.
- **La cella prima della colonna 0 è l'ultima della riga sopra.** Chi guarda i vicini sommando numeri deve controllare anche la colonna.
- **Un campo nuovo di `p`** che conta deve passare da `impacchetta` e `riapri`.
- **Una macchina larga 3 celle** occupa la cella in alto a sinistra; le altre sono `{ t: 'parte', di }`. `ancora(p, i)` trova quella giusta.
- **Se il giocatore finto si blocca**, prima di alzare o abbassare un numero si guarda quale macchina è ferma e perché: due volte su due era un difetto dei nastri.
