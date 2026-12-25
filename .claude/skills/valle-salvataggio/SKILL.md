---
name: valle-salvataggio
description: Formato dei dati salvati, versioning e migrazione. Consultala prima di scrivere o modificare qualunque cosa venga salvata sul dispositivo.
---

# Il salvataggio

Tre voci usate, tutte lette e scritte **solo** da `salvataggio.js`: `vallechiara_fattoria` (la valle), `vallechiara_suoni` (musica e rumori), `vallechiara_non_letto` (una valle che non si è riusciti ad aprire, messa da parte).

- `impacchetta(p)` scrive, `riapri(testo)` legge e fa andare avanti la valle per il tempo passato via, al massimo un'ora (`valle.json` → `tetto_fuori_s`).
- Si salva da soli ogni pochi secondi, quando si lascia la pagina e a ogni missione.
- **La memoria può mancare o rifiutare** (pagina di prova, navigazione privata): ogni accesso è protetto e il gioco va avanti lo stesso.

## Quando cambia il formato

1. Alza `VERSIONE` in `partita.js`. 2. In `riapri` converti quella vecchia. 3. **Mai buttare via la valle di qualcuno.** 4. Prova con una valle salvata prima della modifica: `npm run simula -- --salva CARTELLA` ne fa venticinque.

Le voci `vallechiara` e `vallechiara_mercato` sono le valli dei giochi di prima: non si aprono più, ma **non si cancellano**.

**Mai chiamare `chi` un campo da salvare**: `impacchetta` lo toglie, a qualunque livello.

**Attenzione alla mappa:** la valle salvata contiene le sue celle. Se cambi `valle.json`, chi ha già giocato tiene la mappa vecchia: va detto all'autore, o convertito.
