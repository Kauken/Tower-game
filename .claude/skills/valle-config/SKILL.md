---
name: valle-config
description: Schema e regole dei file di configurazione del gioco (valle, natura, roba, ricette, edifici, traguardi, aspetto). Consulta questa skill ogni volta che leggi, scrivi o modifichi un file dentro config/, o quando aggiungi un valore nuovo che dovrà essere configurabile.
---

# I file di configurazione

Il codice legge questi file, non contiene mai i valori. Chiavi in italiano, `snake_case`. Tempi in **secondi**, distanze in celle. Per i dettagli guarda una voce esistente: è lo schema più affidabile.

## Aggiungere una cosa

| Cosa | File | Non dimenticare |
| --- | --- | --- |
| un materiale | `roba.json` | il disegno 16×16 in `sprite.js` → `OGGETTI`, con la stessa chiave; deve distinguersi dagli altri a colpo d'occhio |
| una pianta | `natura.json` → `semi` | è anche un materiale; 4 stadi disegnati; un traguardo che la sblocca |
| una ricetta al banco | `ricette.json` | un traguardo che la sblocca |
| una macchina | `edifici.json` | `ricetta` {dentro, fuori, s}, `capienza`, `usa` se vuole forza, `dove` se il posto conta, `gruppo` (lavoro, aiuti, abbellire); disegno in `sprite_macchine.js` |
| un traguardo | `traguardi.json` | tutto quello che chiede dev'essere ottenibile **prima** di lui |
| una terra | `valle.json` → `mappa` e `regioni` | 16 lettere per riga; ogni lettera sta nella `legenda` |

`trovaErrori` controlla tutto questo all'avvio. Una regola nuova va aggiunta lì.

## Dove si tocca il ritmo

| Leva | Dove |
| --- | --- |
| quanto dura una parte | `traguardi.json` → `vuole` |
| quanto si aspetta | `natura.json` → `semi` → tempo di crescita, `edifici.json` → `ricetta.s` |
| quanta fatica costa un gesto | `natura.json` → `attrezzi` |

Dopo ogni numero cambiato: `npm run simula` e confronto con `GDD.md` §6.
