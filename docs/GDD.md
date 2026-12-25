# Vallechiara: documento di design

**v9, 2026-12-24.** Comanda su tutto. Se il codice dice una cosa diversa, uno dei due è sbagliato.

## 1. Cos'è

Una valle addormentata sotto le nuvole. La coltivi strisciando il dito, costruisci le prime macchine di legno e ottone, e a ogni grande traguardo il Grande Albero si sveglia un po', le nuvole se ne vanno e si apre una terra nuova.

> **Ogni era toglie un gesto che hai fatto cento volte, e te ne dà uno nuovo.**

Quello che si deve provare, in ordine: **calma**, **piacere nelle mani**, **sollievo** quando una macchina prende il tuo posto, **orgoglio** guardando la valle dall'alto.

## 2. I gesti

Nessun personaggio. Il dito capisce da solo cosa fare da quello che tocca **per primo**, e poi continua a fare quello finché non lo alzi.

| Si striscia su | Succede |
| --- | --- |
| erba alta | si falcia, dà fibra, ricresce |
| campo assetato (goccia) | si annaffia |
| campo maturo (brilla) | si raccoglie; ogni 8 in una passata sola, una in più in regalo |
| albero, sasso, vena | tieni premuto: colpi uno dopo l'altro |
| macchina | un tocco prende quello che ha fatto e la ricarica dal paniere |
| prato vuoto, acqua | si sposta la vista; con due dita si allontana |

In basso si prende in mano la zappa, un seme o le ghiande. I semi sono infiniti.

**L'acqua:** una pianta beve quando la semini e di nuovo a metà. Se non beve si ferma e aspetta, non muore.

## 3. Il paniere

Uno solo, per tutta la valle: 40 posti per ogni cosa, 40 in più per ogni Dispensa. Se è pieno, quello che raccogli in più va agli uccellini, ma il campo si libera sempre.

## 4. Le ere

| Era | Terra che si apre | Gesto nuovo | Gesto tolto | Stato |
| --- | --- | --- | --- | --- |
| **1. Delle mani** | il prato di casa | tutti: falciare, seminare, annaffiare, fabbricare al banco | niente | **fatta** |
| **2. Dell'acqua** | la riva bassa | costruire e servire le macchine, scegliere dove metterle | annaffiare (irrigatore), segare (segheria) | **fatta** |
| **3. Del vapore** | le colline del rame | disegnare i nastri col dito, guidare la mietitrice | servire le macchine a mano, raccogliere campo per campo | da fare |
| **4. Dei cristalli** | il bosco di cristallo | tracciare le rotte dei dirigibili | portare avanti le cose una per una | da fare |

**La forza del ruscello:** una ruota dà 4, segheria e macina usano 2, un irrigatore 1. Se non basta, il gioco non fa costruire e lo dice. Mai un guasto.

## 5. I traguardi

Undici, in `config/traguardi.json`. Si consegna al Grande Albero, anche poco per volta. Ognuno sblocca qualcosa che si usa subito. I due "risvegli" cambiano era.

## 6. Quanto dura

Misurato con `npm run simula` il 2026-12-24. Il ritmo è quanti secondi costa un gesto al giocatore finto.

| | svelto | normale | tranquillo |
| --- | --- | --- | --- |
| Primo orto | 0,7 min | 0,9 | 1,4 |
| Primo risveglio | 4,8 | 5,7 | 8,2 |
| Il forno acceso | 12,4 | 17,7 | 28,6 |
| Secondo risveglio | 18,3 | 26,6 | 43,9 |

**Bersagli:** un traguardo ogni 1-2 minuti nella prima era, ogni 2-10 nella seconda; mai più del 10% del tempo ad aspettare. Una persona vera, che si guarda intorno, ci mette probabilmente fra 30 e 60 minuti: **va confermato giocando**.

A gioco chiuso la valle va avanti per al massimo 4 ore.

## 7. L'aspetto

**Pixel art alla Stardew Valley**, chiesta dall'autore il 2026-12-25. Una cella è 16×16 pixel, e un pixel è grande uguale dappertutto: niente mezze misure, niente sfumature, niente contorni sfocati.

- **Contorno** di un pixel, quasi nero ma della tinta della cosa. **Luce da sinistra in alto.** Cinque tinte per materiale, dallo scuro freddo al chiaro caldo.
- Prati a chiazze e ciuffi, ruscello con la riva di terra, terra zappata che si unisce ai campi vicini, casa di legno col tetto rosso.
- **Interfaccia di legno e pergamena**, caselle come in uno zaino, carattere Jersey 10 (si deve leggere: ne è stato scartato uno perché la C sembrava una O).
- Tutto si muove un poco: erba, chiome, acqua, farfalle. La luce cambia dall'alba alla sera ed è **solo bella da vedere**.
- Quello che dorme è grigio-azzurro, quello che si sveglia prende colore.

La musica è un giro lento che non si ripete mai uguale. Raccogliere suona una scala che sale.
