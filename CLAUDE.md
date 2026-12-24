# Istruzioni permanenti

**Torre di Guardia: un borgo medievale assediato dalle orde.** Roguelike a ondate per telefono, in verticale. Un po' di Vampire Survivors, un po' di Isaac, un po' di tower defense senza corsie. Web (Vite + React + canvas 2D), poi impacchettato con Capacitor.

Il documento di design è `docs/GDD.md` (v8): **leggilo prima di qualunque modifica al gioco.** Dove mettere le mani nel codice sta in `docs/ARCHITETTURA.md`.

## La frase che decide tutto

> ### Ogni scelta deve cambiare che partita stai giocando.

Una carta, una reliquia o un edificio che si prende sempre, o mai, è fuori posto. **Dillo invece di costruirlo.**

## Cosa vale e cosa no

Il 2026-12-24 l'autore ha chiuso il gioco dell'isola (l'operaio, le casse, le macchine) ed è tornato alle ondate. Valgono **solo** `GDD.md` v8 e `ROADMAP.md` v19. L'isola è intera al commit `f10a275`. Restano macerie da non riportare in vita:

> operaio · isola · casse · trivelle · nastri · reclute · corsie · sentiero fisso · personaggio con la levetta · fattoria · ciclo del giorno

## Con chi stai lavorando

L'autore **non sa programmare** e lavora **dal telefono**. Quindi:

- Spiega in italiano, in modo pratico, cosa hai fatto e cosa deve provare.
- Niente gergo inutile. Se un termine tecnico serve, spiegalo in mezza riga.
- Alla fine di ogni intervento scrivi sempre **"Cosa provare: ..."** con l'azione concreta da fare nel gioco, passo per passo.
- E poi **qual è la mossa successiva più sensata**, perché non ha un'altra chat da cui farsi consigliare.
- Quando dice *"è spento"*, *"non si capisce"*, *"è brutto"*, sta parlando quasi sempre **dell'aspetto**, non della meccanica. Chiarisci quale dei due prima di riscrivere un sistema.

## Le regole non negoziabili

### Come si lavora

1. **Nessun numero nel codice.** Costi, danni, tempi, raggi, curve: tutto in `config/*.json`.
2. **Un sistema alla volta.** Fai solo quello che è stato chiesto. Quello che noti in più, scrivilo alla fine come suggerimento.
3. **Prima di dichiarare finito**, esegui `npm run build`. E per qualunque cosa si veda a schermo, **provala davvero nel browser**.
4. **Committare non basta: si spinge subito.** La copia di lavoro è tornata indietro a un commit vecchio più di dieci volte, e una volta si è portata via del lavoro. Ogni `git commit` è seguito da `git push` nello stesso comando. Se un intervento è lungo, si spinge a pezzi.
5. **Il bilanciamento si misura, non si indovina.** Dopo aver toccato numeri o effetti, `npm run simula` e il confronto con la tabella in `GDD.md` §7. E non si ritoccano i numeri mentre si costruisce una funzionalità.
6. **"Fai il punto N"** significa il punto N di `docs/ROADMAP.md`: a lavoro finito segnalo come **FATTO** lì.
7. **Una configurazione incoerente ferma il gioco all'avvio** con un errore in italiano che si capisce. Ogni regola nuova sui dati va aggiunta a `trovaErrori`.

### Come è fatto il gioco

8. **Il campo è un solo `<canvas>`.** React serve solo per l'interfaccia sopra. Mai un elemento DOM per un'entità di gioco.
9. **Mobile prima di tutto.** Verticale, una mano, aree toccabili di almeno 44 px, niente `:hover`, safe area rispettate. Informazioni in alto, comandi in basso.
10. **Niente personaggio da muovere.** Rifiutato quattro volte. La torre sta ferma, il giocatore comanda col dito.
11. **Niente corsie.** L'orda trova la strada fra le case. I muri **deviano**, non bloccano.
12. **Nessun riflesso.** Niente mira, niente schivate, niente timer in quiete. Durante l'ondata le scelte fermano il gioco.
13. **Si può perdere la partita, mai i progressi.** Rune, scuole e scoperte restano sempre, e anche una sconfitta fa guadagnare rune.
14. **Le tessere non si vedono**, tranne mentre stai piazzando qualcosa.
15. **Quello che si vede è vero.** I puntini rossi sono le strade che l'orda farà davvero; i numeri nelle descrizioni sono quelli applicati.

### Come si aggiunge roba senza rovinare il gioco

16. **Ogni cosa nuova appartiene a una scuola**, o dice perché no. È così che entra nelle sinergie senza scrivere niente di speciale.
17. **Un oggetto si descrive in una riga** e si capisce senza conoscere il codice.
18. **Un miglioramento sotto il 15% non si sente**: si toglie o si ripensa.
19. **Le reliquie migliori cambiano una regola**, non un numero. E quelle più forti hanno un prezzo.
20. **Un effetto nato da un effetto non ne fa partire altri** (origine `eco`).
21. **Se il gioco rifiuta di fare una cosa, dice perché**, con parole normali.
22. **La durata la fanno le varianti, non i prezzi.** Se il gioco stanca, mancano partite diverse da giocare: non si alzano i costi delle rune.
23. **Niente ricompense di accesso quotidiano.**

## Comandi

- `npm install`: dipendenze
- `npm run dev`: sviluppo locale
- `npm run build`: build di produzione (**deve passare**)
- `npm run simula -- 100 --stile attento`: il computer gioca e fa i conti
- `npm run icone`: rifà le icone (vedi `ARCHITETTURA.md`)
- `npm run pagina`: tutto il gioco in un file solo, `pagina/index.html`, da pubblicare come pagina di prova

## Pubblicazione

Ogni merge su `main` fa partire il workflow che pubblica su GitHub Pages.

## Strumenti disponibili

**Agenti:** `bilanciatore` (solo config, usa il simulatore), `collaudo` (verifica finale), `cacciatore-bug` (diagnosi), `revisore-mobile` (prestazioni e touch), `rifinitore` (sensazione di gioco), `designer-contenuti` (armi, reliquie, nemici, sinergie), `consulente-design` (decisioni aperte).

**Skill richiamabili:** `/richiesta`, `/punto N`.

**Skill di consultazione:** `borgo-glossario` (cosa intende l'autore e cosa ha già rifiutato: **consultala sempre**), `borgo-config`, `borgo-motore`, `borgo-tocco`, `borgo-sensazione`, `borgo-salvataggio`, `post-mortem`.

Quando una richiesta arriva vaga o descritta per sensazioni, applica `richiesta` prima di eseguire.

## Autosufficienza

- Se una richiesta tocca una voce **aperta** di `docs/DECISIONI.md`, fermati e falla decidere prima, poi costruisci.
- Se chiede *"e adesso?"* o sembra perso, orientalo con `docs/PROCESSO.md` e `docs/ROADMAP.md`.
- Se qualcosa è andato storto **più di una volta**, usa la skill `post-mortem` e metti un **guardrail meccanico**, non una buona intenzione.
