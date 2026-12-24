---
name: borgo-salvataggio
description: Formato dei dati salvati, versioning e migrazione. Consultala prima di scrivere o modificare qualunque cosa venga salvata sul dispositivo — progressi, rune, scuole sbloccate, partita in corso, impostazioni.
---

# Salvataggio

Due cose separate, in `src/game/salvataggio.js`, l'unico file che tocca la memoria del telefono:

| Chiave | Cosa | Se si rompe |
| --- | --- | --- |
| `borgo_progressi` | rune, scuole, bauli, fondamenta, record, impostazioni | **mai buttarla**: l'originale finisce in `borgo_non_letto` |
| `borgo_partita` | l'assedio in corso | si può perdere: è una partita, non la storia del giocatore |

- **La partita si salva in quiete**, non a ondata in corso. Chi chiude a metà ondata riprende dalla quiete prima.
- **Si salvano `id` e livelli, mai statistiche.** I numeri si ricalcolano da `config`, così un ritocco arriva anche alle partite aperte.
- **Un campo nuovo dei progressi** va in `progressiNuovi()` col suo valore di partenza: i salvataggi vecchi lo prendono da lì, senza cambiare versione.
- **La versione** (`progressi.json` → `versione`) si alza solo se un campo cambia significato, e allora si scrive la conversione.
- Se una reliquia salvata non esiste più, si salta quella e si va avanti.
- Mai scrivere dentro il ciclo di gioco.
- Con Capacitor si passa a `Preferences`: su iPhone la memoria del browser può essere ripulita dal sistema.
