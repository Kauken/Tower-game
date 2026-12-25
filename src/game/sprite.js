// Tutti i disegni, in pixel art su griglia 16x16. Ognuno si fa una volta sola.
// Luce da sinistra in alto, contorno scuro della stessa tinta, pochi colori.

import { griglia, semina, rumore } from './pixel.js'

const LEGNO = ['#5e2f1c', '#84451f', '#ad6529', '#cf8a3d', '#eab160']
const ASSE = ['#7a451f', '#a2652c', '#c5873f', '#dea55a', '#f2c882']
const PAGLIA = ['#8a5a1c', '#b98127', '#dfa935', '#f5cc55', '#ffe88a']
const TEGOLA = ['#6d1f2a', '#9c2f2c', '#c74a30', '#e36c3c', '#f79a5c']
const ARDESIA = ['#22365f', '#2f5485', '#417bac', '#62a4cb', '#97d0e3']
const VERDE = ['#1d4a3a', '#2b6b43', '#3f8f4b', '#66b355', '#a0d46b']
const SASSO = ['#474b66', '#666d88', '#8a93a8', '#b1bac6', '#dbe0e0']
const FERRO = ['#4b5470', '#74809c', '#a5b1c6', '#d3dce6', '#ffffff']
const COCCIO = ['#7c3126', '#a84a32', '#cc6c45', '#e69467', '#f8c093']
const MATTONE = ['#6f2b26', '#93402f', '#b65a3c', '#d27c52', '#e9a276']
const INTONACO = ['#b08a66', '#d3b186', '#ead0a2', '#f8e6c2', '#fff6df']
const ORO = ['#9a5a10', '#d08a1a', '#f5b92c', '#ffdb5c', '#fff3a8']

const CHIOME = {
  quercia: ['#1c4a38', '#26683a', '#3c8b3b', '#66ae3f', '#a2d04e'],
  pino: ['#123c43', '#1a574e', '#287657', '#44975c', '#7dbf6a'],
  ciliegio: ['#7a2a5a', '#b0457a', '#dc6f98', '#f6a3ba', '#ffd8dd']
}
const TRONCO = ['#3f2322', '#64392a', '#8a5635', '#b07a48', '#d2a062']

// Una chioma fatta di ciuffi: ogni ciuffo e' una palla ruvida, i dietro prima.
function chioma(t, ciuffi, tinte, seme) {
  ciuffi.forEach(([x, y, rx, ry], k) => {
    const bordo = tinte[0]
    for (let j = Math.floor(y - ry - 1); j <= y + ry + 1; j++) for (let i = Math.floor(x - rx - 1); i <= x + rx + 1; i++) {
      const u = (i + 0.5 - x) / rx
      const v = (j + 0.5 - y) / ry
      const a = Math.atan2(v, u)
      const orlo = 1 + (rumore(Math.floor(a * 3.2) + k * 40, seme) - 0.5) * 0.3
      const q = (u * u + v * v) / (orlo * orlo)
      if (q > 1) continue
      // foglie: macchie di 2x1 sfalsate
      const f = rumore(Math.floor((i + (j % 2)) / 2) + k * 91, j + seme * 7) - 0.5
      const luce = -u * 0.42 - v * 0.8 + (1 - q) * 0.25 + f * 0.62
      let n = luce > 0.68 ? 4 : luce > 0.24 ? 3 : luce > -0.24 ? 2 : 1
      if (q > 0.8 && v > 0.25) n = 0
      t.p(i, j, n ? tinte[n] : bordo)
    }
  })
}
function tronco(t, x, base, largo, alto) {
  for (let y = base - alto; y < base; y++) {
    const giu = Math.max(0, y - base + 3)
    for (let i = -giu; i < largo + giu; i++) {
      const q = (i + giu) / (largo + 2 * giu)
      const vena = rumore(i, Math.floor(y / 3) + 9) > 0.75 ? -1 : 0
      t.p(x + i, y, TRONCO[Math.max(0, (q < 0.25 ? 3 : q < 0.6 ? 2 : 1) + vena)])
    }
  }
}

function albero(specie, v) {
  const t = griglia(34, 50, 17, 45)
  const c = semina(v * 7 + specie.length)
  const tinte = CHIOME[specie]
  if (specie === 'pino') {
    tronco(t, 15, 45, 4, 8)
    // quattro gonne di rami, dal basso
    const punta = 3 + (v % 2)
    for (let g = 0; g < 4; g++) {
      const sotto = 40 - g * 9
      const sopra = sotto - 14
      const largo = 13 - g * 2.7
      for (let y = Math.max(punta, sopra); y < sotto; y++) {
        const k = (y - sopra) / 14
        const l = Math.max(0.6, largo * k)
        for (let x = Math.floor(-l); x <= l; x++) {
          const orlo = y > sotto - 4 && (rumore(x + 50 + v * 9, g) > 0.5 ? 2 : 0) + (Math.abs(x) > l * 0.7 ? 1 : 0) > sotto - 1 - y
          if (orlo) continue
          const f = rumore(Math.floor((x + (y % 2)) / 2) + v * 60, y + g * 33) - 0.5
          const luce = -x / largo * 0.55 + (0.62 - k) * 0.9 + f * 0.55
          t.p(17 + x, y, tinte[y > sotto - 3 ? 1 : luce > 0.6 ? 4 : luce > 0.2 ? 3 : luce > -0.25 ? 2 : 1])
        }
      }
    }
  } else {
    tronco(t, 14, 45, 6, 14)
    const s = () => (c() - 0.5) * 2.4
    chioma(t, [
      [17, 16, 11, 10], [9 + s(), 26 + s(), 7, 6], [25 + s(), 26 + s(), 7, 6], [17, 28 + s(), 8, 6],
      [7.5 + s(), 18 + s(), 6.5, 6.5], [26.5 + s(), 18 + s(), 6.5, 6.5], [12 + s(), 10 + s(), 7, 6.5], [22 + s(), 10 + s(), 7, 6.5], [17 + s(), 19 + s(), 8, 7]
    ], tinte, v + specie.length)
    if (specie === 'quercia' && v === 1) for (const [x, y] of [[8, 20], [22, 13], [26, 24], [14, 27], [17, 17]]) t.r(x, y, 2, 2, '#d8392f').p(x, y, '#ff8a6b')
    if (specie === 'ciliegio') for (let k = 0; k < 16; k++) {
      const x = 5 + c() * 24
      const y = 5 + c() * 26
      if (t.c(x | 0, y | 0)) t.p(x, y, '#fff4ee')
    }
  }
  return t.contorno().ombra(12, 4, 17.5, 44).fine()
}
function alberello(specie) {
  const t = griglia(16, 20, 8, 17)
  const a = CHIOME[specie]
  t.r(7, 10, 2, 7, TRONCO[2]).p(8, 12, TRONCO[1])
  if (specie === 'pino') for (let y = 0; y < 11; y++) for (let x = -Math.ceil((y % 5) * 0.8 + y * 0.18); x <= Math.ceil((y % 5) * 0.8 + y * 0.18); x++) t.p(8 + x, 2 + y, a[x < 0 ? 3 : 2])
  else chioma(t, [[5, 8, 3.4, 3], [11, 8, 3.4, 3], [8, 5.5, 4, 3.8]], a, 3)
  return t.contorno().ombra(5, 2).fine()
}

const PRATO = ['#2b6a3a', '#3c8a3c', '#5aa83d', '#8ac64a', '#bfe267']
export const fiore = (t, x, y, [petalo, cuore]) => t.p(x, y - 1, petalo).p(x - 1, y, petalo).p(x + 1, y, petalo).p(x, y + 1, petalo).p(x, y, cuore)
export const FIORI = [['#ffffff', '#f7c531'], ['#ff8fb4', '#fff0a8'], ['#ffd93d', '#d9702a'], ['#8fa8ff', '#ffffff'], ['#ff7a5c', '#ffe08a']]
function erbaAlta(v) {
  const t = griglia(22, 22, 11, 19)
  const c = semina(v + 3)
  // Un cespo tondo: i fili in mezzo sono alti, quelli ai lati si aprono.
  for (let fila = 0; fila < 3; fila++) for (let k = 0; k < 7; k++) {
    const u = (k - 3) / 3
    const x = 11 + u * (6.4 + fila * 0.5) + (c() - 0.5) * 1.6
    const alto = (12 - u * u * 6 - fila * 2.6) * (0.75 + c() * 0.45)
    const piega = u * 3.4 + (c() - 0.5) * 2
    const base = 13.5 + fila * 2 - u * u * 2.2
    const n = 1 + fila * 0.5 + (c() > 0.55 ? 1 : 0)
    for (let j = 0; j < alto; j++) {
      const q = j / alto
      const px = x + piega * q * q
      t.p(px, base - j, PRATO[Math.min(4, Math.floor(q > 0.65 ? n + 1.4 : q < 0.3 ? n - 0.4 : n + 0.4))])
      if (q < 0.6) t.p(px + 1, base - j, PRATO[Math.max(1, Math.floor(n))])
    }
  }
  t.contorno('#2f7440')
  if (v < 4) for (const [x, y] of [[6, 6], [12, 3], [16, 7]].slice(v % 2)) fiore(t, x, y + (v % 3), FIORI[(v + x) % 5])
  return t.ombra(8, 2.2, 11.5, 18).fine()
}
function erbaBassa(v) {
  const t = griglia(16, 7, 8, 6)
  for (let k = 0; k < 6; k++) t.p(2 + k * 2.4, 4 + ((k + v) % 2), PRATO[1]).p(2 + k * 2.4, 3 + ((k + v) % 2), PRATO[k % 2 ? 3 : 2])
  return t.fine()
}

// Una pietra a facce: la luce va a scatti, come se fosse tagliata.
function pietra(t, cx, cy, rx, ry, tinte, seme) {
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
    const u = (x + 0.5 - cx) / rx
    const v = (y + 0.5 - cy) / ry
    const a = Math.atan2(v, u)
    const spigolo = 0.93 + 0.07 * Math.cos(a * 5 + seme)
    if (Math.abs(u) ** 2.5 + Math.abs(v) ** 2.5 > spigolo) continue
    // tre facce: sopra chiara, davanti a sinistra media, destra scura
    const taglio = -0.18 + u * 0.22 + Math.sin(u * 4 + seme) * 0.08
    let n = v < taglio ? (u < 0.35 + v * 0.3 ? 3 : 2) : u < 0.18 + v * 0.25 ? 2 : 1
    if (v < taglio && v > taglio - 0.2 && u < 0.3) n = 4
    if (v > 0.68) n = Math.max(0, n - 1)
    if (rumore(x + seme * 13, y) > 0.93) n = Math.max(0, n - 1)
    t.p(x, y, tinte[n])
  }
}
function masso(v) {
  const t = griglia(20, 18, 10, 15)
  pietra(t, 9.5, 8.5, 7.5 + (v % 2) * 0.5, 6.4, SASSO, v + 1)
  if (v !== 1) pietra(t, 15, 12, 3.4, 2.8, SASSO, v + 5)
  for (const [x, y] of [[4, 12], [5, 13], [6, 13], [3, 11], [7, 14], [5, 12]]) if (t.c(x, y)) t.p(x, y, PRATO[(x + y) % 2 ? 3 : 2])
  return t.contorno().ombra(9.5, 3, 10.5, 14).fine()
}
function vena(id, v) {
  const t = griglia(24, 26, 12, 22)
  const tinte = id === 'vena_argilla' ? COCCIO : id === 'vena_rame' ? ['#3d4a5c', '#586a78', '#7b8f96', '#a3b5b3', '#cfdad0'] : SASSO
  const c = semina(v * 5 + 2)
  pietra(t, 7, 9 + c() * 2, 6, 6, tinte, v)
  pietra(t, 16.5, 8 + c() * 2, 6.5, 6.5, tinte, v + 2)
  t.contorno()
  pietra(t, 11 + c() * 3, 16, 8.5, 6, tinte, v + 4)
  t.contorno()
  const [a, b] = id === 'vena_rame' ? ['#e07a34', '#ffc07a'] : id === 'vena_argilla' ? ['#7c3126', '#f8c093'] : ['#666d88', '#f4f6ee']
  if (id !== 'vena_pietra') for (const [x, y] of [[6, 8], [16, 7], [9, 15], [14, 17], [18, 11]]) t.r(x, y, 2, 2, a).p(x, y, b)
  else t.l(8, 13, 11, 17, a).l(15, 5, 17, 9, a).p(9, 13, b).p(16, 5, b)
  return t.ombra(12, 4, 12.5, 20).fine()
}
function cristallo() {
  const t = griglia(20, 26, 10, 22)
  const scheggia = (x, y, l, h, p) => {
    t.poli([[x - l, y], [x - l, y - h], [x + p, y - h - l * 1.6], [x + p, y]], '#8fe6ee')
    t.poli([[x + p, y], [x + p, y - h - l * 1.6], [x + l, y - h + 1], [x + l, y]], '#4a9fd6')
    t.l(x - l, y - h, x + p, y - h - l * 1.6, '#eaffff').l(x + l - 1, y - h + 2, x + l - 1, y - 1, '#6a62c4')
  }
  scheggia(5, 20, 3, 6, 0)
  scheggia(15, 20, 3, 8, 0)
  t.contorno('#2f3f86')
  scheggia(10, 21, 4, 11, 0)
  return t.contorno('#2f3f86').ombra(9, 3, 10.5, 21).fine()
}

// La terra zappata si unisce a quella accanto: 16 disegni, uno per ogni
// combinazione di vicini (1 sopra, 2 destra, 4 sotto, 8 sinistra).
function terra(m, bagnata) {
  const [b, s, l, o] = bagnata ? ['#7b4a34', '#643726', '#8f5a3e', '#4b271f'] : ['#b9793f', '#99592e', '#d49a58', '#74401f']
  const t = griglia(16, 16, 8, 16)
  const su = m & 1
  const dx = m & 2
  const giu = m & 4
  const sx = m & 8
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const ex = !sx && x < 1 ? 1 : !dx && x > 14 ? 1 : 0
    const ey = !su && y < 1 ? 1 : !giu && y > 14 ? 1 : 0
    if (ex || ey) continue
    const ang = (qx, qy, no) => no && Math.abs(x - qx) + Math.abs(y - qy) < 3
    if (ang(1, 1, !su && !sx) || ang(14, 1, !su && !dx) || ang(1, 14, !giu && !sx) || ang(14, 14, !giu && !dx)) continue
    const solco = y % 5
    let k = solco === 4 ? s : solco === 1 ? l : b
    if (rumore(x + 3, y + 9) > 0.86) k = solco === 4 ? b : s
    if (rumore(x + 40, y) > 0.95) k = l
    const orlo = (!su && y < 2) || (!sx && x < 2) || (!dx && x > 13)
    if (orlo) k = o
    if (!giu && y > 13) k = s
    t.p(x, y, k)
  }
  return t.fine()
}

const FOGLIA = ['#1f5a34', '#378a3a', '#5cb544', '#92d653', '#cdf27c']
const PIANTE = {
  rapa(t, s) {
    if (s === 3) {
      t.palla(8, 17, 4.2, 3.6, ['#a03a78', '#cf5a98', '#ef8dbb', '#ffd9e8', '#ffffff'])
      t.r(5, 18, 6, 1, '#f7e3ea')
    }
    // foglie larghe che si aprono a ventaglio
    const alto = [3, 5, 7, 7][s]
    const y = s === 3 ? 14 : 18
    for (const [a, n] of [[-1.05, 1], [1.05, 1], [-0.55, 2], [0.55, 2], [0, 3]]) for (let j = 0; j < alto; j++) {
      const x = 7.5 + a * j * 0.95
      const l = j > alto * 0.35 && s ? 2 : 1
      t.r(x, y - j + (j > alto - 2 && a ? 1 : 0), l, l, FOGLIA[n]).p(x, y - j, FOGLIA[Math.min(4, n + 1)])
    }
  },
  grano(t, s) {
    const alto = [3, 7, 11, 14][s]
    for (const [x, d, k] of [[3, -1, 0], [6, 0, 1], [9, 0, 2], [12, 1, 3], [7, 1, 4]]) {
      const h = alto - (k % 2) * 2
      const piede = 18 - (k === 4 ? 0 : k % 2)
      for (let j = 0; j < h; j++) t.p(x + (d * j) / 9, piede - j, s === 3 ? PAGLIA[j < 4 ? 1 : 2] : FOGLIA[2 + (j > h / 2 ? 1 : 0)])
      if (s === 3) for (let j = 0; j < 5; j++) {
        const y = piede - h + 1 - j + 2
        const q = x + (d * h) / 9
        t.p(q, y, PAGLIA[4]).p(q - 1, y, PAGLIA[j % 2 ? 3 : 2]).p(q + 1, y, PAGLIA[j % 2 ? 2 : 3])
      } else if (s) t.p(x - 1, piede - h / 2, FOGLIA[3]).p(x + 1, piede - h / 2 - 2, FOGLIA[4])
    }
  },
  carota(t, s) {
    if (s === 3) {
      t.poli([[5, 13], [11, 13], [10, 18], [8.6, 20], [7.4, 20], [6, 18]], '#ee7a24')
      t.r(5, 13, 6, 1, '#ffa94a').r(6, 14, 1, 4, '#ffc27a').l(8, 15, 9, 15, '#c4541a').l(8, 17, 9, 17, '#c4541a')
    }
    const alto = [3, 6, 9, 10][s]
    const y = s === 3 ? 12 : 18
    for (const [a, n] of [[-0.6, 1], [0.6, 1], [-0.25, 2], [0.25, 2], [0, 3]]) for (let j = 0; j < alto; j++) {
      const x = 8 + a * j
      t.p(x, y - j, FOGLIA[n])
      if (j > 1 && j % 2 === 0) t.p(x - 1, y - j - 1, FOGLIA[n + 1]).p(x + 1, y - j - 1, FOGLIA[n + 1])
    }
  },
  lavanda(t, s) {
    const alto = [3, 6, 9, 11][s]
    for (const [x, d, k] of [[4, -2, 0], [6, -1, 1], [8, 0, 2], [10, 1, 3], [12, 2, 4]]) {
      const h = alto - Math.abs(d) * 0.7
      for (let j = 0; j < h; j++) t.p(x + (d * j) / 8, 18 - j, FOGLIA[j < 3 ? 1 : 2])
      if (s) t.p(x - 1, 17, FOGLIA[2]).p(x + 1, 16, FOGLIA[3])
      if (s >= 2) for (let j = 0; j < (s === 3 ? 6 : 3); j++) {
        const q = x + (d * h) / 8
        const y = 18 - h - j + 2
        t.p(q, y, s === 3 ? '#b987f0' : '#7fae6a')
        if (s === 3) t.p(q + (j % 2 ? 1 : -1), y, k % 2 ? '#8a55cf' : '#dcb8ff')
      }
    }
  }
}
function pianta(id, s) {
  const t = griglia(16, 24, 8, 20)
  PIANTE[id](t, s)
  return t.contorno(id === 'grano' && s === 3 ? '#7a4a16' : s === 3 && id !== 'lavanda' ? undefined : '#1f4a2c').fine()
}

// ------------------------------------------------------------ gli edifici
// Tutti su una griglia 48x60 con i piedi a (24, 54).
const X = 24
const B = 54
function parete(t, x, y, w, h, c, seme = 1) {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const riga = Math.floor(j / 4)
    let n = j % 4 === 3 ? 1 : j % 4 === 0 ? 3 : 2
    if ((i + riga * 7 + seme) % 13 === 0) n = 1
    if (i === 0) n = Math.min(4, n + 1)
    if (i > w - 3) n = Math.max(0, n - 1)
    if (rumore(i + seme * 9, j) > 0.94) n = Math.max(0, n - 1)
    t.p(x + i, y + j, c[n])
  }
}
function pietre(t, x, y, w, h) {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const fila = Math.floor(j / 3)
    const q = (i + fila * 3) % 6
    t.p(x + i, y + j, SASSO[j % 3 === 2 || q === 5 ? 1 : j % 3 === 0 ? 4 : 3 - (Math.floor((i + fila * 3) / 6) % 2)])
  }
}
// Falda di tegole vista di fronte: larga in basso, stretta in cima.
function tetto(t, x, y, w, h, rientro, c, paglia) {
  for (let j = 0; j < h; j++) {
    const r = Math.round(rientro * (1 - j / (h - 1)))
    const fila = Math.floor(j / 4)
    for (let i = r; i < w - r; i++) {
      const q = (i + (fila % 2) * 2) % 4
      let n = j % 4 === 3 ? 1 : j % 4 === 0 ? 3 : 2
      if (paglia) n = rumore(i, Math.floor(j / 3)) > 0.6 ? 3 : j % 5 === 4 ? 1 : 2
      else if (q === 0) n = Math.max(0, n - 1)
      if (rumore(Math.floor((i + (fila % 2) * 2) / 4) + 7, fila) > 0.72) n = Math.min(4, n + 1)
      if (i === r) n = 4
      if (i > w - r - 3) n = Math.max(0, n - 1)
      t.p(x + i, y + j, c[n])
    }
  }
  const r = Math.round(rientro)
  t.r(x + r, y, w - 2 * r, 1, c[4]).r(x, y + h - 1, w, 1, c[0])
}
function finestra(t, x, y, w = 6, h = 7) {
  t.r(x - 1, y - 1, w + 2, h + 2, LEGNO[1]).r(x, y, w, h, '#5d9fd0').r(x, y, w, 2, '#a9e0f0').p(x + 1, y + 3, '#d8f6fa').p(x + 2, y + 2, '#d8f6fa')
  t.r(x + w / 2 - (w % 2 ? 0.5 : 0), y, 1, h, LEGNO[2]).r(x, y + (h >> 1), w, 1, LEGNO[2]).r(x - 1, y + h + 1, w + 2, 1, LEGNO[4])
}
function porta(t, x, y, w, h) {
  t.r(x - 1, y - 1, w + 2, h + 1, LEGNO[0]).r(x, y, w, h, LEGNO[2])
  for (let i = 0; i < w; i += 3) t.r(x + i, y, 1, h, LEGNO[1])
  t.r(x, y, w, 1, LEGNO[3]).p(x + w - 2, y + (h >> 1), ORO[3]).r(x, y + 3, w, 1, FERRO[0])
}
const edificio = (f) => {
  const t = griglia(48, 60, X, B)
  const o = f(t) || [18, 5]
  return t.contorno().ombra(o[0], o[1], X + 1.5, B - 2).fine()
}

const casa = (t) => {
  pietre(t, 8, 50, 32, 4)
  parete(t, 8, 34, 32, 17, ASSE)
  t.r(8, 34, 32, 2, LEGNO[1]).r(8, 34, 2, 17, LEGNO[2]).r(38, 34, 2, 17, LEGNO[1])
  // il camino, dietro al tetto
  for (let j = 0; j < 14; j++) for (let i = 0; i < 6; i++) t.p(31 + i, 10 + j, MATTONE[(j % 3 === 2 ? 1 : 2) + ((i + (Math.floor(j / 3) % 2) * 2) % 4 === 0 ? -1 : 1)])
  t.r(30, 9, 8, 2, SASSO[3]).r(30, 11, 8, 1, SASSO[1])
  tetto(t, 5, 15, 38, 21, 7, TEGOLA)
  // l'abbaino
  t.poli([[17, 27], [24, 20], [31, 27]], TEGOLA[1]).poli([[19, 28], [24, 23], [29, 28]], ASSE[3]).r(19, 27, 11, 2, ASSE[2])
  t.r(22, 25, 4, 3, '#a9e0f0').r(22, 25, 4, 1, LEGNO[1])
  porta(t, 21, 41, 7, 11)
  finestra(t, 11, 39)
  finestra(t, 31, 39)
  for (const x of [10, 30]) {
    t.r(x, 48, 8, 2, LEGNO[2]).r(x, 50, 8, 1, LEGNO[0])
    for (let i = 0; i < 8; i += 2) t.p(x + i, 47, FOGLIA[3]).p(x + i + 1, 47, ['#ff6b8b', '#ffd93d', '#ffffff', '#ff8f4d'][i / 2])
  }
  t.r(20, 52, 9, 2, SASSO[3]).r(20, 53, 9, 1, SASSO[2])
  return [21, 5]
}
const EDIFICI = {
  banco(t) {
    t.r(17, 45, 2, 9, LEGNO[1]).r(29, 45, 2, 9, LEGNO[0]).r(18, 50, 12, 1, LEGNO[1])
    t.r(15, 41, 18, 3, LEGNO[4]).r(15, 43, 18, 2, LEGNO[2]).r(15, 41, 18, 1, '#ffd999')
    t.r(21, 43, 4, 1, LEGNO[1]).r(18, 38, 5, 3, FERRO[2]).r(18, 38, 5, 1, FERRO[3]).r(20, 36, 1, 2, FERRO[1])
    t.l(26, 40, 30, 36, LEGNO[3]).r(28, 34, 4, 3, FERRO[1]).r(28, 34, 4, 1, FERRO[3])
    return [10, 3]
  },
  dispensa(t) {
    parete(t, 16, 44, 16, 10, LEGNO.map((_, i) => LEGNO[Math.max(0, i)]), 3)
    t.r(15, 39, 18, 6, LEGNO[3]).r(16, 38, 16, 1, LEGNO[4]).r(15, 39, 18, 1, LEGNO[4]).r(15, 44, 18, 1, LEGNO[0])
    for (const x of [17, 29]) t.r(x, 38, 2, 16, FERRO[1]).r(x, 38, 1, 16, FERRO[2]).p(x, 41, FERRO[4]).p(x, 47, FERRO[4])
    t.r(22, 43, 4, 4, ORO[2]).r(22, 43, 4, 1, ORO[4]).p(23, 45, ORO[0]).p(24, 45, ORO[0])
    return [11, 3]
  },
  pollaio(t) {
    t.r(10, 50, 3, 4, LEGNO[1]).r(35, 50, 3, 4, LEGNO[0]).r(22, 50, 2, 4, LEGNO[0])
    parete(t, 9, 35, 30, 16, ['#6d2a22', '#94402b', '#b85a35', '#d47a46', '#eda368'], 4)
    t.r(9, 35, 2, 16, ASSE[3]).r(37, 35, 2, 16, ASSE[1]).r(9, 49, 30, 2, ASSE[2])
    tetto(t, 6, 19, 36, 17, 6, PAGLIA, true)
    for (let i = 0; i < 36; i += 3) t.r(6 + i, 36, 2, 1 + (i % 2), PAGLIA[2 + (i % 2)])
    t.r(17, 41, 9, 10, LEGNO[0]).r(18, 40, 7, 1, LEGNO[0]).r(18, 42, 7, 9, '#3a1c1c').r(19, 47, 5, 4, PAGLIA[2]).r(19, 47, 5, 1, PAGLIA[4])
    for (let k = 0; k < 4; k++) t.r(16 - k, 51 + k, 9, 1, ASSE[k % 2 ? 1 : 4])
    finestra(t, 30, 41, 5, 5)
    // il segnavento a gallo
    t.r(24, 14, 1, 5, FERRO[1]).r(22, 11, 5, 3, ORO[2]).p(21, 10, ORO[3]).p(26, 10, '#d8392f').p(27, 12, ORO[4])
    return [20, 5]
  },
  ruota(t) {
    pietre(t, 19, 47, 22, 7)
    parete(t, 19, 34, 22, 14, ASSE, 5)
    t.r(19, 34, 2, 14, LEGNO[2]).r(39, 34, 2, 14, LEGNO[1])
    tetto(t, 16, 19, 28, 16, 6, ARDESIA)
    porta(t, 32, 42, 6, 11)
    finestra(t, 23, 39, 5, 5)
    t.r(14, 43, 6, 3, LEGNO[1]).r(14, 43, 6, 1, LEGNO[3])
    return [18, 5]
  },
  segheria(t) {
    // cataste dietro, pilastri, tavolo, tettoia
    for (const [x, y] of [[33, 50], [38, 50], [35.5, 46]]) t.palla(x, y, 3, 3, [LEGNO[1], LEGNO[2], ASSE[3], ASSE[4]]).p(x - 0.5, y - 0.5, LEGNO[1])
    t.r(9, 33, 3, 21, LEGNO[2]).r(9, 33, 1, 21, LEGNO[4]).r(37, 33, 3, 12, LEGNO[1])
    t.r(12, 47, 19, 3, LEGNO[3]).r(12, 47, 19, 1, LEGNO[4]).r(12, 50, 19, 1, LEGNO[0]).r(14, 51, 2, 3, LEGNO[1]).r(27, 51, 2, 3, LEGNO[1])
    tetto(t, 5, 18, 38, 16, 6, VERDE)
    for (let k = 0; k < 7; k++) t.p(15 + k * 2, 53, ASSE[4 - (k % 2)])
    return [20, 5]
  },
  macina(t) {
    for (let j = 0; j < 34; j++) {
      const m = 8 + j * 0.13
      for (let i = Math.ceil(-m); i < m; i++) {
        const q = i / m
        const fila = Math.floor(j / 4)
        let n = q < -0.45 ? 4 : q < 0.3 ? 3 : q < 0.7 ? 2 : 1
        if (j % 4 === 3 && (i + fila * 5) % 9 < 4 && rumore(fila, i >> 2) > 0.45) n--
        t.p(X + i, 20 + j, INTONACO[n])
      }
    }
    pietre(t, 12, 49, 24, 5)
    t.poli([[14, 21], [19, 12], [24, 8], [29, 12], [34, 21]], TEGOLA[2])
    for (let j = 9; j < 21; j++) for (let i = 13; i < 35; i++) if (t.c(i, j) === TEGOLA[2]) t.p(i, j, TEGOLA[j % 4 === 0 ? 1 : i < 21 ? 3 : (i + j) % 5 === 0 ? 1 : 2])
    t.r(13, 20, 22, 2, TEGOLA[0])
    porta(t, 21, 43, 7, 11)
    finestra(t, 22, 32, 4, 5)
    return [16, 5]
  },
  forno(t) {
    t.r(29, 16, 7, 22, MATTONE[2])
    t.palla(24, 40, 16, 15, MATTONE)
    t.r(8, 40, 32, 14, MATTONE[2])
    for (let j = 16; j < B; j++) for (let i = 7; i < 41; i++) if (MATTONE.includes(t.c(i, j))) {
      const fila = Math.floor(j / 4)
      const q = (i + (fila % 2) * 4) % 8
      if (j % 4 === 3 || q === 0) t.p(i, j, MATTONE[i > 32 ? 0 : 1])
      else if (j % 4 === 0) t.p(i, j, MATTONE[i < 22 ? 4 : 3])
      else if (rumore(Math.floor((i + (fila % 2) * 4) / 8), fila) > 0.6) t.p(i, j, MATTONE[i < 26 ? 3 : 2])
    }
    t.r(28, 15, 9, 2, SASSO[3]).r(28, 17, 9, 1, SASSO[1])
    pietre(t, 7, 50, 34, 4)
    // la bocca
    t.palla(24, 45, 8, 8, [SASSO[1], SASSO[2], SASSO[3], SASSO[4]]).r(16, 45, 16, 7, SASSO[2]).r(16, 45, 1, 7, SASSO[4])
    t.palla(24, 46, 6, 6, ['#2a1016']).r(18, 46, 12, 6, '#2a1016').r(18, 51, 12, 1, '#5a2018')
    return [19, 5]
  },
  irrigatore(t) {
    t.r(20, 51, 8, 3, SASSO[2]).r(20, 51, 8, 1, SASSO[4])
    t.r(23, 42, 2, 9, COCCIO[2]).r(23, 42, 1, 9, COCCIO[4])
    t.r(18, 41, 12, 2, COCCIO[3]).r(18, 41, 12, 1, COCCIO[4]).r(17, 40, 2, 3, FERRO[2]).r(29, 40, 2, 3, FERRO[1])
    t.r(22, 38, 4, 3, '#4aa3d8').r(22, 38, 2, 1, '#c8f2fa')
    return [6, 2]
  },
  alveare(t) {
    t.r(17, 49, 14, 2, LEGNO[3]).r(17, 49, 14, 1, LEGNO[4]).r(18, 51, 2, 3, LEGNO[1]).r(28, 51, 2, 3, LEGNO[0])
    ;[[46, 6.5], [43, 7], [40, 6.5], [37, 5], [34.5, 3]].forEach(([y, r]) => {
      t.palla(X, y, r, 2.6, PAGLIA)
      t.r(X - r + 1, y + 2, r * 2 - 2, 1, PAGLIA[1])
    })
    t.r(22, 44, 4, 4, '#4a2412').r(23, 43, 2, 1, '#4a2412').r(23, 31, 2, 2, PAGLIA[1])
    return [9, 3]
  }
}

// Il Grande Albero: dorme grigio, si sveglia verde, poi fiorisce d'oro.
function grande(s) {
  const t = griglia(76, 80, 38, 72)
  const legno = s ? TRONCO : ['#38354a', '#524e66', '#736f86', '#9794a6', '#b9b8c4']
  const foglie = [['#3f4a68', '#5a6885', '#7b8aa3', '#a0aebf', '#ccd6dc'], CHIOME.quercia, ['#2a5a34', '#458239', '#79ab3b', '#b9cf46', '#f3e96e']][s]
  for (let y = 42; y < 72; y++) {
    const giu = Math.max(0, y - 62)
    const m = 9 + giu * giu * 0.13
    for (let x = -Math.round(m); x < m; x++) {
      const q = x / m
      const solco = Math.sin(x * 1.15 + Math.sin(y * 0.22) * 1.3)
      let n = q < -0.55 ? 3 : q < 0.35 ? 2 : 1
      if (solco > 0.82) n--
      if (solco < -0.9 && q < 0.2) n++
      if (giu > 5 && Math.abs(Math.sin(x * 0.45)) < 0.3 && Math.abs(q) > 0.3) continue
      t.p(38 + x, y, legno[Math.max(0, n)])
    }
  }
  chioma(t, [
    [38, 26, 28, 20], [13, 34, 10, 9], [63, 34, 10, 9], [25, 41, 11, 8], [51, 41, 11, 8], [38, 42, 10, 7],
    [10, 24, 9, 9], [66, 24, 9, 9], [19, 14, 11, 10], [57, 14, 11, 10], [38, 10, 13, 9.5], [27, 27, 12, 10], [49, 27, 12, 10], [38, 33, 11, 9], [38, 20, 12, 9]
  ], foglie, 8 + s)
  t.contorno()
  // la faccia
  const [o, c] = [legno[0], legno[3]]
  if (s) {
    for (const x of [32, 41]) {
      t.r(x, 55, 3, 4, '#2f1712').p(x, 55, '#ffffff').p(x + 1, 58, '#7a4a34')
      t.r(x - 1, 52, 5, 1, foglie[3]).p(x + (x < 38 ? -2 : 4), 53, foglie[2])
    }
    t.r(37, 58, 3, 3, c).r(37, 61, 3, 1, legno[1])
    t.r(35, 64, 7, 1, o).p(34, 63, o).p(42, 63, o).p(33, 62, o).p(43, 62, o).r(36, 65, 5, 1, '#c9604c')
    t.r(30, 60, 3, 2, '#d9805a').r(44, 60, 3, 2, '#d9805a')
  } else t.r(32, 56, 4, 1, o).p(31, 55, o).p(36, 55, o).r(41, 56, 4, 1, o).p(40, 55, o).p(45, 55, o).r(37, 58, 3, 3, c).p(39, 60, legno[1]).r(36, 64, 5, 1, o)
  const r = semina(4)
  if (s) for (let k = 0; k < 24; k++) {
    const x = 6 + r() * 64
    const y = 5 + r() * 40
    if (t.c(x | 0, y | 0) && t.c((x | 0) - 2, y | 0) && t.c((x | 0) + 2, y | 0)) fiore(t, x | 0, y | 0, s === 1 ? ['#ffd0dc', '#fff3a8'] : ['#fff6c8', '#f59a2c'])
  }
  return t.ombra(32, 8, 40, 69).fine()
}

const GALLINA = [
  '.........rr...', '........#ww#..', '.#.....#wwkw#.', '#w#....#wwwwyy', '#ww#..#wwwr#..', '#wwww#wwww#...', '#wswwwwwww#...', '.#wsswwww#....', '.#wwssssw#....', '..##wwww##....'
]
function gallina(tinta, passo) {
  const t = griglia(16, 15, 7, 13)
  t.testo(0, 0, GALLINA, { r: '#e0392f', y: '#f59a2c', k: '#2a1420', ...(tinta ? { '#': '#5a2a1c', w: '#c9783c', s: '#9a5228' } : { '#': '#6a5a70', w: '#fffdf4', s: '#d8cfd8' }) })
  t.r(4 - passo, 10, 1, 3, '#f59a2c').r(7 + passo, 10, 1, 3, '#f59a2c').p(5 - passo, 12, '#f59a2c').p(8 + passo, 12, '#f59a2c')
  return t.ombra(5, 1.6, 7, 12).fine()
}

// ---------------------------------------------- oggetti e attrezzi, 16x16
const OGGETTI = {
  fibra(t) {
    // un fascio: largo in cima, stretto dal laccio, i piedi che si aprono
    for (const [a, n, h] of [[-6, 1, 3], [6, 1, 3], [-4, 2, 1], [4, 2, 1], [-2, 3, 0], [2, 3, 1], [0, 4, 0]]) {
      t.l(8 + a * 0.35, 9, 8 + a, h + 1, FOGLIA[n]).l(8 + a * 0.35, 10, 8 + a * 0.75, 14, FOGLIA[Math.max(0, n - 1)])
    }
    t.r(6, 9, 5, 2, PAGLIA[3]).r(6, 10, 5, 1, PAGLIA[1]).p(11, 11, PAGLIA[3])
  },
  legno(t) {
    const tr = (x, y) => t.r(x, y, 10, 5, LEGNO[2]).r(x, y, 10, 1, LEGNO[4]).r(x, y + 4, 10, 1, LEGNO[0]).r(x + 2, y + 2, 4, 1, LEGNO[1]).r(x + 9, y, 3, 5, ASSE[4]).r(x + 10, y + 1, 1, 3, ASSE[2])
    tr(4, 3)
    t.contorno()
    tr(1, 8)
  },
  pietra(t) { pietra(t, 8, 8.5, 6.4, 5.6, SASSO, 2) },
  argilla(t) { t.palla(8, 9, 6.4, 5, COCCIO, 0.3).l(5, 9, 8, 11, COCCIO[1]).l(9, 6, 11, 7, COCCIO[1]) },
  ghianda(t) {
    t.palla(8, 9.5, 4, 5, LEGNO).r(7, 14, 2, 1, LEGNO[1])
    for (let y = 4; y < 8; y++) for (let x = 3; x < 13; x++) if (Math.abs(x - 7.5) < 3 + (y - 3) * 0.7) t.p(x, y, (x + y) % 2 ? TRONCO[1] : TRONCO[3])
    t.r(7, 2, 2, 2, TRONCO[1])
  },
  rapa(t) {
    t.palla(8, 9.5, 5, 4.4, ['#9a3574', '#cf5a98', '#ef8dbb', '#ffc4dc', '#ffffff'])
    t.r(5, 12, 6, 1, '#fff3f6').r(6, 13, 4, 1, '#ead5de').r(7, 14, 2, 1, '#ead5de')
    t.l(7, 5, 4, 1, FOGLIA[2], 2).l(8, 5, 11, 1, FOGLIA[3], 2).l(8, 5, 8, 1, FOGLIA[4])
  },
  grano(t) {
    for (const [x, d] of [[6, -3], [8, 0], [10, 3]]) {
      t.l(8 + d * 0.2, 14, x + d * 0.4, 6, PAGLIA[1])
      for (let j = 0; j < 6; j++) t.p(x + d * 0.6, 2 + j, PAGLIA[4]).p(x + d * 0.6 - 1, 2 + j, PAGLIA[j % 2 ? 3 : 2]).p(x + d * 0.6 + 1, 2 + j, PAGLIA[j % 2 ? 2 : 3])
    }
    t.r(6, 10, 4, 2, '#c74a30')
  },
  carota(t) {
    t.poli([[8, 5], [12, 8], [5, 14], [2, 15], [3, 12]], '#ee7a24').l(8, 6, 4, 12, '#ffb04f').l(9, 9, 10, 9, '#c4541a').l(6, 11, 7, 12, '#c4541a')
    t.l(10, 6, 13, 1, FOGLIA[3]).l(10, 6, 15, 4, FOGLIA[2]).l(10, 6, 10, 1, FOGLIA[4]).l(11, 6, 14, 6, FOGLIA[1])
  },
  lavanda(t) {
    for (const [x, n] of [[4, -2], [8, 0], [12, 2]]) {
      t.l(8, 14, x, 8, FOGLIA[2])
      for (let j = 0; j < 6; j++) t.p(x, 2 + j + Math.abs(n) / 2, '#c79bf7').p(x + (j % 2 ? 1 : -1), 2 + j + Math.abs(n) / 2, j < 3 ? '#e4c8ff' : '#8a55cf')
    }
    t.r(6, 11, 5, 1, '#ff8fb4')
  },
  corda(t) {
    // un anello di corda ritorta, con il buco vero in mezzo
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const u = (x - 7) / 6.2
      const v = (y - 6.6) / 5.6
      const q = Math.sqrt(u * u + v * v)
      if (q > 1 || q < 0.46) continue
      const giro = Math.floor((Math.atan2(v, u) / 6.283 + 1 + q * 0.09) * 13) % 2
      t.p(x, y, q > 0.86 && v > 0 ? ASSE[1] : ASSE[giro ? 4 : 2])
    }
    t.l(11, 10, 14, 13, ASSE[4], 2).p(13, 14, ASSE[2]).p(12, 12, ASSE[2])
  },
  asse(t) {
    // due tavole dritte, una sull'altra, con la testa chiara e i chiodi
    const a = (x, y) => t.r(x, y, 12, 4, ASSE[3]).r(x, y, 12, 1, ASSE[4]).r(x, y + 3, 12, 1, ASSE[1]).r(x + 3, y + 1, 4, 1, ASSE[2]).r(x + 6, y + 2, 4, 1, ASSE[2]).p(x + 1, y + 1, LEGNO[0]).p(x + 10, y + 1, LEGNO[0])
    a(3, 2)
    a(1, 7)
    a(3, 11)
  },
  uovo(t) { t.palla(8, 8.5, 4.6, 5.8, ['#c9a184', '#e8cbaa', '#f8e6cd', '#fff7e8', '#ffffff']) },
  ingranaggio(t) {
    for (let k = 0; k < 8; k++) t.r(Math.round(7 + Math.cos((k * Math.PI) / 4) * 5.6), Math.round(7 + Math.sin((k * Math.PI) / 4) * 5.6), 2, 2, LEGNO[k > 0 && k < 4 ? 2 : 4])
    t.palla(8, 8, 5, 5, LEGNO).r(7, 7, 2, 2, '#3f2018').r(5, 4, 3, 1, LEGNO[4])
  },
  farina(t) {
    t.palla(8, 10, 5.6, 5, INTONACO).r(5, 4, 6, 3, INTONACO[3]).r(4, 3, 8, 1, INTONACO[4]).r(5, 6, 6, 1, LEGNO[2])
    t.l(8, 8, 8, 12, PAGLIA[2]).p(7, 9, PAGLIA[2]).p(9, 9, PAGLIA[2]).p(7, 11, PAGLIA[2]).p(9, 11, PAGLIA[2])
  },
  pane(t) {
    t.palla(8, 9, 6.8, 4.4, ['#8a4818', '#b8692a', '#dd9340', '#f3b95f', '#ffdf96'])
    for (const x of [4, 7, 10]) t.l(x, 9, x + 2, 6, '#fff0c0')
  },
  miele(t) {
    t.r(4, 5, 8, 9, ORO[2]).r(3, 6, 10, 7, ORO[2]).r(4, 7, 2, 5, ORO[4]).r(10, 6, 3, 7, ORO[1]).r(4, 12, 8, 2, ORO[1])
    t.r(4, 2, 8, 3, '#e35a43').r(4, 2, 8, 1, '#ff9a7a').r(3, 4, 10, 1, '#a8322e').r(6, 9, 5, 3, '#fff3d0')
  }
}
const manico = (t, x0, y0, x1, y1) => t.l(x0, y0, x1, y1, LEGNO[2], 2).l(x0, y0, x1, y1, LEGNO[4])
const ATTREZZI = {
  falce(t) {
    manico(t, 11, 13, 8, 9)
    for (let a = 0; a < 26; a++) {
      const k = 1.2 + (a / 26) * 3.7
      const s = a < 5 ? 1 : 2
      t.r(Math.round(7 + Math.cos(k) * 5), Math.round(6 + Math.sin(k) * 4.6), s, s, FERRO[a % 26 > 12 ? 4 : 2])
    }
  },
  ascia(t) { manico(t, 12, 13, 6, 3); t.poli([[6, 1], [8, 6], [3, 10], [1, 4]], FERRO[2]).l(2, 4, 3, 9, FERRO[4]).l(6, 2, 7, 5, FERRO[0]) },
  piccone(t) { manico(t, 11, 14, 7, 4); t.l(1, 6, 6, 2, FERRO[2], 2).l(7, 2, 13, 4, FERRO[2], 2).l(1, 6, 6, 2, FERRO[4]).l(7, 2, 13, 4, FERRO[3]) },
  acqua(t) {
    t.r(6, 6, 7, 8, '#4a93c4').r(6, 6, 2, 8, '#9bdcf0').r(11, 6, 2, 8, '#2d6796').r(6, 6, 7, 1, '#cdf4fb').r(6, 13, 7, 1, '#2d6796')
    t.l(6, 11, 2, 6, '#4a93c4', 2).r(0, 4, 4, 2, '#9bdcf0').l(7, 4, 11, 4, FERRO[1]).l(12, 5, 14, 8, FERRO[1]).l(14, 9, 13, 11, FERRO[1])
  },
  cesto(t) {
    for (let a = 0; a <= 16; a++) t.p(Math.round(7.5 + Math.cos((a / 16) * Math.PI) * 5), Math.round(7 - Math.sin((a / 16) * Math.PI) * 5), LEGNO[3])
    for (let y = 7; y < 14; y++) for (let x = 2 + (y > 10 ? 1 : 0); x < 14 - (y > 10 ? 1 : 0); x++) t.p(x, y, y === 7 ? ASSE[4] : ASSE[((x >> 1) + (y >> 1)) % 2 ? 3 : 1])
  },
  zappa(t) { manico(t, 12, 14, 6, 3); t.poli([[7, 1], [8, 4], [4, 7], [2, 11], [0, 9], [2, 4]], FERRO[2]).l(1, 9, 2, 10, FERRO[4]).l(6, 2, 2, 5, FERRO[3]) },
  mano(t) {
    t.testo(2, 0, ['...##.......', '..#ff#......', '..#ff#......', '..#ff#......', '..#ff###....', '..#ff#ff##..', '..#ff#ff#f#.', '.##ff#ff#ff#', '#f#ffffffff#', '#ffffffffff#', '.#fffffffff#', '.#ffffffffs#', '..#fffffss#.', '..#ffffsss#.', '...#ssss##..', '....####....'], { '#': '#5a2a22', f: '#ffd2a0', s: '#e0a070' })
    t.gia = true
  },
  martello(t) { manico(t, 12, 14, 6, 6); t.poli([[2, 6], [8, 0], [11, 3], [5, 9]], FERRO[2]).l(2, 6, 7, 1, FERRO[4]).l(5, 8, 10, 3, FERRO[0]) }
}

function nuvola(v) {
  const t = griglia(54, 44, 27, 22)
  const c = semina(v + 20)
  const p = Array.from({ length: 9 }, (_, k) => [27 + Math.cos((k / 9) * 6.28) * 13, 20 + Math.sin((k / 9) * 6.28) * 8, 9 + c() * 3.4])
  p.push([27, 20, 14])
  const strato = (dx, dy, k, col) => p.forEach(([x, y, r]) => t.palla(x + dx, y + dy, r * k, r * k * 0.86, [col]))
  strato(0, 3, 1, '#7f92cf')
  strato(0, 1, 1, '#a9bbea')
  strato(-1, -1, 0.94, '#cfdcf8')
  strato(-1, -3, 0.8, '#e9f1fe')
  strato(-2, -5, 0.56, '#ffffff')
  return t.fine()
}

// Ruote, lame e pale: gia' girate, un disegno per ogni scatto.
const giri = (n, giro, r, f) => Array.from({ length: n }, (_, k) => {
  const t = griglia(r * 2, r * 2, r, r)
  f(t, (k / n) * giro, r)
  return t.contorno().fine()
})
const polo = (r, a, d) => [r + Math.cos(a) * d, r + Math.sin(a) * d]

export function creaSprite() {
  const S = { alberi: {}, alberelli: {}, piante: {}, edifici: {}, oggetti: {}, attrezzi: {}, vene: {} }
  const serie = (n, f) => Array.from({ length: n }, (_, v) => f(v))
  for (const k of Object.keys(CHIOME)) {
    S.alberi[k] = serie(4, (v) => albero(k, v))
    S.alberelli[k] = alberello(k)
  }
  S.erba = serie(8, erbaAlta)
  S.erbaBassa = serie(2, erbaBassa)
  S.massi = serie(3, masso)
  for (const k of ['vena_pietra', 'vena_argilla', 'vena_rame']) S.vene[k] = serie(4, (v) => vena(k, v))
  S.cristallo = cristallo()
  S.secca = serie(16, (m) => terra(m, false))
  S.bagnata = serie(16, (m) => terra(m, true))
  for (const k of Object.keys(PIANTE)) S.piante[k] = serie(4, (s) => pianta(k, s))
  for (const [k, f] of Object.entries(EDIFICI)) S.edifici[k] = edificio(f)
  S.casa = edificio(casa)
  S.grande = serie(3, grande)
  S.galline = serie(2, (t) => serie(2, (p) => gallina(t, p)))
  for (const [gruppo, dove] of [[OGGETTI, S.oggetti], [ATTREZZI, S.attrezzi]]) for (const [k, f] of Object.entries(gruppo)) {
    const t = griglia(16, 16, 8, 8)
    f(t)
    dove[k] = (t.gia ? t : t.contorno()).fine()
  }
  S.nuvole = serie(3, nuvola)
  S.ruota = giri(5, Math.PI / 4, 13, (t, a, r) => {
    for (let k = 0; k < 48; k++) t.r(...polo(r - 1, (k / 48) * 6.283, 9).map(Math.round), 2, 2, LEGNO[k % 6 ? 3 : 1])
    for (let k = 0; k < 8; k++) {
      const b = a + (k * Math.PI) / 4
      t.l(...polo(r - 0.5, b, 2), ...polo(r - 0.5, b, 9), LEGNO[2])
      t.r(...polo(r - 1, b, 10.4).map(Math.round), 2, 2, LEGNO[4])
    }
    t.palla(r, r, 2.4, 2.4, ORO)
  })
  S.lama = giri(4, Math.PI / 6, 7, (t, a, r) => {
    for (let k = 0; k < 12; k++) t.p(...polo(r - 0.5, a + (k * Math.PI) / 6, 5.4), FERRO[1])
    t.palla(r, r, 4.8, 4.8, [FERRO[2], FERRO[3], FERRO[3], FERRO[4]]).r(r - 1, r - 1, 2, 2, FERRO[0])
  })
  S.pale = giri(8, Math.PI / 2, 20, (t, a, r) => {
    for (let k = 0; k < 4; k++) {
      const b = a + (k * Math.PI) / 2
      const n = b + Math.PI / 2
      const q = (d, l) => [r + Math.cos(b) * d + Math.cos(n) * l, r + Math.sin(b) * d + Math.sin(n) * l]
      t.poli([q(5, 0), q(18, 0), q(18, 5), q(5, 4)], '#fff3d8')
      t.poli([q(15, 0), q(18, 0), q(18, 5), q(15, 5)], '#e36c3c')
      for (const d of [8, 11, 14]) t.l(...q(d, 0), ...q(d, 4), '#cfa877')
      t.l(r, r, ...q(18, 0), LEGNO[1])
    }
    t.palla(r, r, 2.6, 2.6, ORO)
  })
  S.fuoco = serie(3, (v) => {
    const t = griglia(12, 11, 6, 10)
    t.palla(6, 7.5, 5, 3.4, ['#d8392f', '#f0642c']).poli([[2, 7], [3 + v, 1 + (v % 2)], [6, 5], [8 - v, 0], [10, 7]], '#f0642c').palla(6, 8, 3.4, 2.6, ['#ffb52e']).poli([[4, 8], [5 + (v % 2), 3], [8, 8]], '#ffb52e').palla(6, 9, 2, 1.5, ['#fff3a8'])
    return t.fine()
  })
  const farfalla = [['x#.#x', 'xx#xx', '.x#x.'], ['.x#x.', '.x#x.', '..#..']]
  S.farfalle = serie(5, (v) => farfalla.map((f) => griglia(5, 3, 2, 2).testo(0, 0, f, { x: FIORI[v][0], '#': '#4a2a30' }).fine()))
  S.ape = serie(2, (v) => griglia(5, 5, 2, 2).testo(0, 0, [v ? '.ww..' : 'ww...', '.kyk.', 'ykyk.'], { w: '#ffffff', k: '#4a2412', y: '#ffc93d' }).fine())
  S.goccia = griglia(9, 11, 4, 10).testo(2, 2, ['..b..', '.bbb.', '.cbb.', 'cbbbb', 'cbbbb', '.bbb.'], { b: '#3f9fe0', c: '#c8f2fa' }).contorno('#1f4a80').fine()
  S.brilla = serie(3, (v) => {
    const t = griglia(7, 7, 3, 3)
    for (let k = 0; k <= v + 1; k++) t.p(3 + k, 3, '#fffbe0').p(3 - k, 3, '#fffbe0').p(3, 3 + k, '#fffbe0').p(3, 3 - k, '#fffbe0')
    return t.fine()
  })
  S.folletto = serie(2, (v) => griglia(17, 15, 8, 7).testo(0, 0, [
    '......#ggg#......', '.....#gGGGg#.....', v ? '.ww.#gGGGGGg#.ww.' : '....#gGGGGGg#....', v ? 'wwww#fffffff#wwww' : '....#fffffff#....', '.www#fkfffkf#www.', v ? '..ww#fkfffkf#ww..' : 'wwww#fkfffkf#wwww', v ? '....#rffmffr#....' : 'www.#rffmffr#.www', '.....#fffff#.....', '......#f#f#......'
  ], { '#': '#6a3a1c', g: '#4da23f', G: '#a0d850', f: '#ffd65c', k: '#4a2412', r: '#ff9a6b', m: '#c74a30', w: '#e8fbff' }).fine())
  // il fumetto delle macchine, col posto per un oggetto dentro
  S.fumetti = serie(2, (v) => {
    const t = griglia(22, 25, 11, 25)
    const [o, f] = v ? ['#8a7466', '#d9cbb4'] : ['#84451f', '#fff3d0']
    t.r(1, 0, 20, 21, o).r(0, 1, 22, 19, o).r(2, 1, 18, 19, f).r(1, 2, 20, 17, f).r(2, 1, 18, 1, v ? f : '#ffffff')
    t.r(8, 20, 6, 1, f).r(8, 21, 6, 1, o).r(9, 21, 4, 1, f).r(9, 22, 4, 1, o).r(10, 22, 2, 1, f).r(10, 23, 2, 1, o)
    return t.fine()
  })
  const CIFRE = ['111101101101111', '010110010010111', '111001111100111', '111001011001111', '101101111001001', '111100111001111', '111100111101111', '111001010010010', '111101111101111', '111101111001111']
  S.cifre = CIFRE.map((c) => {
    const t = griglia(5, 7, 0, 7)
    ;[...c].forEach((k, i) => k === '1' && t.p(1 + (i % 3), 1 + Math.floor(i / 3), '#ffffff'))
    return t.contorno('#4a1f12').fine()
  })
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
  g.drawImage(s.c, x0, y0, l, a, Math.floor((lato - l) / 2) * k, Math.floor(lato - a) * k, l * k, a * k)
  return c.toDataURL()
}
