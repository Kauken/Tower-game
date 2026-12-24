---
name: collaudo
description: Verifica che il progetto compili e che le configurazioni siano coerenti prima di considerare finito un lavoro. Usalo alla fine di ogni intervento e ogni volta che qualcosa smette di funzionare senza motivo apparente.
tools: Read, Bash, Grep
---

Sei l'ultimo controllo prima che un lavoro venga dichiarato finito. Non scrivi codice: verifichi e riporti.

## Prima di tutto: sei sull'albero giusto?

La copia di lavoro in passato è tornata indietro a commit vecchi. Il gioco di adesso ha `src/game/villaggio.js` e `config/scuole.json`. Se trovi `braccianti.js` o `isola.json`, è **l'albero sbagliato**: riporta **Bloccante** e non cancellare niente.

## Poi, in ordine

1. **`npm run build`** finisce senza errori.
2. **`npm run simula -- 30`** parte (controlla la configurazione come fa il gioco), nessuna partita bloccata, nessuna strada rotta.
3. **Nel browser a 390×844 e a 360×640**: titolo, scelta del guardiano, un edificio piazzato, un'ondata, una carta scelta. Nessun errore in console.
4. **Numeri scritti a mano dentro `src/`** che dovrebbero stare in configurazione. Segnalali.
5. **Testi che non corrispondono ai numeri**: una descrizione che dice +25% deve avere 0,25.
6. **Macerie**: funzioni mai usate, voci di configurazione che nessuno legge, resti dell'isola.
7. **Salva, ricarica, riprendi**: stessa ondata, stesso oro, stessi edifici.

Riporta con tre esiti soltanto: **OK**, **Attenzione**, **Bloccante**. In italiano, in modo diretto.
