---
name: borgo-config
description: Schema e regole dei file di configurazione del gioco (partita, scuole, armi, edifici, benedizioni, reliquie, sinergie, nemici, ondate, guardiani, progressi, grafica). Consulta questa skill ogni volta che leggi, scrivi o modifichi un file dentro config/, o quando aggiungi un valore nuovo che dovrà essere configurabile.
---

# I file di configurazione

Il codice legge questi file, non contiene mai i valori. Chiavi in italiano, `snake_case`. Tempi in **secondi**, distanze in unità del campo (una cella è 44). Per i dettagli guarda una voce esistente: è lo schema più affidabile.

## Come si scrive un effetto

- **`mod`**: `{ "danno": 0.25 }` **somma** 0,25 alla statistica. Le chiavi valide sono quelle di `partita.json` → `statistiche_base`; `minimi` è il pavimento.
- **`speciali`**: `{ "vampiro": ... }` accende un effetto scritto nel motore. Il nome deve stare in `SPECIALI` (`config.js`), altrimenti il gioco non parte.
- Il **`testo`** dice il numero vero. Se cambi il numero, cambi il testo.

## Voci che si dimenticano

- `icona`: il nome deve esistere in `src/ui/tracciati.json`. Se è nuovo, `npm run icone`.
- `scuola` (o `scuole`): senza, l'oggetto non conta per nessuna sinergia. Va bene solo se è voluto.
- Un'arma ha **quattro** voci in `livelli` (dal 2 al 5) e un'`evoluzione` con la `benedizione` che la apre.
- Una reliquia che sta in un baule si nomina in `progressi.json` → `bauli`: finché il baule è chiuso non esce.
- `rarita`: 1 comune, 2 rara, 3 leggendaria.

## Dove si tocca il bilanciamento

| Leva | Dove | Effetto |
| --- | --- | --- |
| quanto cresce la vita dei nemici | `partita` → `difficolta.vita_crescita` | la più forte: 0,01 sposta le vittorie di parecchi punti |
| un atto intero | `ondate` → `atti` | `vita` e `danno` |
| una singola ondata | `ondate` → `gruppi` | quanti e quali |
| quante carte si vedono | `partita` → `esperienza` | soglie dei livelli |

## Prima di chiudere

Il gioco deve partire (i controlli girano all'avvio) e, se hai toccato numeri, si rifà `npm run simula`.
