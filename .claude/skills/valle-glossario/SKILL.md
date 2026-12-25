---
name: valle-glossario
description: Vocabolario condiviso fra il linguaggio comune dell'autore e le entità del codice, più il registro delle cose già rifiutate. Consultala ogni volta che una richiesta usa termini di gioco in italiano, e sempre prima di proporre qualcosa di nuovo.
---

# Il vocabolario, e il registro dei rifiuti

## Le parole del gioco

| Parola | Cosa intende | Dove vive |
| --- | --- | --- |
| **la valle, la mappa** | tutto il campo di gioco | `valle.json`, `p.celle` |
| **il capitolo, la fase, l'era** | un pezzo di storia con le sue novità | `missioni.json` → `capitoli` |
| **il traguardo, la missione** | quello scritto in alto | `missioni.json` → `elenco`, `p.missione` |
| **la cassetta** | dove si mette la roba da vendere, sulla strada | `p.cassetta`, `mercato.js` |
| **il pastore, il carro, i mezzi** | chi porta la roba in paese e torna coi soldi | `mezzi.json`, `p.mezzo` |
| **il paese, il livello** | le case sotto la strada; cresce con le stelle | `paese.json`, `p.paese`, `p.stelle` |
| **gli ordini** | quello che chiede la gente, senza scadenza | `p.ordini` |
| **la fama** | più ne vendi di una cosa, più te la pagano | `p.venduti`, `fama` |
| **il campo, le zolle** | terra comprata, da zappare e seminare | `o.zolle` |
| **la gente, gli operai** | persone con un mestiere, fanno da sole | `persone.json`, `p.persone` |
| **la sacca** | semi e becchime da prendere in mano | `g.mano` tipo `sacca` |
| **la bottega** | dove si compra; la roba arriva col pastore | `bottega.json`, `p.arrivi` |
| **la scorta, vendi/tieni** | quanto resta in casa | `p.tieni` |
| **il livello di un edificio** | fa il doppio nello stesso posto | `o.liv` |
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
| **Vendere con un clic, campi gratis, semi infiniti** | 2026-12-25 | *"la cultura iniziale non dev essere infinita ma si deve conquistare e acquistare"* |
| **I modelli semplici, da gioco da browser** | 2026-12-25 | *"dev essere un gioco che la gente vuole giocare non un flash games"* |
| **Un personaggio da guidare** | rifiutato **cinque volte** | *"non l'omino che si muove"* · *"non vorrei un personaggio ma più da gestionale che col dito comando"* · *"va bene la torre al centro ferma"* · *"nessun personaggio"* |
| **Le corsie** | 2026-12-24 | *"non vorrei un tower defence a corsie, ma più un gioco a orde"* |
| **Il tower defense a reclute** | 2026-08-11 | *"sembra molto noioso da vedere e giocare"* |
| **La scacchiera** | 2026-08-11 | *"non voglio questa cosa a scacchiera"* |
| **Il puzzle di incastro** | 2026-08-11 | *"non vorrei però un puzzle game"* |
| **Le azioni che partono da sole** | 2026-08-12 | *"quando clicco a caso pianta solo e sempre gli alberi"* |

**Riproporre una di queste è l'errore più caro che puoi fare.** Due giochi di fila sono stati bocciati perché *noiosi da guardare*: se il dito non ha niente di bello da fare, il gioco è già morto.

## Cosa vuole adesso

Un gioco *"quasi infinito"*. Ogni mestiere parte a mano, passa per una persona e arriva all'automatico, *"ma con un intermezzo che migliora sempre"*. Tante colture e tanti minerali. Un senso per fare e migliorare le cose.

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
