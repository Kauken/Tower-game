# Come si lavora in questo progetto

Promemoria per l'autore. **Claude: se l'autore sembra perso o chiede "e adesso?", parti da qui.**

## Il ciclo, sempre uguale

1. Scrivi cosa vuoi.
2. Claude lavora, prova nel browser e ti dà una versione da provare.
3. **Giochi sul telefono.**
4. Torni qui e dici com'è andata. Anche solo *"ok"* o *"non mi piace X"*.

**Il passo 3 non si salta.** Le versioni precedenti sono morte quasi tutte per aver costruito tanto prima di provare.

## Le tre forme di richiesta

| Come si scrive | Cosa fa |
| --- | --- |
| **`/punto N`** | esegue il punto N di `docs/ROADMAP.md` |
| **`/richiesta`** + quello che vuoi, come ti viene | per le modifiche fuori roadmap |
| **"decidiamo la C1"** | apre una decisione aperta di `docs/DECISIONI.md` |

E se non sai cosa chiedere: **"a che punto siamo?"**

## Regole che proteggono il progetto

- **Una cosa per messaggio.**
- **I numeri si cambiano a parte**, con l'agente bilanciatore e il simulatore.
- **I blocchi 🛑 della roadmap non sono una formalità**: ci si ferma e si gioca.

## I documenti

| File | Quando lo si apre |
| --- | --- |
| `GDD.md` | *cos'è* il gioco: comanda su tutto |
| `ROADMAP.md` | *cosa si fa dopo* |
| `ARCHITETTURA.md` | *dove* si mettono le mani nel codice |
| `DECISIONI.md` | *perché*, e cosa è ancora aperto |

## I giochi di prima

Non sono persi: sono nella storia del progetto. la Vallechiara col Grande Albero al commit `cea4709`, Torre di Guardia al commit `cebd670`, l'isola al commit `f10a275`.

## Tappe future (serve un computer)

App Android e iPhone con Capacitor, account degli store, icone, informativa sulla privacy. Quando la versione web è divertente e stabile, chiedi: **"prepariamo il piano per l'impacchettamento"**.
