---
name: valle-config
description: Schema e regole dei file di configurazione del gioco (valle, natura, roba, edifici, mezzi, missioni, aspetto). Consulta questa skill ogni volta che leggi, scrivi o modifichi un file dentro config/, o quando aggiungi un valore nuovo che dovrà essere configurabile.
---

# I file di configurazione

Il codice legge questi file, non contiene mai i valori. Chiavi in italiano, `snake_case`. Tempi in **secondi**, distanze in celle. Per i dettagli guarda una voce esistente: è lo schema più affidabile.

## Aggiungere una cosa

| Cosa | File | Non dimenticare |
| --- | --- | --- |
| una merce | `roba.json` | `nome`, `prezzo`, `testo`; il disegno 16×16 in `sprite_roba.js` con la stessa chiave, che si distingua a colpo d'occhio |
| una pianta | `natura.json` → `semi` | è anche una merce; gli stadi disegnati; va in `semi` del trattore; una missione che la sblocca |
| una macchina | `edifici.json` | `dentro`, `fuori`, `ogni_s`, `lato` 3, `prezzo`, `testo` di una riga; disegno in `sprite.js` con un colore di tetto suo; una missione che la sblocca |
| un mezzo | `mezzi.json` | `via` (strada, binari, pista), `porta`, `viaggio_s`, `massimo`; una missione che lo fa comprare apre la fase |
| una missione | `missioni.json` | una cosa sola fra `vuole`, `compra`, `lotto`; il testo sta in 27 lettere, e il numero scritto è quello vero |
| un terreno | `valle.json` → `mappa` e `lotti` | 22 lettere per riga, tutte nella `legenda` |

`trovaErrori` controlla tutto questo all'avvio. Una regola nuova va aggiunta lì.

## Dove si tocca il ritmo

| Leva | Dove |
| --- | --- |
| quanto dura una fase | `missioni.json` → `vuole`, `mezzi.json` → `prezzo` |
| quanto rende una macchina | `edifici.json` → `ogni_s`, `natura.json` → `livelli` |
| quanto si aspetta a mano | `natura.json` → `semi` → `cresce_s`, `mani` |
| quanto si accumula | `natura.json` → `scorte` |

Dopo ogni numero cambiato: `npm run simula` e confronto con `GDD.md` §6.
