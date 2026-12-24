# Dove si mettono le mani

## Il giro

`config/*.json` → `config.js` li legge e **li controlla** (`trovaErrori`) → `partita.js` fa avanzare lo stato `p` di 1/60 di secondo alla volta → `disegno.js` ed `effetti.js` lo disegnano → `gioco.js` tiene il ciclo, i tocchi e avvisa React → `src/ui/` mostra i pannelli.

**Il motore non sa niente dello schermo.** I file da `caso` a `partita` girano anche senza browser: è così che il simulatore gioca centinaia di partite. Non ci va mai `window`, `document` o un disegno.

## `config/`

| File | Cosa c'è |
| --- | --- |
| `partita` | campo, torre, oro, esperienza, tappe, difficoltà, limiti |
| `scuole`, `sinergie` | le sei scuole, le 15 coppie, le 6 maestrie, i tre effetti di supporto |
| `armi`, `edifici`, `benedizioni`, `reliquie`, `guardiani` | quello che il giocatore usa |
| `nemici`, `ondate` | chi arriva, quando, da quanti lati |
| `progressi` | bauli e fondamenta |
| `grafica` | colori, dimensioni, effetti |

## `src/game/`

| File | Responsabilità |
| --- | --- |
| `config.js` | carica e controlla. `SPECIALI` elenca gli effetti che il motore conosce |
| `caso.js` | casualità con seme, dentro `p.caso`: stessa partita, stesso seme |
| `villaggio.js` | genera il borgo e calcola le strade dell'orda |
| `statistiche.js` | `ricalcola(p)`: conta le scuole, accende le sinergie, somma i bonus |
| `danni.js` | colpi, stati, morti, ampolle. Qui vive quasi ogni sinergia |
| `attacchi.js` | armi, edifici, proiettili, pozze, magia |
| `nemici.js` | arrivi, movimento, boss |
| `offerte.js` | carte, mercante, bivio, reliquie |
| `partita.js` | fasi, costruzione, comandi, salvataggio della partita |
| `salvataggio.js` | l'unico posto che tocca la memoria del telefono |
| `sprite.js`, `disegno.js`, `effetti.js`, `suono.js` | quello che si vede e si sente |
| `gioco.js` | il direttore: ciclo, tocchi, pausa, titolo |

## Tre cose che hanno già morso

- **Le distanze delle strade stanno in un `Float64Array`.** Con la precisione ridotta mezza orda restava senza strada e attraversava i muri. `terrenoPerso(p)` lo controlla, e il simulatore si ferma se succede.
- **L'origine `eco`** marca gli effetti nati da altri effetti. Un effetto nuovo dentro `danni.js` deve usarla, o due sinergie si alimentano a vicenda per sempre.
- **Le strade si rimescolano a fine ondata, non all'inizio.** Se si rimescolassero al corno, i puntini rossi mostrerebbero una strada diversa da quella vera.

## Aggiungere roba

- **Una reliquia o una benedizione che cambia numeri**: solo `config`, campo `mod`, con i nomi di `statistiche_base`.
- **Un effetto nuovo**: nome in `SPECIALI`, poi il pezzo di codice in `danni.js` o `attacchi.js`, poi la voce in `config` con `speciali`.
- **Un nemico**: `nemici.json`, il disegno in `sprite.js`, poi un'ondata che lo usa.
- **Un'icona**: metti il nome in `config` (campo `icona`), poi `npm i --no-save @iconify-json/game-icons` e `npm run icone`. I nomi si cercano su game-icons.net. Licenza CC BY 3.0: il credito sta nella schermata Crediti e non si toglie.

## Verificare

- `npm run build`
- `npm run simula -- 100 --stile attento` (stili: distratto, normale, attento; `--grado 0-4`; `--tutto` apre ogni scuola). Sotto le cento partite i numeri ballano di dieci punti.
- Nel browser in sviluppo, `window.gioco` dà accesso alla partita.
