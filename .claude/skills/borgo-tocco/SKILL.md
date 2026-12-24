---
name: borgo-tocco
description: Regole di interfaccia touch e leggibilità su telefono per questo gioco, e il significato del tocco nelle diverse fasi. Consulta questa skill prima di scrivere o modificare componenti React dentro src/ui/, o quando progetti pannelli, menù e indicatori.
---

# Il dito, e l'interfaccia su telefono

## Cosa fa un tocco sul campo

| Quando | Cosa tocchi | Cosa succede |
| --- | --- | --- |
| quiete, con un edificio in mano | un posto libero | lo costruisci, e resti in mano |
| quiete, a mani vuote | un edificio o una casa | si apre la sua scheda |
| quiete, a mani vuote | il terreno vuoto | **niente, mai** |
| ondata | un'ampolla | la usi |
| ondata | il campo | lanci la magia lì |

Un'azione che parte senza essere stata scelta è sempre sbagliata: l'autore l'ha rifiutata esplicitamente.

## Vincoli fisici

- Area toccabile minima **44×44 px**, almeno 8 px fra due elementi.
- Niente `:hover`, niente doppio tocco, `touch-action: none` sul canvas, safe area rispettate.
- **In alto** quello che si legge, **in basso** quello che si preme.
- Un pannello non supera mai lo schermo: scorre dentro di sé, con titolo e pulsanti sempre visibili.
- Si prova sempre anche a **360×640**.

## Leggibilità

- Testo mai sotto i 13 px.
- **Mai un'informazione affidata al solo colore**: ogni scuola ha colore, icona e nome.
- Una carta dice in quest'ordine: cos'è, come si chiama, cosa fa, di che scuola è, cosa accende o a cosa serve.
- Prima di prenderla si deve vedere **se accende una sinergia**.

## Se il gioco dice di no

Lo scrive: *"Costa 45 oro"*, *"Meteora: ancora 4 s"*. Un tocco ignorato in silenzio sembra un guasto.

## Aspetto

Titoli in Grenze Gotisch, testi in Alegreya Sans. Viola notte per i pannelli, oro per quello che conta, rosso solo per il comando principale e il pericolo. I colori delle scuole sono riservati alle scuole.
