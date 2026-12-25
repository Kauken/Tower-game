---
name: valle-salvataggio
description: Formato dei dati salvati, versioning e migrazione. Consultala prima di scrivere o modificare qualunque cosa venga salvata sul dispositivo.
---

# Il salvataggio

Tre voci, tutte lette e scritte **solo** da `salvataggio.js`: `vallechiara` (la valle), `vallechiara_suoni` (musica e rumori), `vallechiara_non_letto` (una valle che non si è riusciti ad aprire, messa da parte).

- `impacchetta(p)` scrive, `riapri(testo)` legge e fa andare avanti la valle per il tempo passato via, al massimo 4 ore.
- Si salva da soli ogni pochi secondi, quando si lascia la pagina e a ogni traguardo.
- **La memoria può mancare o rifiutare** (pagina di prova, navigazione privata): ogni accesso è protetto e il gioco va avanti lo stesso.

## Quando cambia il formato

1. Alza `VERSIONE` in `partita.js`. 2. In `riapri` converti quella vecchia. 3. **Mai buttare via la valle di qualcuno.** 4. Prova con una valle salvata prima della modifica: `npm run simula -- --salva CARTELLA` ne fa ventitré.

La versione 1 (mappa di 34 righe) si converte in `daUno`: le otto righe nuove stanno in alto, tutto il resto scende.

**Attenzione alla mappa:** la valle salvata contiene le sue celle. Se cambi `valle.json`, chi ha già giocato tiene la mappa vecchia: va detto all'autore, o convertito.
