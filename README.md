# Torre di Guardia

Roguelike a ondate per telefono, in un borgo medievale fantasy. L'orda si infila fra le case per arrivare alla torre: si comprano muri ed edifici, si scelgono armi e reliquie, si cercano le sinergie fra sei scuole.

Vite, React e canvas 2D, senza librerie di gioco.

```bash
npm install
npm run dev      # sviluppo
npm run build    # deve passare senza errori
npm run simula   # il computer gioca centinaia di partite e dice come sono andate
```

Serve Node 20 o superiore. Ogni modifica sul ramo `main` viene pubblicata su https://kauken.github.io/Tower-game/.

| Cartella | Contenuto |
| --- | --- |
| `config/` | tutti i numeri e i contenuti del gioco |
| `src/game/` | motore e disegno |
| `src/ui/` | interfaccia React |
| `strumenti/` | simulatore e generatore di icone |
| `docs/` | design, roadmap, architettura, decisioni |

Icone di [game-icons.net](https://game-icons.net), CC BY 3.0. Caratteri Grenze Gotisch e Alegreya Sans, SIL Open Font License.
