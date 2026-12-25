// Le tinte della roba piccola: cinque per materiale, dallo scuro al chiaro.

import { rumore } from './pixel.js'

export const LEGNO = ['#5e2f1c', '#84451f', '#ad6529', '#cf8a3d', '#eab160']
export const ASSE = ['#7a451f', '#a2652c', '#c5873f', '#dea55a', '#f2c882']
export const PAGLIA = ['#8a5a1c', '#b98127', '#dfa935', '#f5cc55', '#ffe88a']
export const FERRO = ['#4b5470', '#74809c', '#a5b1c6', '#d3dce6', '#ffffff']
export const INTONACO = ['#b08a66', '#d3b186', '#ead0a2', '#f8e6c2', '#fff6df']
export const ORO = ['#9a5a10', '#d08a1a', '#f5b92c', '#ffdb5c', '#fff3a8']
export const RAME = ['#5f2a20', '#944428', '#c06a36', '#e0935a', '#fccb96']
export const TELA = ['#8f7f6a', '#b8a78a', '#d8c8a6', '#eee2c4', '#fff8e4']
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
