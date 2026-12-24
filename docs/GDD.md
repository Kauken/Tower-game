# Torre di Guardia: il documento di design (v8)

Un borgo medievale, una torre al centro, quindici ondate. L'orda esce dal bosco e **passa in mezzo alle case**. Tu costruisci, scegli i potenziamenti e guardi se la tua combinazione regge.

Un po' di Vampire Survivors (orde fitte, la torre spara da sola, sali di livello e scegli una carta), un po' di Isaac (reliquie, oggetti che si incastrano, bauli che allargano il mazzo), un po' di tower defense (muri ed edifici, ma **niente corsie**).

## La frase che decide tutto

> ### Ogni scelta deve cambiare che partita stai giocando.

Una carta, un edificio o una reliquia vale se sposta le scelte dopo di sé. Un aumento che si prende sempre, o mai, è fuori posto.

## 1. Il campo

- 9 colonne per 13 righe, la torre in mezzo, 8 case e 6 ostacoli messi a caso a ogni partita.
- **Non ci sono corsie.** L'orda cerca da sola la strada più breve fra case, ostacoli ed edifici. Se chiudi un passaggio gira attorno; se il giro costa troppo, si ferma a sfondare.
- Un muro quindi non è un blocco: è **un modo di decidere dove passano**. I puntini rossi in fase di quiete mostrano le strade vere della prossima ondata, e cambiano mentre costruisci.
- Le case pagano la tassa a fine ondata se sono in piedi. Qualcuno viene solo per bruciarle.

## 2. Il giro di una partita

1. **Quiete.** Costruisci, ripari, migliori. Nessun timer.
2. **Suoni il corno**: parte l'ondata. La torre e gli edifici sparano da soli. Tu lanci la **magia** del guardiano toccando il campo, e raccogli le **ampolle** lasciate dai nemici.
3. Durante l'ondata si sale di **livello**: il gioco si ferma e scegli una carta su tre.
4. A fine ondata arrivano tasse e premio. Poi, in punti fissi:

| Tappa | Dopo le ondate | Cosa dà |
| --- | --- | --- |
| **Il mercante** | 2, 4, 7, 9, 12, 14 | reliquie, un livello d'arma, riparazioni: si paga in oro |
| **Il bivio** | 3, 6, 8, 11, 13 | due porte, se ne prende una |
| **Il boss** | 5, 10, 15 | Re Troll, Lich, Vharax il Drago |

Tre atti da cinque ondate: bosco (goblin, lupi, orchi), morti (scheletri, zombi, spettri), inferno (diavoletti, segugi, gargolle).

## 3. Le scuole e le sinergie

Sei scuole: **ferro, fuoco, gelo, fulmine, veleno, sacro**. Ognuna porta un guardiano, due armi, un edificio, due benedizioni e le sue reliquie.

Ogni cosa che prendi **conta un punto** per la sua scuola:

- **3 punti in una e 3 in un'altra** accendono la loro sinergia. Sono quindici, una per ogni coppia (fuoco e veleno: chi muore bruciando avvelenato esplode).
- **6 punti in una sola** accendono la sua maestria. Sono sei.

È il cuore del gioco: le sinergie sono **fra i gruppi che sblocchi**, quindi ogni scuola nuova moltiplica le partite possibili invece di aggiungerne una.

Un effetto nato da un altro effetto (origine `eco`) non ne fa partire altri. Senza questa regola due sinergie si rincorrerebbero all'infinito.

## 4. Quello che si prende in partita

| Cosa | Quante | Regola |
| --- | --- | --- |
| **Armi** della torre | 12, se ne portano 4 | 5 livelli, poi si **evolvono** se hai la benedizione giusta |
| **Benedizioni** | 18, se ne portano 6 | potenziano numeri; 12 su 18 servono a un'evoluzione |
| **Reliquie** | circa 50, senza limite | da mercante, boss, forzieri e bivi. Le migliori cambiano una regola |
| **Edifici** | 9 | si comprano in quiete, 3 livelli |

L'evoluzione è il traguardo di una partita buona: nelle simulazioni chi ne ottiene una vince quasi sempre.

## 5. Quello che resta

Anche perdendo si guadagnano **rune**. Si spendono nella sala delle rune:

- **scuole** nuove (fulmine 20, veleno 45, sacro 80), che portano tutto il loro gruppo
- **bauli**, che aggiungono reliquie al mazzo
- **fondamenta**, piccoli aiuti fissi

Vincere apre il grado di assedio successivo (cinque in tutto).

## 6. Perdere

La torre può cadere, e la partita finisce lì. **I progressi no**: rune, scuole e sinergie scoperte restano sempre. La sconfitta deve far dire *"la prossima volta provo il gelo"*, mai *"ho buttato venti minuti"*.

## 7. Il bersaglio del bilanciamento

Misurato con `npm run simula` su centinaia di partite giocate dal computer.

| Giocatore finto | Vince, grado I |
| --- | --- |
| distratto (sceglie a caso) | sotto il 10% |
| normale e attento, scuole di partenza | 20-35% |
| attento, tutto sbloccato | intorno al 60%, poi salgono i gradi |

Una partita intera dura circa 10 minuti di combattimento, più le scelte.
