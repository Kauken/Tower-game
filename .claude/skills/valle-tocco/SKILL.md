---
name: valle-tocco
description: Regole di interfaccia touch e leggibilità su telefono per questo gioco, e il significato del tocco. Consulta questa skill prima di scrivere o modificare componenti React dentro src/ui/, o quando progetti pannelli, menù e indicatori.
---

# Il dito e l'interfaccia

## Cosa vuol dire toccare

- **Il gesto si decide quando il dito si appoggia** e non cambia finché non si alza. Chi comincia a falciare non finisce per abbattere un albero.
- **Lavorare vince sullo spostare**: se sotto il dito c'è qualcosa da fare si lavora, altrimenti si sposta la vista.
- **Due dita** muovono e allontanano sempre, anche sopra ai campi.
- **Tenere premuto** (`tieni_premuto_s`) apre la scheda di una costruzione. Un tocco la serve; se non c'è niente da servire, apre la scheda.
- **Vicino al bordo** la vista scorre da sola mentre si lavora.
- **I modi** (nastro, giro, rotta, sposta, smonta) cambiano la barra in basso: dicono cosa toccare e hanno sempre Fatto o Annulla.
- Toccando fuori, i pannelli si chiudono.
- Un edificio in mano si posa con un tocco; il posto buono più vicino viene preso da solo.

## Misure

Almeno 44 px, almeno 8 px fra due comandi, testo mai sotto 13 px. Si prova a **390×844** e a **360×640**. Safe area sopra e sotto. Ogni griglia usa `minmax(0, 1fr)`.

## Dove sta cosa

In alto: traguardo e paniere. In basso, sotto il pollice: attrezzi, un posto solo per i semi, Costruisci. In alto solo le cose che servono ai traguardi aperti: il resto è nel Magazzino. Quello che si sblocca ha un puntino corallo finché non lo si usa.

## Il gioco parla

- Il consiglio in basso dice **una** cosa da fare, e la mano disegnata mostra dove. Sparisce quando non serve più.
- Un rifiuto dice perché: *"Ti manca: 2 corda"*, *"Qui dormono ancora le nuvole"*.
- Parole di tutti i giorni, niente sigle.
