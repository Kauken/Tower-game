# Dove si mettono le mani

## I file

| File | Cosa fa |
| --- | --- |
| `config/valle.json` | la mappa a lettere, i terreni e i loro prezzi, la vista, il salvataggio |
| `config/natura.json` | semi, alberi, frutti, erba, concime, mani, livelli, scorte |
| `config/roba.json` | le merci e i loro prezzi (prezzo 0 = non si vende) |
| `config/animali.json` | cosa mangiano, cosa danno, ogni quanto |
| `config/edifici.json` | grandezza, prezzo, cosa entra ed esce, chi ospita, che gesto `toglie` |
| `config/persone.json` | mestieri, prezzi, attrezzi |
| `config/mezzi.json` | dall'asino al carro: quanto porta, quanto è svelto |
| `config/bottega.json` | cosa si compra e a quanto |
| `config/paese.json` | stelle, livelli, ordini, fama, clienti, dove stanno le case |
| `config/missioni.json` | capitoli e traguardi, e cosa sblocca ognuno |
| `config/aspetto.json` | tetti agli effetti |
| `src/game/config.js` | carica i file e **controlla** che siano coerenti (`trovaErrori`) |
| `src/game/partita.js` | **le regole**: mappa, campi, alberi, costruire, macchine. Non sa niente dello schermo |
| `src/game/animali.js` | le bestie: casa, fame, cosa cresce. Regole |
| `src/game/persone.js` | chi lavora: cerca da sé, usa le stesse funzioni del dito. Regole |
| `src/game/mercato.js` | cassetta, viaggi, bottega, ordini, paese, traguardi. Regole |
| `src/game/salvataggio.js` | l'unico che tocca la memoria del telefono |
| `src/game/pixel.js` · `tinte.js` | il pennello a pixel e le tinte |
| `src/game/modelli.js` | i disegni grandi: edifici, bestie, persone, carri, paese |
| `src/game/sprite_roba.js` | merci, attrezzi, piante |
| `src/game/sprite.js` | il foglio: dipinge tutto una volta |
| `src/game/disegno.js` | la scena, dall'alto in basso |
| `src/game/effetti.js` · `suono.js` | granelli, voli, scritte; rumori e musica |
| `src/game/guida.js` | il consiglio in basso e la mano che mostra il gesto |
| `src/game/gioco.js` | ciclo, dito, vista; trasforma gli eventi in effetti e suoni |
| `src/ui/` | interfaccia React e stile |
| `strumenti/simula.mjs` | il giocatore finto, senza schermo |
| `strumenti/prova/` | prove nel browser col tocco: `segui.cjs` gioca seguendo **solo i consigli a schermo**, `fuzz.cjs` tocca a caso |
| `strumenti/fogli/` | tutti i disegni su una pagina, per guardarli |
| `strumenti/pagina.mjs` | tutto il gioco in un file solo |

## Il giro

Il dito → `gestoPer` decide il gesto quando si appoggia → `GESTI` in `gioco.js` chiama il motore, una volta sola per ogni cosa toccata nella passata → il motore scrive in `p.eventi` → `gioco.js` li legge e fa partire effetti, suoni, avvisi → React si aggiorna quattro volte al secondo, o subito se è successo qualcosa.

## Le trappole già viste

- **La scena si disegna su una tela piccola**, un punto per pixel, e solo alla fine si ingrandisce. Quello che si disegna direttamente su quella grande esce con i pixel di un'altra misura.
- **Il fondo (prato, strade, terreni velati) si ridisegna solo quando cambia `p.disegno`.** Chi cambia la mappa deve passare da `riordina`.
- **Il tempo del primo fotogramma può essere negativo**: `giro` lo taglia a zero.
- **`o.pieno` vale fino al passo dopo**, anche se la macchina è appena stata svuotata col dito: `fermo` guarda se c'è davvero roba.
- **Cambiare la mappa cambia la durata**: dopo, si rifà `npm run simula`.
- **I pannelli lunghi**: ogni griglia ha `minmax(0, 1fr)`, o il contenuto la allarga fuori dallo schermo.
- **I file delle regole si importano a vicenda**: quello che serve appena si carica il file (`indice`, `colonna`, `riga`) sta in `config.js`, o la build si rompe anche se in sviluppo va.
- **La cella prima della colonna 0 è l'ultima della riga sopra.** Chi guarda i vicini sommando numeri deve controllare anche la colonna.
- **Un campo nuovo di `p`** che conta deve passare da `impacchetta` e `riapri`.
- **Un edificio occupa `w`×`h` celle** e sta in quella in alto a sinistra; le altre sono `{ t: 'parte', di }`. `ancora(p, i)` trova quella giusta.
- **Se il giocatore finto si blocca**, prima di toccare un numero si guarda cosa è fermo e perché: quasi sempre è un difetto vero.
- **`chi` è una parola riservata**: dentro gli eventi dice quale persona ha agito, e nel salvataggio viene tolta. Un campo chiamato `chi` sparisce riaprendo il gioco (era successo al nome di chi fa gli ordini).
- **Quello che fa una persona può togliere un comando a te.** Chi lavora nei campi risemina subito: per cambiare coltura serve `z.poi`. Ogni mestiere nuovo va provato chiedendosi "e se io volessi un'altra cosa?".
- **Una cosa in mano non deve bloccare il resto.** Col becchime in mano il dito prende comunque le uova.
