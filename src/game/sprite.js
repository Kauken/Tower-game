// Il foglio dei disegni: tutto si dipinge una volta all'avvio e poi si copia.
// I modelli grandi stanno in modelli.js, la roba piccola in sprite_roba.js.

import { roba, natura } from './config.js'
import { griglia, rumore } from './pixel.js'
import { OGGETTI, ATTREZZI, PIANTE, sacchetto } from './sprite_roba.js'
import * as D from './modelli.js'

const { R } = D
export const PRATO = { base: '#8fc268', ciuffo: '#79ae56', punta: '#b3dc86', bosco: '#3f6f5c' }

// La terra: un rettangolo che si unisce a quella accanto, coi solchi.
const TERRA = { dura: ['#8f7a4a', '#a8945c', '#b9a56c', '#c8b67e'], secca: ['#8a5c3a', '#a97548', '#c39060', '#dcae7c'], bagnata: ['#5f3a2c', '#7a4c34', '#94623f', '#a87448'] }
function terra(m, che) {
  const t = griglia(16, 16, 8, 16)
  const c = TERRA[che]
  const lati = [m & 1, m & 2, m & 4, m & 8]
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const d = [y, 15 - x, 15 - y, x].map((v, k) => (lati[k] ? 9 : v))
    if (d[0] + d[3] < 2 || d[0] + d[1] < 2 || d[2] + d[3] < 2 || d[2] + d[1] < 2) continue
    const k = y % 8
    const zolla = che === 'dura' ? (rumore(x >> 1, y >> 1) > 0.82 ? 3 : rumore(x, y + 5) > 0.88 ? 1 : 2) : rumore(x >> 1, y) > 0.93 ? 3 : k < 2 ? 3 : k < 5 ? 2 : k < 7 ? 1 : 0
    t.p(x, y, c[Math.min(...d) === 0 ? 0 : zolla])
  }
  return t.fine()
}
function pianta(id, s) {
  const t = griglia(16, 24, 8, 20)
  PIANTE[id](t, s)
  return t.contorno(id === 'grano' && s === 3 ? '#8a5a1c' : s === 3 ? undefined : '#2f5a3a').fine()
}
function erba(n) {
  const t = griglia(16, 16, 8, 14)
  for (const [x, k] of [[3, 0], [6, 1], [9, 0], [12, 1]]) {
    const a = n * 2 + k
    t.l(x, 12 + k, x - 1, 12 + k - a, R.verde[2]).l(x + 1, 12 + k, x + 2, 12 + k - a, R.verde[3])
    if (n > 1) t.p(x + 2, 12 + k - a, R.verde[4])
  }
  return t.fine()
}
function cosa(f) {
  const t = griglia(18, 18, 9, 9)
  const u = griglia(16, 16, 8, 8)
  f(u)
  t.incolla(u, 1, 1)
  return u.gia ? t : t.contorno()
}
// Un disegno e il suo specchio, per chi cammina nei due versi.
const due = (t) => {
  const s = griglia(t.w, t.h, t.w - t.ox, t.oy)
  t.d.forEach((c, i) => c && s.p(t.w - 1 - (i % t.w), Math.floor(i / t.w), c))
  return { 1: t.fine(), [-1]: s.fine() }
}
const COLORI = { rossa: R.rosso, blu: R.blu, verde: R.teal, gialla: R.paglia }

export function creaSprite() {
  const S = { oggetti: {}, attrezzi: {}, piante: {}, edifici: {}, paese: {}, bestie: {}, persone: {}, terra: {} }
  const serie = (n, f) => Array.from({ length: n }, (_, k) => f(k))
  for (const id in roba) S.oggetti[id] = (OGGETTI[id] ? cosa(OGGETTI[id]) : sacchetto(OGGETTI[natura.frutti[id.slice(2)]?.da || id.slice(2)])).fine()
  for (const k in ATTREZZI) S.attrezzi[k] = cosa(ATTREZZI[k]).fine()
  for (const k in PIANTE) S.piante[k] = serie(4, (s) => pianta(k, s))
  for (const k in TERRA) S.terra[k] = serie(16, (m) => terra(m, k))
  S.erba = serie(4, erba)
  S.alberi = { tondo: D.albero(0).fine(), pino: D.albero(1).fine(), melo: [D.albero(0).fine(), D.albero(2).fine()], rovo: [D.rovo(false).fine(), D.rovo(true).fine()] }
  S.alberelli = { tondo: [D.alberello(0), D.alberello(0, true)], pino: [D.alberello(1), D.alberello(1, true)] }
  for (const k in S.alberelli) S.alberelli[k] = S.alberelli[k].map((t) => t.fine())
  S.edifici = {
    casa: D.casa().fine(), pollaio: D.pollaio().fine(), stalla: D.fienile().fine(), mulino: D.mulino().fine(), pozzo: D.pozzo().fine(), tramoggia: D.tramoggia().fine(), setaccio: D.setaccio().fine(),
    cassetta: D.cassettaDietro().incolla(D.cassettaDavanti(), 0, 0).fine(), nido: D.nido(2).fine(), campo: disegnaCampo().fine(), pascolo: disegnaPascolo().fine()
  }
  S.nidi = serie(5, (n) => D.nido(n).fine())
  S.vele = serie(6, (k) => D.veleMulino(k).fine())
  S.cassetta = [D.cassettaDietro().fine(), D.cassettaDavanti().fine()]
  S.steccato = D.steccato().fine()
  S.palo = D.palo().fine()
  const g = [{}, { w: '#fff6ea', s: '#dccbbd', b: '#b8a898', l: '#ffffff' }, { w: '#7a5a50', s: '#5a3f3c', b: '#33283a', l: '#a07a68' }]
  S.bestie.gallina = g.map((c) => due(D.gallina(c)))
  S.bestie.pecora = [due(D.pecora(true)), due(D.pecora(false))]
  S.bestie.mucca = [due(D.mucca())]
  S.bestie.asino = serie(3, (k) => due(D.asino(k)))
  S.bestie.bue = [due(D.bue())]
  for (const k of ['pastore', 'contadina', 'allevatrice', 'garzone']) S.persone[k] = due(D.persona(k))
  S.carri = { carretto: due(D.carretto()), carro: due(D.carro()) }
  for (const k in COLORI) S.paese['casa_' + k] = D.casa(COLORI[k]).fine()
  for (const k of ['mercato', 'fontana', 'campanile', 'locanda']) S.paese[k] = D[k]().fine()
  S.goccia = griglia(9, 11, 4, 10).testo(2, 2, ['..b..', '.bbb.', '.cbb.', 'cbbbb', 'cbbbb', '.bbb.'], { b: '#4a9fd8', c: '#c8f2fa' }).contorno('#2d6796').fine()
  // il fumetto, col posto per un oggetto dentro
  const f = griglia(24, 27, 12, 27)
  f.r(2, 1, 20, 20, '#fffaf0').r(1, 2, 22, 18, '#fffaf0').poli([[9, 21], [15, 21], [12, 25]], '#fffaf0')
  S.fumetto = f.contorno('#33413f').fine()
  return S
}
// Le figure del campo e del pascolo per i menu'.
function disegnaCampo() {
  const t = griglia(32, 38, 16, 36)
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) t.p(x, y + 5, TERRA.secca[x === 0 || y === 0 || x === 31 || y === 31 ? 0 : y % 8 < 2 ? 3 : y % 8 < 5 ? 2 : 1])
  for (const [x, y] of [[0, -4], [16, -4], [0, 12], [16, 12]]) {
    const u = griglia(16, 24, 8, 20)
    PIANTE.grano(u, 3)
    t.incolla(u.contorno('#8a5a1c'), x, y + 2)
  }
  return t
}
function disegnaPascolo() {
  const t = griglia(68, 48, 34, 46)
  for (const [x, y] of [[2, 4], [2, 34]]) for (let k = 0; k < 4; k++) t.incolla(D.steccato(), x + k * 16, y - 4)
  return t.incolla(D.pecora(false), 10, 14).incolla(D.mucca(), 30, 12)
}

// Un disegno per l'interfaccia. Ingrandito a pixel interi, cosi' resta netto.
export function figura(s, taglia = true) {
  const { width: w, height: h } = s.c
  let [x0, y0, l, a] = [0, 0, w, h]
  if (taglia) {
    const px = s.c.getContext('2d').getImageData(0, 0, w, h).data
    let [x1, y1] = [0, 0]
    ;[x0, y0] = [w, h]
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (px[(y * w + x) * 4 + 3] > 150) {
      x0 = Math.min(x0, x)
      x1 = Math.max(x1, x)
      y0 = Math.min(y0, y)
      y1 = Math.max(y1, y)
    }
    l = x1 - x0 + 1
    a = y1 - y0 + 1
  }
  const lato = Math.max(l, a)
  const k = Math.max(3, Math.round(192 / lato))
  const c = document.createElement('canvas')
  c.width = c.height = lato * k
  const g = c.getContext('2d')
  g.imageSmoothingEnabled = false
  g.drawImage(s.c, x0, y0, l, a, Math.floor((lato - l) / 2) * k, (taglia === true ? lato - a : Math.floor((lato - a) / 2)) * k, l * k, a * k)
  return c.toDataURL()
}
