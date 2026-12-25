---
name: valle-tocco
description: Regole di interfaccia touch e leggibilità su telefono per questo gioco, e il significato del tocco. Consulta questa skill prima di scrivere o modificare componenti React dentro src/ui/, o quando progetti pannelli, menù e indicatori.
---

# Il dito e l'interfaccia

## Cosa vuol dire toccare

- **Il gesto si decide quando il dito si appoggia** e non cambia finché non si alza. Chi comincia a raccogliere non finisce per abbattere un albero.
- **Lavorare vince sullo spostare**: se sotto il dito c'è qualcosa da fare si lavora, altrimenti si sposta la vista.
- **Due dita** muovono e allontanano sempre, anche sopra ai campi.
- **Tenere premuto** (`tieni_premuto_s`) apre la scheda di una costruzione. Un tocco la serve o la spinge.
- **Vicino al bordo** la vista scorre da sola mentre si lavora.
- **Quello che hai in mano** (semi, becchime, concime) aggiunge un gesto, non ne toglie: tutto il resto continua a funzionare.
- **I modi** (costruisci, sposta) cambiano la barra in basso: dicono cosa fare e hanno sempre Fatto o Lascia.
- Toccando fuori, i pannelli si chiudono.
- Un edificio nuovo compare già in un posto buono: si trascina, e si posa solo con **Metti**.

## Misure

Almeno 44 px, almeno 8 px fra due comandi, testo mai sotto 13 px. Si prova a **390×844** e a **360×640**. Safe area sopra e sotto. Ogni griglia usa `minmax(0, 1fr)`.

## Dove sta cosa

In alto: un traguardo, due o tre scorte che servono adesso, le monete. In basso, sotto il pollice: **al massimo cinque tasti**, che compaiono uno alla volta. Tutto il resto sta nei pannelli. Quello che si sblocca ha un puntino corallo finché non lo si usa.

## Il gioco parla

- Il consiglio in basso dice **una** cosa da fare, e la mano disegnata mostra dove. Sparisce quando non serve più.
- Un rifiuto dice perché: *"Servono 20 monete, ne hai 12"*, *"Lascia un passo libero: qui si cammina"*.
- Parole di tutti i giorni, niente sigle.
