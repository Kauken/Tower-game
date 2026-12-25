// I disegni grandi: alberi, edifici, nastri e mezzi. Pochi colori piatti, un
// contorno solo, e ogni edificio ha un'insegna con quello che produce.

import { griglia } from './pixel.js'
import { OGGETTI, ATTREZZI, PIANTE } from './sprite_roba.js'

const NERO = '#33413f'
export const PRATO = { base: '#93c46c', ciuffo: '#86b861' }

// ---------------------------------------------------------------- natura
function albero(specie) {
  const t = griglia(22, 28, 11, 26)
  t.r(9, 19, 4, 7, '#8a5f3c').r(9, 19, 1, 7, '#a5764d')
  const [a, b, c] = specie === 'pino' ? ['#3f8060', '#4d9470', '#66ab82'] : ['#4c8f4e', '#5da35a', '#79b969']
  if (specie === 'pino') for (let y = 0; y < 20; y++) {
    const l = 1 + y * 0.42
    for (let x = -Math.floor(l); x <= l; x++) t.p(11 + x, 2 + y, x < -l * 0.3 ? c : x < l * 0.5 ? b : a)
  } else t.palla(11, 11, 9.5, 9.5, [a, b, b, c])
  return t.contorno('#2f5a48').ombra(8, 2.4, 11, 25).fine()
}
function alberello(specie, grande) {
  const t = griglia(16, 20, 8, 18)
  t.r(7, 12, 2, 6, '#8a5f3c')
  const c = specie === 'pino' ? ['#3f8060', '#4d9470', '#66ab82'] : ['#4c8f4e', '#5da35a', '#79b969']
  t.palla(8, grande ? 9 : 12, grande ? 5.4 : 3, grande ? 5.4 : 3, c)
  return t.contorno('#2f5a48').fine()
}
function vena() {
  const t = griglia(18, 18, 9, 16)
  t.palla(9, 9, 8, 7, ['#66717f', '#8b96a3', '#8b96a3', '#b4bdc6'])
  for (const [x, y] of [[5, 5], [10, 7], [6, 11], [12, 11]]) t.r(x, y, 3, 3, '#e07a34').r(x, y, 2, 1, '#ffc07a')
  return t.contorno('#3d4753').fine()
}
// La terra: un rettangolo piano che si unisce a quella accanto, con due solchi.
function terra(m, bagnata) {
  const [b, s, l] = bagnata ? ['#94643f', '#7c5233', '#855a38'] : ['#c4925f', '#a5764d', '#b38352']
  const t = griglia(16, 16, 8, 16)
  const lati = [m & 1, m & 2, m & 4, m & 8]
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const d = [y, 15 - x, 15 - y, x].map((v, k) => (lati[k] ? 9 : v))
    if ((d[0] + d[3] < 2) || (d[0] + d[1] < 2) || (d[2] + d[3] < 2) || (d[2] + d[1] < 2)) continue
    t.p(x, y, Math.min(...d) === 0 ? s : y % 8 === 6 ? l : b)
  }
  return t.fine()
}
function pianta(id, s) {
  const t = griglia(16, 24, 8, 20)
  PIANTE[id](t, s)
  return t.contorno(id === 'grano' && s === 3 ? '#8a5a1c' : s === 3 ? undefined : '#2f5a3a').fine()
}

// --------------------------------------------------------------- edifici
// 48x58, i piedi a (24, 54): tre celle di fronte. Tetto = famiglia.
const TETTI = {
  rosso: ['#a8483c', '#cf6552', '#e58a72'], blu: ['#3f6d96', '#5b8fb9', '#86b3d3'], giallo: ['#c28a2c', '#e3b04a', '#f3cd78'], verde: ['#3f8064', '#5aa283', '#86c2a4'],
  viola: ['#6c5a8c', '#8d79ae', '#b3a2cc'], rosa: ['#b3607c', '#d9859d', '#efb0c0'], marrone: ['#7c5539', '#a2734e', '#c3966c'], celeste: ['#4c93a0', '#6fb7c1', '#9ed5db'], scuro: ['#454e5c', '#616c7c', '#8792a1'], arancio: ['#b5642f', '#dc8a4a', '#f0b07c']
}
const MURI = { crema: ['#d9c39a', '#f3e3bf'], mattone: ['#c08a72', '#dcab90'], grigio: ['#aab4bf', '#cdd5db'], legno: ['#bf9468', '#dbb688'] }
function capannone(tetto, muro, icona, extra) {
  const t = griglia(48, 58, 24, 54)
  const [ts, tm, tc] = TETTI[tetto]
  const [ms, mm] = MURI[muro]
  t.r(4, 30, 40, 24, mm).r(38, 30, 6, 24, ms).r(4, 51, 40, 3, '#a9adb5').r(38, 51, 6, 3, '#8b909b')
  extra?.(t)
  t.poli([[8, 14], [40, 14], [46, 31], [2, 31]], tm).r(2, 30, 44, 3, ts).r(9, 14, 30, 2, tc)
  for (const y of [20, 25]) t.l(9 - (y - 14) * 0.3, y, 39 + (y - 14) * 0.3, y, ts)
  if (icona === 'casa') {
    t.r(20, 37, 9, 17, '#7d5636').r(21, 38, 7, 16, '#a5764d').p(26, 46, '#f3cd78')
    for (const x of [8, 33]) t.r(x, 36, 8, 8, '#fff6dc').r(x + 1, 37, 6, 6, '#8fc4e0')
  } else if (icona === 'merce') {
    t.r(9, 34, 26, 20, '#6d7480').r(9, 34, 26, 2, '#8d949f').r(13, 44, 9, 10, '#d3a56c').r(13, 44, 9, 2, '#ecc68f').r(22, 47, 8, 7, '#d3a56c').r(22, 47, 8, 2, '#ecc68f')
  } else t.r(14, 33, 20, 19, ms).r(15, 34, 18, 17, '#fff6dc')
  t.contorno(NERO)
  if (OGGETTI[icona]) t.incolla(cosa(OGGETTI[icona]), 16, 35)
  return t.ombra(21, 3, 25, 53)
}
const camino = (...xs) => (t) => xs.forEach((x) => t.r(x, 4, 7, 16, '#ab8577').r(x + 5, 4, 2, 16, '#8d6a5e').r(x - 1, 3, 9, 3, '#7a5a50'))
// Da dove esce il fumo, in pixel rispetto ai piedi.
export const FUMO = { forno: [[11, -51]], fonderia: [[-12, -51]], officina: [[11, -51]], motori: [[-12, -51], [11, -51]], pasticceria: [[-12, -51]] }
function cosa(f) {
  const t = griglia(16, 16, 8, 8)
  f(t)
  return t.gia ? t : t.contorno()
}
function trivella() {
  const t = griglia(48, 58, 24, 54)
  t.r(5, 44, 38, 10, '#aab4bf').r(5, 44, 38, 2, '#cdd5db').r(5, 51, 38, 3, '#8b909b')
  t.l(10, 44, 21, 8, '#dc8a4a', 2).l(37, 44, 26, 8, '#b5642f', 2)
  for (const y of [18, 28, 37]) t.r(24 - (y - 4) * 0.3, y, (y - 4) * 0.6 + 1, 2, '#dc8a4a')
  t.l(12, 37, 30, 28, '#b5642f').l(36, 37, 18, 28, '#b5642f').r(19, 5, 10, 5, '#616c7c').r(19, 5, 10, 1, '#8792a1')
  t.r(23, 10, 3, 34, '#616c7c').r(23, 10, 1, 34, '#8792a1')
  return t.contorno(NERO).ombra(21, 3, 25, 53)
}
function bancarella() {
  const t = griglia(48, 46, 24, 42)
  t.r(5, 14, 3, 28, '#8a5f3c').r(40, 14, 3, 28, '#8a5f3c').r(4, 29, 40, 11, '#d3a56c').r(4, 29, 40, 2, '#ecc68f').r(4, 38, 40, 2, '#a5764d')
  for (let k = 0; k < 6; k++) t.r(2 + k * 7.4, 4, 8, 13, k % 2 ? '#fff6dc' : '#cf6552').r(3 + k * 7.4, 17, 6, 2, k % 2 ? '#d9c39a' : '#a8483c')
  t.contorno(NERO).incolla(cosa(OGGETTI.rapa), 8, 15).incolla(cosa(OGGETTI.grano), 24, 15)
  return t.ombra(20, 3, 24, 41)
}
function irrigatore() {
  const t = griglia(16, 20, 8, 18)
  t.r(7, 7, 2, 10, '#8b96a3').r(4, 15, 8, 3, '#616c7c').r(3, 4, 10, 3, '#5b8fb9').r(3, 4, 10, 1, '#86b3d3')
  return t.contorno(NERO).ombra(6, 1.6, 8, 17)
}
const EDIFICI = {
  mercato: bancarella, irrigatore, trivella,
  casa: () => capannone('rosso', 'crema', 'casa', camino(31)),
  magazzino: () => capannone('verde', 'crema', 'merce'),
  segheria: () => capannone('marrone', 'legno', 'asse'),
  mulino: () => capannone('giallo', 'crema', 'farina'),
  forno: () => capannone('rosso', 'mattone', 'pane', camino(32)),
  trattore: () => capannone('arancio', 'legno', 'vuota'),
  taglialegna: () => capannone('verde', 'legno', 'legno'),
  fonderia: () => capannone('blu', 'grigio', 'lingotto', camino(9)),
  officina: () => capannone('viola', 'grigio', 'ingranaggio', camino(32)),
  pollaio: () => capannone('giallo', 'legno', 'uovo'),
  pasticceria: () => capannone('rosa', 'crema', 'torta', camino(9)),
  tessitura: () => capannone('celeste', 'crema', 'tela'),
  falegnameria: () => capannone('marrone', 'crema', 'mobile'),
  motori: () => capannone('scuro', 'grigio', 'motore', camino(9, 32))
}
// Le pale del mulino, a parte perche' girano.
const pale = (k) => {
  const t = griglia(44, 44, 22, 22)
  for (let q = 0; q < 4; q++) {
    const a = (k / 6 + q) * (Math.PI / 2)
    const u = (d, l) => [22 + Math.cos(a) * d - Math.sin(a) * l, 22 + Math.sin(a) * d + Math.cos(a) * l]
    t.poli([u(5, 0), u(19, 0), u(19, 6), u(5, 5)], '#fffaf0').l(...u(0, 0), ...u(19, 0), '#8a5f3c', 2)
  }
  return t.palla(22, 22, 3, 3, ['#8a5f3c']).contorno(NERO).fine()
}

// ---------------------------------------------------------------- nastri
// Un pezzo si disegna dai lati aperti (1 destra, 2 sotto, 4 sinistra, 8 sopra).
const F = '#d5d8e0'
const B = '#7f869c'
function pezzo(m) {
  const t = griglia(16, 16, 0, 0)
  t.r(2, 2, 12, 12, F)
  const [d, g, s, u] = [m & 1, m & 2, m & 4, m & 8]
  if (d) t.r(14, 2, 2, 12, F).r(14, 2, 2, 1, B).r(14, 13, 2, 1, B)
  else t.r(13, 2, 1, 12, B)
  if (s) t.r(0, 2, 2, 12, F).r(0, 2, 2, 1, B).r(0, 13, 2, 1, B)
  else t.r(2, 2, 1, 12, B)
  if (g) t.r(2, 14, 12, 2, F).r(2, 14, 1, 2, B).r(13, 14, 1, 2, B)
  else t.r(2, 13, 12, 1, B)
  if (u) t.r(2, 0, 12, 2, F).r(2, 0, 1, 2, B).r(13, 0, 1, 2, B)
  else t.r(2, 2, 12, 1, B)
  for (const [x, y] of [[2, 2], [13, 2], [2, 13], [13, 13]]) t.p(x, y, B)
  return t.fine()
}
const freccia = (d) => {
  const t = griglia(7, 7, 3.5, 3.5)
  for (let j = -2; j <= 2; j++) for (const k of [0, 1]) {
    const q = 1 - Math.abs(j) + k
    const [x, y] = [[q, j], [j, q], [-q, j], [j, -q]][d]
    t.p(3 + x, 3 + y, '#a3a9bb')
  }
  return t.fine()
}

// ----------------------------------------------------------------- mezzi
const ruote = (t, xs, y, r = 3.6) => {
  for (const x of xs) t.palla(x, y, r, r, ['#3f464f', '#59626d']).palla(x, y, 1.4, 1.4, ['#cdd5db'])
  return t
}
const MEZZI = {
  carretto() {
    const t = griglia(34, 24, 17, 22)
    t.r(5, 9, 20, 8, '#d3a56c').r(5, 9, 20, 1, '#ecc68f').r(5, 13, 20, 1, '#a5764d').l(25, 12, 32, 8, '#8a5f3c', 2)
    return t.palla(14, 18, 4.6, 4.6, ['#8a5f3c', '#a5764d']).palla(14, 18, 1.5, 1.5, ['#ecc68f']).contorno(NERO).ombra(12, 2, 15, 22)
  },
  furgone() {
    const t = griglia(34, 26, 17, 24)
    t.r(2, 5, 20, 14, '#e3b04a').r(2, 5, 20, 2, '#f3cd78').r(2, 16, 20, 3, '#c28a2c').poli([[22, 7], [27, 7], [31, 13], [31, 19], [22, 19]], '#e3b04a').poli([[23, 8], [26, 8], [29, 13], [23, 13]], '#cfeaf5').r(22, 16, 9, 3, '#c28a2c').r(6, 9, 11, 4, '#fff6dc')
    return ruote(t, [8, 25], 20).contorno(NERO).ombra(15, 2, 17, 24)
  },
  camion() {
    const t = griglia(44, 28, 22, 26)
    t.r(2, 5, 27, 16, '#fff6dc').r(2, 17, 27, 4, '#d9c39a').r(6, 9, 19, 4, '#cf6552').r(30, 9, 11, 12, '#5b8fb9').r(34, 11, 6, 5, '#cfeaf5').r(30, 18, 12, 3, '#3f6d96')
    return ruote(t, [9, 24, 36], 22).contorno(NERO).ombra(19, 2, 22, 26)
  },
  treno() {
    const t = griglia(150, 32, 75, 29)
    for (let k = 0; k < 3; k++) {
      const x = 2 + k * 35
      const [a, b] = [['#5aa283', '#3f8064'], ['#e3b04a', '#c28a2c'], ['#5b8fb9', '#3f6d96']][k]
      t.r(x, 8, 32, 15, a).r(x, 19, 32, 4, b).r(x + 32, 19, 3, 2, '#59626d')
      for (let j = 5; j < 30; j += 8) t.r(x + j, 9, 1, 10, b)
      ruote(t, [x + 7, x + 25], 25, 3)
    }
    t.r(107, 13, 38, 10, '#cf6552').r(107, 4, 14, 19, '#cf6552').r(105, 3, 18, 3, '#a8483c').r(110, 8, 8, 6, '#cfeaf5').r(107, 20, 40, 3, '#a8483c').r(134, 5, 6, 8, '#616c7c').r(133, 4, 8, 2, '#454e5c').r(144, 14, 3, 4, '#f3cd78')
    return ruote(t, [113, 127, 140], 25, 3.4).contorno(NERO).ombra(72, 2, 75, 29)
  },
  aereo() {
    const t = griglia(84, 52, 42, 40)
    t.poli([[34, 24], [46, 24], [30, 47], [20, 47]], '#aab4bf').poli([[36, 20], [46, 20], [38, 4], [31, 4]], '#cdd5db')
    t.palla(42, 23, 36, 7.5, ['#cdd5db', '#eef1f2', '#ffffff', '#ffffff'])
    t.poli([[4, 4], [13, 4], [22, 19], [8, 19]], '#cf6552').poli([[2, 22], [14, 22], [8, 30], [1, 30]], '#aab4bf').r(8, 23, 66, 2, '#cf6552')
    for (let k = 0; k < 7; k++) t.r(28 + k * 5, 18, 3, 3, '#5b8fb9')
    return t.poli([[68, 17], [74, 19], [75, 22], [68, 22]], '#5b8fb9').r(29, 33, 9, 5, '#7f8a99').contorno(NERO)
  }
}
// Il trattore dei campi, di lato e di fronte. Quello del boscaiolo e' verde.
function trattore(verso, [a, b, c]) {
  const t = griglia(26, 24, 13, 21)
  if (verso === 'lato') {
    t.r(12, 9, 11, 7, b).r(12, 9, 11, 1, c).r(12, 14, 11, 2, a).r(5, 3, 9, 2, a).r(6, 5, 7, 6, '#cfeaf5').r(5, 10, 8, 6, b).r(18, 4, 2, 5, '#616c7c')
    ruote(t, [8], 16, 5)
    ruote(t, [20], 18, 3)
  } else {
    t.r(8, 9, 10, 8, b).r(8, 9, 10, 1, c).r(8, 3, 10, 2, a).r(9, 5, 8, 4, '#cfeaf5')
    t.r(4, 11, 4, 9, '#59626d').r(18, 11, 4, 9, '#3f464f').r(10, 12, 6, 3, verso === 'su' ? a : '#f3cd78')
  }
  return t.contorno(NERO).ombra(10, 2, 13, 20).fine()
}

export function creaSprite() {
  const S = { alberi: {}, alberelli: {}, piante: {}, edifici: {}, oggetti: {}, attrezzi: {}, mezzi: {}, piccoli: {} }
  const serie = (n, f) => Array.from({ length: n }, (_, k) => f(k))
  for (const k of ['tondo', 'pino']) {
    S.alberi[k] = albero(k)
    S.alberelli[k] = [alberello(k, false), alberello(k, true)]
  }
  S.vena = vena()
  S.secca = serie(16, (m) => terra(m, false))
  S.bagnata = serie(16, (m) => terra(m, true))
  for (const k in PIANTE) S.piante[k] = serie(4, (s) => pianta(k, s))
  for (const k in EDIFICI) S.edifici[k] = EDIFICI[k]().fine()
  for (const k in OGGETTI) S.oggetti[k] = cosa(OGGETTI[k]).fine()
  for (const k in ATTREZZI) S.attrezzi[k] = cosa(ATTREZZI[k]).fine()
  for (const k in MEZZI) S.mezzi[k] = MEZZI[k]().fine()
  S.pale = serie(6, pale)
  S.nastri = serie(16, pezzo)
  S.frecce = serie(4, freccia)
  for (const [k, c] of [['trattore', TETTI.rosso], ['taglialegna', TETTI.verde]]) S.piccoli[k] = { lato: trattore('lato', c), su: trattore('su', c), giu: trattore('giu', c) }
  S.goccia = griglia(9, 11, 4, 10).testo(2, 2, ['..b..', '.bbb.', '.cbb.', 'cbbbb', 'cbbbb', '.bbb.'], { b: '#4a9fd8', c: '#c8f2fa' }).contorno('#2d6796').fine()
  // il fumetto, col posto per un oggetto dentro
  const f = griglia(22, 25, 11, 25)
  f.r(2, 1, 18, 18, '#fffaf0').r(1, 2, 20, 16, '#fffaf0').poli([[8, 19], [14, 19], [11, 23]], '#fffaf0')
  S.fumetto = f.contorno(NERO).fine()
  return S
}

// Un disegno per l'interfaccia. Ingrandito a pixel interi, cosi' resta netto.
export function figura(s, taglia) {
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
  g.drawImage(s.c, x0, y0, l, a, Math.floor((lato - l) / 2) * k, (taglia === 'centro' ? Math.floor((lato - a) / 2) : lato - a) * k, l * k, a * k)
  return c.toDataURL()
}
