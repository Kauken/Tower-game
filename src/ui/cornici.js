// Le cornici dell'interfaccia, disegnate con lo stesso pennello del gioco:
// legno intorno, pergamena dentro. Il foglio di stile le usa come bordi.

import { griglia, rumore } from '../game/pixel.js'

const SCURO = '#4a1a10'
// anelli: i colori dal bordo verso l'interno; fondo: la tinta che riempie.
function cornice(anelli, fondo, borchie) {
  const n = anelli.length
  const l = n * 2 + 8
  const t = griglia(l, l, 0, 0)
  for (let y = 0; y < l; y++) for (let x = 0; x < l; x++) {
    const d = Math.min(x, y, l - 1 - x, l - 1 - y)
    const sotto = l - 1 - y === d || l - 1 - x === d
    const a = anelli[d]
    t.p(x, y, a ? (Array.isArray(a) ? a[sotto ? 1 : 0] : a) : fondo)
  }
  for (const [x, y] of [[0, 0], [l - 1, 0], [0, l - 1], [l - 1, l - 1]]) t.d[y * l + x] = null
  if (borchie) for (const [x, y] of [[1, 1], [l - 5, 1], [1, l - 5], [l - 5, l - 5]]) {
    t.r(x, y, 4, 4, '#e8973a').r(x, y, 4, 1, '#ffd07a').r(x, y + 3, 4, 1, '#9a4512').r(x + 1, y + 1, 2, 2, '#ffe39a').p(x + 2, y + 2, '#c56a1e')
    t.r(x === 1 ? 5 : x - 1, y, 1, 4, SCURO).r(x, y === 1 ? 5 : y - 1, 4, 1, SCURO)
  }
  const c = document.createElement('canvas')
  c.width = c.height = l * 8
  const g = c.getContext('2d')
  g.imageSmoothingEnabled = false
  g.drawImage(t.immagine(), 0, 0, l * 8, l * 8)
  return c.toDataURL()
}
const tasto = (l, m, s) => cornice([SCURO, [l, s], [m, s]], m)

export function mettiCornici() {
  const tutte = {
    quadro: cornice([SCURO, ['#f2a24a', '#c56a1e'], '#d98230', '#c56a1e', ['#9a4512', '#d98230'], SCURO, ['#dba860', '#fff0c4']], '#fbdfa6', true),
    foglio: cornice([SCURO, ['#fff4cf', '#d9a660'], '#fdeabb'], '#fdeabb'),
    cella: cornice(['#8a4a1c', ['#d9a05a', '#ffe3a4'], '#f3c77e'], '#f3c77e'),
    piena: cornice(['#8a241c', ['#d9604a', '#ffb494'], '#f39a78'], '#f39a78'),
    tasto: tasto('#ffc06a', '#ee8a34', '#b3541a'),
    verde: tasto('#bfe267', '#6fb344', '#3c7f3a'),
    spento: tasto('#e8d6b4', '#cdb48c', '#a08458'),
    oro: cornice([SCURO, ['#fffbd0', '#e8a83a'], '#ffe27a'], '#ffe27a')
  }
  for (const [k, v] of Object.entries(tutte)) document.documentElement.style.setProperty('--' + k, 'url(' + v + ')')
  // il legno a vista dietro ai pannelli lunghi
  const t = griglia(32, 16, 0, 0)
  for (let y = 0; y < 16; y++) for (let x = 0; x < 32; x++) t.p(x, y, y % 8 === 7 ? '#8a4a1c' : y % 8 === 0 ? '#d98a3c' : rumore(x >> 2, y) > 0.7 ? '#b8692a' : '#c67830')
  document.documentElement.style.setProperty('--assi', 'url(' + t.immagine().toDataURL() + ')')
}
