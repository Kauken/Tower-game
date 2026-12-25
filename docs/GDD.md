# Vallechiara: documento di design

**v11, 2026-12-25.** Comanda su tutto. Se il codice dice una cosa diversa, uno dei due è sbagliato.

## 1. Cos'è

Un prato vuoto, una casa e un banchetto sulla strada. All'inizio porti al mercato cinque rape col carretto. Alla fine una fabbrica intera carica aerei da sola.

> **Ogni fase toglie un gesto che hai fatto cento volte, e te ne dà uno nuovo.**

Quello che si deve provare, in ordine: **aria**, **piacere nelle mani**, **sollievo** quando una macchina prende il tuo posto, **orgoglio** guardando le linee dall'alto.

## 2. Le cinque fasi

Si passa alla fase dopo **comprando il mezzo più grande**.

| Fase | Mezzo | Gesto nuovo | Gesto tolto |
| --- | --- | --- | --- |
| **1. Il banchetto** | carretto, 5 pezzi | zappare, seminare, annaffiare, raccogliere, tagliare, mandare il carretto | niente |
| **2. La bottega** | furgone, 25 | costruire le macchine, riempirle, svuotarle, spingerle | zappare a parte (la seminatrice), annaffiare (l'irrigatore) |
| **3. La fabbrica** | camion, 80 | tirare i nastri, comprare terreni, migliorare | mandare il mezzo, coltivare (trattore), tagliare (boscaiolo), servire le macchine |
| **4. L'industria** | treno, 300 | disegnare tante linee insieme, scegliere cosa vendere | rifornire a mano |
| **5. Il campo di volo** | aereo, 1200 | la fabbrica di motori, ordini senza fine dalle città | niente resta a mano, se non lo vuoi |

## 3. I gesti

Nessun personaggio. Il dito decide cosa fare da quello che tocca **per primo**, e continua a fare quello finché non lo alzi.

| Si striscia su | Succede |
| --- | --- |
| prato, con la zappa o coi semi in mano | si zappa, si semina |
| campo assetato (goccia) | si annaffia |
| campo maturo | si raccoglie |
| albero, vena | tieni premuto: colpi uno dopo l'altro |
| macchina | la riempie e la svuota; se sta già lavorando la **spinge**: tre volte più veloce per 4 secondi |
| prato vuoto | sposta la vista; due dita avvicinano e allontanano |

**Tenere premuta** una macchina apre la scheda: ricetta, cosa le manca, livello, Sposta, Smonta, Stacca i nastri.

**I nastri:** si tira da una macchina all'altra, oppure si tocca la partenza e poi l'arrivo. La strada la trova il gioco. Due nastri che vanno nello stesso posto si uniscono, quelli che si incrociano fanno un ponte. Un tocco su un nastro lo toglie e ridà le monete.

**I livelli:** ogni miglioria raddoppia quello che una macchina fa, nello stesso posto. È il modo di crescere senza affollare il prato.

## 4. Il mercato

- **Una missione alla volta**, in alto. Chiede merce, oppure un acquisto. Le missioni sono 25, in `config/missioni.json`; dopo l'ultima arrivano ordini senza fine, ognuno un po' più grande.
- **La merce della missione parte per prima**, sul mezzo più grande. Il resto si vende da solo, dal più caro.
- **Quello che serve alle tue macchine non si svende**: se ne tiene un quarto del magazzino. In *Le tue merci* si può cambiare, cosa per cosa.
- **Le scorte sono una sola**, uguali in tutti i magazzini. Il tetto cresce a ogni fase.
- **I mezzi più piccoli continuano a lavorare** accanto a quelli grandi, su strada, binari e pista.
- Non si perde niente: smontare ridà tutto, le piante non muoiono, nessun tempo che scade.

A gioco chiuso la valle va avanti per al massimo 20 minuti di lavoro: basta per trovare una sorpresa, non per saltare una fase.

## 5. L'aspetto

**Pixel art pulita.** Chiesta dall'autore il 2026-12-25: *"mi fa mancare l aria"* della versione affollata, dopo *"falla piu alla stardew valley"* di quella liscia. Valgono tutte e due.

- **Un prato chiaro e vuoto.** Niente erba alta, fiori, chiazze, buio della sera. Quello che c'è serve a qualcosa.
- **Ogni macchina ha il suo spazio**: una cella libera tutto intorno, obbligatoria, e un cortiletto chiaro sotto.
- **Un'insegna dice cosa fa**: la merce disegnata grande sulla facciata. Un colore di tetto per mestiere.
- **Nastri chiari e stretti, merce grande sopra.** Si segue con gli occhi dove va.
- **In alto** la missione, due o tre scorte che servono adesso, le monete. **In basso** al massimo quattro tasti.
- Un fumetto solo quando una macchina è ferma e tocca a te.
- Una cella è 16×16 pixel, un pixel è grande uguale dappertutto. Contorno scuro, luce da sinistra. Scritte in Nunito, schede chiare.

## 6. Quanto dura

Misurato con `npm run simula` il 2026-12-25. Il ritmo è quanti secondi costa un gesto al giocatore finto.

| Minuti | svelto | normale | tranquillo |
| --- | --- | --- | --- |
| Il furgone | 2,8 | 3,5 | 5,1 |
| Il camion | 9,4 | 14,7 | 23,7 |
| Il treno | 27,1 | 33,5 | 44,1 |
| Il primo aereo | 48,8 | 57,7 | 72,6 |
| Il giro del mondo | 69,0 | 83,2 | 100,2 |

**Bersagli:** una missione ogni 1-3 minuti nella prima fase, mai più di 10 fra una e l'altra; mani ferme sotto il 15% a ritmo tranquillo.

**Mani ferme**, per fase: svelto 41/0/67/16/2, normale 20/0/44/3/0, tranquillo 4/0/14/0/0 (per cento). Il ritmo svelto fa sette gesti al secondo e nella fabbrica resta ad aspettare: **è il punto debole da guardare giocando.** Una persona vera si guarda intorno e sbaglia: probabilmente ci metterà di più.
