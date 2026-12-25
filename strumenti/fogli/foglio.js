// Tutti i disegni del gioco su un foglio solo, per guardarli: npm run dev, poi
// /strumenti/fogli/foglio.html. Non entra nel gioco.
import { creaSprite, PRATO } from '../../src/game/sprite.js'

const S = creaSprite()
const tutti = []
const cerca = (o) => (o?.c instanceof HTMLCanvasElement ? tutti.push(o) : o && typeof o === 'object' && Object.values(o).forEach(cerca))
for (const k of ['edifici', 'paese', 'vele', 'alberi', 'alberelli', 'bestie', 'persone', 'carri', 'nidi', 'cassetta', 'piante', 'erba', 'oggetti', 'attrezzi', 'fumetto']) {
  cerca(S[k])
  tutti.push(null)
}
const c = document.querySelector('canvas')
c.width = 520
c.height = 1000
const g = c.getContext('2d')
g.fillStyle = PRATO.base
g.fillRect(0, 0, c.width, c.height)
let [x, y, alto] = [4, 4, 0]
for (const s of tutti) {
  if (!s || x + s.c.width > 516) {
    if (x > 4) y += alto + 4
    ;[x, alto] = [4, 0]
    if (!s) continue
  }
  g.drawImage(s.c, x, y)
  x += s.c.width + 4
  alto = Math.max(alto, s.c.height)
}
c.style.cssText = 'width:1040px;image-rendering:pixelated'
document.title = 'pronto'
