// Rifa' src/ui/tracciati.json con le icone nominate in config/ e quelle
// dell'interfaccia qui sotto.
//
//   npm i --no-save @iconify-json/game-icons
//   npm run icone
//
// Le icone sono di game-icons.net (CC BY 3.0): il credito sta nella schermata
// Crediti del gioco.

import fs from 'fs'

const INTERFACCIA = ['cog', 'pause-button', 'speaker', 'speaker-off', 'health-normal', 'coins', 'upgrade', 'return-arrow', 'hammer-nails', 'rune-stone', 'chest', 'perspective-dice-six', 'backpack', 'cancel', 'padlock', 'crossed-swords', 'anvil', 'demolish', 'death-skull', 'trophy', 'fire-shrine', 'village', 'gold-mine', 'horned-skull', 'shaking-hands', 'fast-forward-button', 'play-button', 'help', 'laurel-crown', 'cauldron', 'campfire', 'shield', 'portal', 'wood-cabin', 'star-medal', 'health-potion', 'ice-bomb', 'hunting-horn', 'fire-bomb', 'swap-bag', 'book-cover', 'linked-rings']

const archivio = 'node_modules/@iconify-json/game-icons/icons.json'
if (!fs.existsSync(archivio)) {
  console.log("Manca l'archivio delle icone. Prima: npm i --no-save @iconify-json/game-icons")
  process.exit(1)
}
const { icons, aliases } = JSON.parse(fs.readFileSync(archivio))
const nomi = new Set(INTERFACCIA)
for (const f of fs.readdirSync('config')) {
  JSON.parse(fs.readFileSync('config/' + f), (chiave, valore) => {
    if (chiave === 'icona') nomi.add(valore)
    return valore
  })
}
const tracciati = {}
const mancano = []
for (const nome of nomi) {
  const icona = icons[nome] || icons[aliases?.[nome]?.parent]
  if (icona) tracciati[nome] = [...icona.body.matchAll(/ d="([^"]+)"/g)].map((m) => m[1]).join(' ')
  else mancano.push(nome)
}
if (mancano.length) {
  console.log('Queste icone non esistono, non ho scritto niente: ' + mancano.join(', '))
  process.exit(1)
}
fs.writeFileSync('src/ui/tracciati.json', JSON.stringify(tracciati).replace(/","/g, '",\n"'))
console.log(Object.keys(tracciati).length + ' icone scritte')
