---
name: valle-glossario
description: Vocabolario condiviso fra il linguaggio comune dell'autore e le entità del codice, più il registro delle cose già rifiutate. Consultala ogni volta che una richiesta usa termini di gioco in italiano, e sempre prima di proporre qualcosa di nuovo.
---

# Il vocabolario, e il registro dei rifiuti

## Le parole del gioco

| Parola | Cosa intende | Dove vive |
| --- | --- | --- |
| **la valle, la mappa** | tutto il campo di gioco | `valle.json`, `p.celle` |
| **l'era** | capitolo del gioco, cambia col risveglio dell'albero | `p.era`, `traguardi.json` → `ere` |
| **il traguardo, la milestone, l'obiettivo** | una consegna al Grande Albero | `traguardi.json` → `elenco` |
| **l'albero** | attenzione: il Grande Albero che parla, o uno da legna? | `grande` / `albero` |
| **il campo, l'orto** | terra zappata | celle `campo` |
| **la macchina, la struttura** | un edificio con una ricetta | `edifici.json` |
| **il banco** | dove si fabbrica a mano tenendo premuto | `ricette.json` |
| **il paniere, l'inventario, il magazzino** | la roba raccolta, una sola per tutta la valle | `p.roba` |
| **la forza, l'energia** | quella del ruscello, dalla ruota | `forza(p)` |
| **l'automazione** | una macchina che toglie un gesto | |
| **i mezzi** | mietitrice, custodi di pietra, dirigibile | `trasporti.js` |
| **il nastro** | collega due macchine, o una macchina e la dispensa | `p.nastri` |
| **le nuvole** | coprono le terre chiuse | `aperta(p, i)` |
| **la luce del bosco** (nel codice `folletto`) | passa ogni tanto, toccata fa un regalo | `natura.json` → `folletto` |

## Il registro dei rifiuti: leggilo prima di proporre

| Cosa | Quando | Le sue parole |
| --- | --- | --- |
| **Torre di Guardia (difendere un borgo dalle orde)** | 2026-12-24 | *"No, lo trovo noioso"*: *"guardavo e basta"*, *"l'aspetto o l'atmosfera"* |
| **La grafica morbida, a forme lisce da app** | 2026-12-25 | *"non mi piace proprio, falla più alla Stardew Valley, troppo brutta così"* |
| **L'aria infantile** (guance rosse, vocine, esclamazioni) | 2026-12-25 | *"non farlo troppo infantile"* |
| **Il caos sullo schermo** | 2026-12-25 | *"non fare un gioco caotico e noioso"* |
| **Un personaggio da guidare** | rifiutato **cinque volte** | *"non l'omino che si muove"* · *"non vorrei un personaggio ma più da gestionale che col dito comando"* · *"va bene la torre al centro ferma"* · *"nessun personaggio"* |
| **Le corsie** | 2026-12-24 | *"non vorrei un tower defence a corsie, ma più un gioco a orde"* |
| **Il tower defense a reclute** | 2026-08-11 | *"sembra molto noioso da vedere e giocare"* |
| **La scacchiera** | 2026-08-11 | *"non voglio questa cosa a scacchiera"* |
| **Il puzzle di incastro** | 2026-08-11 | *"non vorrei però un puzzle game"* |
| **Le azioni che partono da sole** | 2026-08-12 | *"quando clicco a caso pianta solo e sempre gli alberi"* |

**Riproporre una di queste è l'errore più caro che puoi fare.** Due giochi di fila sono stati bocciati perché *noiosi da guardare*: se il dito non ha niente di bello da fare, il gioco è già morto.

## Cosa gli è piaciuto dell'isola, e torna utile

Fare le cose con la mano. Gli alberi che si ripiantano. Una macchina che toglie una domanda alla volta. Le macchine che si vedono lavorare. I nastri tracciati col dito. L'energia che non fa saltare tutto.

## Come parla dei problemi

| Dice | Vuol dire quasi sempre |
| --- | --- |
| *"è spento", "sembra dilettantesco"* | manca risposta immediata → `valle-sensazione` |
| *"non si capisce niente"* | l'interfaccia non dice perché una cosa è successa o no |
| *"è noioso"* | le mani sono ferme, oppure manca una cosa nuova da aspettare |
| *"è lento / troppo veloce"* | chiedi **a che traguardo** è, poi `bilanciatore` |
| *"non ne ho mai abbastanza"* | un materiale fa da tappo: fatti dire quale |
| *"si è bloccato"* | un errore, oppure una regola non spiegata |
