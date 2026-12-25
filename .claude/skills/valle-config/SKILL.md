---
name: valle-config
description: Schema e regole dei file di configurazione del gioco (valle, natura, roba, animali, edifici, persone, mezzi, bottega, paese, missioni, aspetto). Consulta questa skill ogni volta che leggi, scrivi o modifichi un file dentro config/, o quando aggiungi un valore nuovo che dovrà essere configurabile.
---

# I file di configurazione

Il codice legge questi file, non contiene mai i valori. Chiavi in italiano, `snake_case`. Tempi in **secondi**, distanze in celle. Per i dettagli guarda una voce esistente: è lo schema più affidabile.

## Aggiungere una cosa

| Cosa | File | Non dimenticare |
| --- | --- | --- |
| una merce | `roba.json` | `nome`, `prezzo` (0 = non si vende), `testo`; il disegno 16×16 in `sprite_roba.js` con la stessa chiave; qualcuno che la chiede in `paese.json` → `clienti` |
| una coltura | `natura.json` → `semi` | è anche una merce; i semi `s_nome` in `roba.json` e in `bottega.json`; quattro stadi in `PIANTE`; un traguardo che la sblocca |
| una bestia | `animali.json` | un edificio con lei in `bestie`; il disegno in `modelli.js` |
| un edificio | `edifici.json` | `w`, `h`, `prezzo`, `testo`, e **`toglie`**: il gesto che sparisce. Disegno in `modelli.js`, con una sagoma tutta sua |
| un mestiere | `persone.json` | cosa cerca, in `LAVORI` di `persone.js` |
| un mezzo | `mezzi.json` | porta sempre più di quello prima |
| un traguardo | `missioni.json` | una cosa sola in `vuole`; il numero scritto nel testo è quello vero; il suo consiglio in `guida.js` |
| un terreno | `valle.json` → `mappa` e `lotti` | 24 lettere per riga, tutte nella `legenda` |

`trovaErrori` controlla tutto questo all'avvio. Una regola nuova va aggiunta lì.

## Dove si tocca il ritmo

| Leva | Dove |
| --- | --- |
| quanto dura un capitolo | `missioni.json` → `vuole`, i prezzi in `edifici.json` e `mezzi.json` |
| quanto dura un livello del paese | `paese.json` → `stelle`, `ordini`, `opere` |
| quanto rende una macchina | `edifici.json` → `ogni_s`, `natura.json` → `livelli` |
| quanto si aspetta a mano | `natura.json` → `semi` → `cresce_s`, `mani` |
| quanto si accumula | `natura.json` → `scorte` |

Dopo ogni numero cambiato: `npm run simula` e confronto con `GDD.md` §9.
