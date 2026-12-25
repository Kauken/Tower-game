// Le tinte e i pezzi con cui sono fatti tutti i disegni.
// Ogni materiale ha cinque tinte, dallo scuro al chiaro.

import { rumore } from './pixel.js'

export const LEGNO = ['#5e2f1c', '#84451f', '#ad6529', '#cf8a3d', '#eab160']
export const ASSE = ['#7a451f', '#a2652c', '#c5873f', '#dea55a', '#f2c882']
export const PAGLIA = ['#8a5a1c', '#b98127', '#dfa935', '#f5cc55', '#ffe88a']
export const TEGOLA = ['#6d1f2a', '#9c2f2c', '#c74a30', '#e36c3c', '#f79a5c']
export const ARDESIA = ['#22365f', '#2f5485', '#417bac', '#62a4cb', '#97d0e3']
export const VERDE = ['#1d4a3a', '#2b6b43', '#3f8f4b', '#66b355', '#a0d46b']
export const SASSO = ['#474b66', '#666d88', '#8a93a8', '#b1bac6', '#dbe0e0']
export const FERRO = ['#4b5470', '#74809c', '#a5b1c6', '#d3dce6', '#ffffff']
export const COCCIO = ['#7c3126', '#a84a32', '#cc6c45', '#e69467', '#f8c093']
export const MATTONE = ['#6f2b26', '#93402f', '#b65a3c', '#d27c52', '#e9a276']
export const INTONACO = ['#b08a66', '#d3b186', '#ead0a2', '#f8e6c2', '#fff6df']
export const ORO = ['#9a5a10', '#d08a1a', '#f5b92c', '#ffdb5c', '#fff3a8']

export const RAME = ['#5f2a20', '#944428', '#c06a36', '#e0935a', '#fccb96']
export const TELA = ['#8f7f6a', '#b8a78a', '#d8c8a6', '#eee2c4', '#fff8e4']
export const LUCE = ['#2c4a86', '#3f7fb8', '#5fb8d6', '#a4e6ea', '#f0ffff']
export const CHIOME = {
  quercia: ['#1c4438', '#285f3c', '#3e7f40', '#65a048', '#9cc35a'],
  pino: ['#123c43', '#1a574e', '#287657', '#44975c', '#7dbf6a'],
  ciliegio: ['#6e2a52', '#9c4770', '#c6708f', '#e3a1b2', '#f7d6da']
}
export const TRONCO = ['#3f2322', '#64392a', '#8a5635', '#b07a48', '#d2a062']

// Una chioma fatta di ciuffi: ogni ciuffo e' una palla ruvida, i dietro prima.
export function chioma(t, ciuffi, tinte, seme) {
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
export function tronco(t, x, base, largo, alto) {
  for (let y = base - alto; y < base; y++) {
    const giu = Math.max(0, y - base + 3)
    for (let i = -giu; i < largo + giu; i++) {
      const q = (i + giu) / (largo + 2 * giu)
      const vena = rumore(i, Math.floor(y / 3) + 9) > 0.75 ? -1 : 0
      t.p(x + i, y, TRONCO[Math.max(0, (q < 0.25 ? 3 : q < 0.6 ? 2 : 1) + vena)])
    }
  }
}

export const FOGLIA = ['#1f5a34', '#378a3a', '#5cb544', '#92d653', '#cdf27c']
// Una pietra a facce: la luce va a scatti, come se fosse tagliata.
export function pietra(t, cx, cy, rx, ry, tinte, seme) {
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
export function parete(t, x, y, w, h, c, seme = 1) {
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
export function pietre(t, x, y, w, h) {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const fila = Math.floor(j / 3)
    const q = (i + fila * 3) % 6
    t.p(x + i, y + j, SASSO[j % 3 === 2 || q === 5 ? 1 : j % 3 === 0 ? 4 : 3 - (Math.floor((i + fila * 3) / 6) % 2)])
  }
}
// Falda di tegole vista di fronte: larga in basso, stretta in cima.
export function tetto(t, x, y, w, h, rientro, c, paglia) {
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
export function finestra(t, x, y, w = 6, h = 7) {
  t.r(x - 1, y - 1, w + 2, h + 2, LEGNO[1]).r(x, y, w, h, '#5d9fd0').r(x, y, w, 2, '#a9e0f0').p(x + 1, y + 3, '#d8f6fa').p(x + 2, y + 2, '#d8f6fa')
  t.r(x + w / 2 - (w % 2 ? 0.5 : 0), y, 1, h, LEGNO[2]).r(x, y + (h >> 1), w, 1, LEGNO[2]).r(x - 1, y + h + 1, w + 2, 1, LEGNO[4])
}
export function porta(t, x, y, w, h) {
  t.r(x - 1, y - 1, w + 2, h + 1, LEGNO[0]).r(x, y, w, h, LEGNO[2])
  for (let i = 0; i < w; i += 3) t.r(x + i, y, 1, h, LEGNO[1])
  t.r(x, y, w, 1, LEGNO[3]).p(x + w - 2, y + (h >> 1), ORO[3]).r(x, y + 3, w, 1, FERRO[0])
}
