# Vallechiara: documento di design

**v10, 2026-12-25.** Comanda su tutto. Se il codice dice una cosa diversa, uno dei due è sbagliato.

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
| cristallo carico (era 4) | si coglie, si ricarica da solo |
| prato vuoto, acqua | si sposta la vista; con due dita si allontana |

**Tenere premuta** una costruzione apre la sua scheda: cosa fa, cosa le manca, Ferma, Sposta, Smonta. Toccarla quando non c'è niente da servire fa lo stesso. Lavorando vicino al bordo la vista scorre da sola. **La lente** mostra la valle in tutta la sua larghezza e torna vicino, con un dito solo.

In basso si prende in mano la zappa, un seme, le ghiande o i nastri. I semi sono infiniti.

**L'acqua:** una pianta beve quando la semini e di nuovo a metà. Se non beve si ferma e aspetta, non muore.

## 3. Il paniere

Uno solo, per tutta la valle: 40 posti per ogni cosa, 40 in più per ogni Dispensa. Se è pieno, quello che raccogli in più si perde, ma il campo si libera sempre.

## 4. Le ere

| Era | Terra che si apre | Gesto nuovo | Gesto tolto | Stato |
| --- | --- | --- | --- | --- |
| **1. Delle mani** | il prato di casa | tutti: falciare, seminare, annaffiare, fabbricare al banco | niente | **fatta** |
| **2. Dell'acqua** | la riva bassa | costruire e servire le macchine, scegliere dove metterle | annaffiare (irrigatore), segare (segheria) | **fatta** |
| **3. Del vapore** | le colline del rame | collegare le macchine coi nastri, disegnare il giro della mietitrice | servire le macchine a mano, raccogliere campo per campo | **fatta** |
| **4. Dei cristalli** | il bosco di cristallo | cogliere i cristalli, dare le tappe al dirigibile | abbattere e ripiantare (custode di pietra), servire le macchine lontane | **fatta** |

**I nastri:** si tocca la partenza, poi l'arrivo; la strada la trova il gioco. La Dispensa vale come tutto il paniere. Passano sull'acqua e uno sopra l'altro; un campo sulla strada si raccoglie e lascia il posto, e il gioco lo dice.

**I mezzi.** La *mietitrice* percorre il giro disegnato col dito: raccoglie, risemina, falcia. Il *custode di pietra* lavora attorno al suo basamento. Il *dirigibile* fa il giro delle tappe scelte, al massimo otto: ritira il pronto e porta quel che manca.

**La sacca** (era 3): raccogliendo, il campo si risemina da solo.

**La forza:** una ruota dà 4, una caldaia 8; segheria e macina usano 2, un irrigatore 1. Se non basta, il gioco non fa costruire e lo dice. Mai un guasto.

## 5. I traguardi

Ventitré, in `config/traguardi.json`. Si consegna al Grande Albero, anche poco per volta. Ognuno sblocca qualcosa che si usa subito. I quattro "risvegli" cambiano era. I testi sono pagine del quaderno di chi custodiva la valle prima: tono asciutto, niente vocine.

**Dopo l'ultimo risveglio il gioco non si chiude**: cominciano le *Fioriture*, consegne senza fine; ognuna fa crescere le piante il 4% più in fretta, fino a dodici.

## 6. Quanto dura

Misurato con `npm run simula` il 2026-12-25, due partite per ritmo. Il ritmo è quanti secondi costa un gesto al giocatore finto.

| | svelto | normale | tranquillo |
| --- | --- | --- | --- |
| Primo orto | 0,7 min | 0,9 | 1,3 |
| Primo risveglio | 4,7 | 5,7 | 7,3 |
| Il forno acceso | 10,2 | 12,3 | 16,4 |
| Secondo risveglio | 15,6 | 18,2 | 24,0 |
| Terzo risveglio | 41-46 | 41-45 | 54-55 |
| Ultimo risveglio | 54-60 | 53-58 | 71-72 |

**Bersagli:** un traguardo ogni 1-3 minuti nella prima era, mai più di 8 fra l'uno e l'altro; mai più del 10% del tempo ad aspettare. Il ritmo svelto oggi aspetta il **25-29%**: è sopra il bersaglio, gli altri due sono sotto (5% e quasi zero). Il giocatore finto non si guarda intorno e non sbaglia: una persona vera ci metterà probabilmente due o tre volte tanto, e **va confermato giocando**.

A gioco chiuso la valle va avanti per al massimo 4 ore.

## 7. L'aspetto

**Pixel art alla Stardew Valley**, chiesta dall'autore il 2026-12-25. Una cella è 16×16 pixel, e un pixel è grande uguale dappertutto: niente mezze misure, niente sfumature, niente contorni sfocati.

- **Contorno** di un pixel, quasi nero ma della tinta della cosa. **Luce da sinistra in alto.** Cinque tinte per materiale, dallo scuro freddo al chiaro caldo.
- Prati a chiazze e ciuffi, ruscello con la riva di terra, terra zappata che si unisce ai campi vicini, casa di legno col tetto rosso.
- **Interfaccia di legno e pergamena**, caselle come in uno zaino, carattere Jersey 10 (si deve leggere: ne è stato scartato uno perché la C sembrava una O).
- Tutto si muove un poco: erba, chiome, acqua, farfalle. La luce cambia dall'alba alla sera ed è **solo bella da vedere**.
- Quello che dorme è grigio-azzurro, quello che si sveglia prende colore.

**Non infantile** (chiesto il 2026-12-25): l'Albero ha un volto scavato nella corteccia, senza guance rosse né sorrisi; verdi e rosa meno accesi; i testi parlano a un adulto.

La musica è un giro lento che non si ripete mai uguale. Raccogliere suona una scala che sale.
