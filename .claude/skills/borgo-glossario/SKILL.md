---
name: borgo-glossario
description: Vocabolario condiviso fra il linguaggio comune dell'autore e le entità del codice, più il registro delle cose già rifiutate. Consultala ogni volta che una richiesta usa termini di gioco in italiano, e sempre prima di proporre qualcosa di nuovo.
---

# Il vocabolario, e il registro dei rifiuti

## Le parole del gioco

| Parola | Cosa intende | Dove vive |
| --- | --- | --- |
| **il borgo, il villaggio** | il campo: torre, case, ostacoli, edifici | `villaggio.js` |
| **la torre** | quella al centro. Se cade, la partita finisce | `p.vita`, `attacchi.js` |
| **l'orda, l'ondata** | i nemici di un turno | `ondate.json`, `nemici.js` |
| **la quiete** | la fase fra due ondate, quando si costruisce | `p.fase` |
| **la scuola, la pool** | ferro, fuoco, gelo, fulmine, veleno, sacro | `scuole.json` |
| **la sinergia** | effetto fra due scuole, 3 punti e 3 punti | `sinergie.json` → `coppie` |
| **la maestria** | effetto di una scuola sola, 6 punti | `sinergie.json` → `maestrie` |
| **la carta** | una delle tre scelte quando sali di livello | `offerte.js` |
| **il potenziamento** | parola vaga: può essere carta, benedizione, reliquia o edificio migliorato. Chiarisci | |
| **la benedizione** | potenziamento passivo, se ne portano 6 | `benedizioni.json` |
| **la reliquia, l'oggetto** | passivo senza limite, alla Isaac | `reliquie.json` |
| **l'evoluzione** | un'arma al livello 5 con la benedizione giusta | `armi.json` → `evoluzione` |
| **il negozio, lo shop** | il mercante | `offerte.js` |
| **il bivio** | due porte, se ne prende una | `offerte.js` → `PORTE` |
| **la magia** | quella del guardiano, si lancia toccando il campo | `guardiani.json` |
| **l'ampolla** | premio lasciato da un nemico, si usa toccandola | `partita.json` → `ampolle` |
| **i soldi, l'oro** | valuta della partita | `p.oro` |
| **le rune** | valuta che resta fra una partita e l'altra | `progressi.json` |

## Il registro dei rifiuti: leggilo prima di proporre

| Cosa | Quando | Le sue parole |
| --- | --- | --- |
| **Un personaggio da guidare** | rifiutato **quattro volte** | *"non l'omino che si muove"* · *"non vorrei un personaggio ma più da gestionale che col dito comando"* · *"va bene la torre al centro ferma"* |
| **Le corsie** | 2026-12-24 | *"non vorrei un tower defence a corsie, ma più un gioco a orde"* |
| **Una torre sola senza niente attorno** | 2026-12-24 | *"non dev'essere un'unica torre [...] magari una sorta di villaggio"* |
| **Il tower defense a reclute** | 2026-08-11 | *"sembra molto noioso da vedere e giocare"* |
| **La scacchiera** | 2026-08-11 | *"non voglio questa cosa a scacchiera"* |
| **Il puzzle di incastro** | 2026-08-11 | *"non vorrei però un puzzle game"* |
| **Le azioni che partono da sole** | 2026-08-12 | *"quando clicco a caso pianta solo e sempre gli alberi"* |

**Riproporre una di queste è l'errore più caro che puoi fare.** Il quarto rifiuto conta ancora: il gioco di adesso è un parente stretto di quello bocciato perché noioso da guardare. Se l'autore torna a dirlo, è la prima cosa da prendere sul serio.

## Come parla dei problemi

| Dice | Vuol dire quasi sempre |
| --- | --- |
| *"è spento", "sembra dilettantesco"* | manca risposta immediata → `borgo-sensazione` |
| *"non si capisce niente"* | l'interfaccia non dice perché una cosa è successa o no |
| *"è noioso"* | non c'è una decisione, oppure durante l'ondata non c'è niente da fare con le mani |
| *"è troppo difficile / facile"* | chiedi **a che ondata** è morto, poi `bilanciatore` |
| *"non è bilanciato"* | qualcosa vince sempre o non serve mai: fatti dire cosa |
| *"si è bloccato"* | un errore, oppure una regola non spiegata |
