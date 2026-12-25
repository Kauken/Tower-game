---
name: valle-glossario
description: Vocabolario condiviso fra il linguaggio comune dell'autore e le entità del codice, più il registro delle cose già rifiutate. Consultala ogni volta che una richiesta usa termini di gioco in italiano, e sempre prima di proporre qualcosa di nuovo.
---

# Il vocabolario, e il registro dei rifiuti

## Le parole del gioco

| Parola | Cosa intende | Dove vive |
| --- | --- | --- |
| **la valle, la mappa** | tutto il campo di gioco | `valle.json`, `p.celle` |
| **la fase, l'era** | capitolo del gioco, cambia comprando il mezzo più grande | `p.fase`, `missioni.json` → `fasi` |
| **la missione, il traguardo, l'obiettivo** | quello scritto in alto | `missioni.json` → `elenco`, `p.missione` |
| **il mercato, il banchetto** | dove parte la merce; dalla fase 3 è un magazzino | la casa con `fisso` |
| **il campo, l'orto** | terra zappata | celle `campo` |
| **la macchina, la struttura** | un edificio che trasforma o produce | `edifici.json` |
| **le scorte, il magazzino, l'inventario** | la merce, una sola per tutta la valle | `p.roba` |
| **i mezzi** | carretto, furgone, camion, treno, aereo | `mezzi.json`, `p.mezzi` |
| **il trattore, il boscaiolo** | macchine che lavorano intorno a sé | `guida` in `partita.js` |
| **il nastro** | collega due macchine, o una macchina e il magazzino | `p.nastri`, `trasporti.js` |
| **il livello, migliorare** | la macchina fa il doppio nello stesso posto | `o.liv`, `natura.json` → `livelli` |
| **la spinta** | il dito su una macchina che lavora la fa correre | `o.spinta` |
| **il terreno** | un pezzo di mappa da comprare | `valle.json` → `lotti` |

## Il registro dei rifiuti: leggilo prima di proporre

| Cosa | Quando | Le sue parole |
| --- | --- | --- |
| **Torre di Guardia (difendere un borgo dalle orde)** | 2026-12-24 | *"No, lo trovo noioso"*: *"guardavo e basta"*, *"l'aspetto o l'atmosfera"* |
| **La grafica morbida, a forme lisce da app** | 2026-12-25 | *"non mi piace proprio, falla più alla Stardew Valley, troppo brutta così"* |
| **L'aria infantile** (guance rosse, vocine, esclamazioni) | 2026-12-25 | *"non farlo troppo infantile"* |
| **Il prato affollato** (erba alta, fiori, alberi fitti, sera, legno e pergamena) | 2026-12-25 | *"lo vedo molto caotico, questa grafica mi fa mancare l aria non si casci nulle e non si vede bene"* |
| **Il caos sullo schermo** | 2026-12-25 | *"non fare un gioco caotico e noioso"* |
| **Un personaggio da guidare** | rifiutato **cinque volte** | *"non l'omino che si muove"* · *"non vorrei un personaggio ma più da gestionale che col dito comando"* · *"va bene la torre al centro ferma"* · *"nessun personaggio"* |
| **Le corsie** | 2026-12-24 | *"non vorrei un tower defence a corsie, ma più un gioco a orde"* |
| **Il tower defense a reclute** | 2026-08-11 | *"sembra molto noioso da vedere e giocare"* |
| **La scacchiera** | 2026-08-11 | *"non voglio questa cosa a scacchiera"* |
| **Il puzzle di incastro** | 2026-08-11 | *"non vorrei però un puzzle game"* |
| **Le azioni che partono da sole** | 2026-08-12 | *"quando clicco a caso pianta solo e sempre gli alberi"* |

**Riproporre una di queste è l'errore più caro che puoi fare.** Due giochi di fila sono stati bocciati perché *noiosi da guardare*: se il dito non ha niente di bello da fare, il gioco è già morto.

## Cosa gli è piaciuto dell'isola, e torna utile

Fare le cose con la mano. I nastri che trovano la strada da soli. Gli alberi che si ripiantano. Una macchina che toglie una domanda alla volta. Le macchine che si vedono lavorare. I nastri tracciati col dito. L'energia che non fa saltare tutto.

## Come parla dei problemi

| Dice | Vuol dire quasi sempre |
| --- | --- |
| *"è spento", "sembra dilettantesco"* | manca risposta immediata → `valle-sensazione` |
| *"non si capisce niente"* | l'interfaccia non dice perché una cosa è successa o no |
| *"è noioso"* | le mani sono ferme, oppure manca una cosa nuova da aspettare |
| *"è lento / troppo veloce"* | chiedi **a che missione** è, poi `bilanciatore` |
| *"non ne ho mai abbastanza"* | un materiale fa da tappo: fatti dire quale |
| *"si è bloccato"* | un errore, oppure una regola non spiegata |
