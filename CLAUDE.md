# Istruzioni permanenti

**Vallechiara: da una gallina selvatica agli aerei. Una fattoria da mandare avanti col dito, che poco per volta diventa una fabbrica che lavora da sola.** Gioco rilassante per telefono, in verticale. Un po' di Stardew Valley e Graveyard Keeper, un po' di Minecraft con le mod tecniche, Lightyear Frontier e Satisfactory. Web (Vite + React + canvas 2D), poi impacchettato con Capacitor.

Il documento di design è `docs/GDD.md` (v12): **leggilo prima di qualunque modifica al gioco.** Dove mettere le mani nel codice sta in `docs/ARCHITETTURA.md`.

## La frase che decide tutto

> ### Ogni fase toglie un gesto che hai fatto cento volte, e te ne dà uno nuovo.

Prima si fa a mano, e dev'essere bello farlo a mano. Poi arriva la macchina, e si sente il sollievo. Una macchina che arriva prima della fatica, o un gesto che non viene mai tolto, è fuori posto. **Dillo invece di costruirlo.**

## Cosa vale e cosa no

Il 2026-12-25 l'autore ha approvato la fattoria vera, *"però dev essere quasi un gioco infinito"*. Valgono **solo** `GDD.md` v12 e `ROADMAP.md` v24. La Vallechiara dei nastri e degli aerei è intera al commit `5cd0463` (serve per i capitoli 6-8), quella del Grande Albero al `cea4709`, Torre di Guardia al `cebd670`, il gioco dell'isola al `f10a275`. Da non riportare in vita:

> orde · torri · sconfitta · corsie · reclute · personaggio con la levetta · vendere con un tocco · campi gratis e semi infiniti · Grande Albero, ere e cristalli · prato affollato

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
5. **Il bilanciamento si misura, non si indovina.** Dopo aver toccato numeri o effetti, `npm run simula` e il confronto con la tabella in `GDD.md` §9. E non si ritoccano i numeri mentre si costruisce una funzionalità.
6. **"Fai il punto N"** significa il punto N di `docs/ROADMAP.md`: a lavoro finito segnalo come **FATTO** lì.
7. **Una configurazione incoerente ferma il gioco all'avvio** con un errore in italiano che si capisce. Ogni regola nuova sui dati va aggiunta a `trovaErrori`.

### Come è fatto il gioco

8. **La valle è un solo `<canvas>`.** React serve solo per l'interfaccia sopra. Mai un elemento DOM per una cosa di gioco.
9. **Mobile prima di tutto.** Verticale, una mano, aree toccabili di almeno 44 px, niente `:hover`, safe area rispettate. Informazioni in alto, comandi in basso.
10. **Niente personaggio da guidare.** Rifiutato cinque volte. Si guarda dall'alto e si fa col dito. La gente che lavora c'è, ma nessuno la comanda: ha un mestiere e fa da sé.
11. **Le mani sempre occupate.** *"Guardavo e basta"* è il motivo per cui il gioco precedente è morto. In ogni momento c'è una cosa piacevole da fare strisciando.
12. **Non si perde niente, mai.** Le piante non muoiono, le macchine non esplodono, smontare ridà tutto. Nessun conto alla rovescia, nessun riflesso.
13. **Quello che lavora si vede lavorare.** Una macchina ferma dice con un fumetto cosa le manca.
14. **Ogni gesto risponde subito**: attrezzo sotto il dito, rumore, qualcosa che salta o vola.
15. **Pixel art pulita, sempre**: prato chiaro e vuoto, aria attorno a ogni macchina, un pixel grande uguale dappertutto (`GDD.md` §7). E **quello che si legge è vero.** I numeri nelle descrizioni sono quelli applicati.

### Come si aggiunge roba senza rovinare il gioco

16. **Una macchina toglie un gesto preciso.** Se non sai dire quale, non serve.
17. **L'automazione arriva a gradini piccoli**, gli stessi per ogni mestiere: a mano, una persona, l'edificio, la macchina, compatto (`GDD.md` §3). Prima si compra, poi si produce.
18. **Una missione si vede nella valle**, non solo in un elenco: la merce parte, il mezzo nuovo arriva sulla strada, il paese cresce di una casa.
19. **Ogni merce serve ad almeno due cose**: si vende, e quasi sempre entra in un'altra macchina.
20. **Gli alberi non ricrescono da soli**: si ripiantano, a mano o col boscaiolo.
21. **Se il gioco rifiuta di fare una cosa, dice perché**, con parole normali.
22. **La durata la fanno le cose nuove, non i prezzi.** Se il gioco stanca non si alzano i costi.
23. **Niente ricompense di accesso quotidiano.**

## Comandi

- `npm install`: dipendenze
- `npm run dev`: sviluppo locale
- `npm run build`: build di produzione (**deve passare**)
- `npm run simula`: il computer gioca a tre ritmi e dice quando arriva ogni missione (circa 10 secondi)
- `npm run simula -- --salva CARTELLA`: lascia una valle salvata dopo ogni missione, per guardare le fasi avanzate senza rigiocare
- `node strumenti/prova/segui.cjs - 60`: un giocatore finto nel browser che segue solo i consigli a schermo (prima `npx vite --port 5199 --strictPort`). Se si incastra lui, si incastra chiunque
- `npm run pagina`: tutto il gioco in un file solo, `pagina/index.html`, da pubblicare come pagina di prova

## Pubblicazione

Ogni merge su `main` fa partire il workflow che pubblica su GitHub Pages.

## Strumenti disponibili

**Agenti:** `bilanciatore` (solo config, usa il simulatore), `collaudo` (verifica finale), `cacciatore-bug` (diagnosi), `revisore-mobile` (prestazioni e touch), `rifinitore` (sensazione di gioco), `designer-contenuti` (merci, macchine, missioni), `consulente-design` (decisioni aperte).

**Skill richiamabili:** `/richiesta`, `/punto N`.

**Skill di consultazione:** `valle-glossario` (cosa intende l'autore e cosa ha già rifiutato: **consultala sempre**), `valle-config`, `valle-motore`, `valle-tocco`, `valle-sensazione`, `valle-salvataggio`, `post-mortem`.

Quando una richiesta arriva vaga o descritta per sensazioni, applica `richiesta` prima di eseguire.

## Autosufficienza

- Se una richiesta tocca una voce **aperta** di `docs/DECISIONI.md`, fermati e falla decidere prima, poi costruisci.
- Se chiede *"e adesso?"* o sembra perso, orientalo con `docs/PROCESSO.md` e `docs/ROADMAP.md`.
- Se qualcosa è andato storto **più di una volta**, usa la skill `post-mortem` e metti un **guardrail meccanico**, non una buona intenzione.
