// Granelli, cose che volano nel paniere, scritte. Tutto da elenchi gia' pronti.

import aspetto from '../../config/aspetto.json'
import { copia } from './sprite.js'

const L = aspetto.limiti
const T = Math.PI * 2
const riempi = (n) => Array.from({ length: n }, () => ({ vivo: false }))
const caso = (a, b) => a + Math.random() * (b - a)

export function creaEffetti() {
  const granelli = riempi(L.granelli)
  const voli = riempi(L.voli)
  const scritte = riempi(L.scritte)
  let g0 = 0
  let v0 = 0
  let s0 = 0
  const E = {}

  E.granello = (x, y, o) => {
    const p = granelli[(g0 = (g0 + 1) % L.granelli)]
    p.vivo = true
    p.x = x
    p.y = y
    p.vx = o.vx || 0
    p.vy = o.vy || 0
    p.peso = o.peso || 0
    p.t = 0
    p.s = o.s || 0.6
    p.r = o.r || 3
    p.col = o.col
    p.forma = o.forma || 'tondo'
    p.giro = Math.random() * T
    p.vgiro = caso(-6, 6)
    p.freno = o.freno || 0
  }
  E.spruzzo = (x, y, n, colori, forma, forza = 90, peso = 260) => {
    for (let k = 0; k < n; k++) {
      const a = caso(-Math.PI, 0)
      const v = caso(0.35, 1) * forza
      E.granello(x + caso(-8, 8), y + caso(-6, 6), { vx: Math.cos(a) * v, vy: Math.sin(a) * v, peso, s: caso(0.4, 0.8), r: caso(2, 4), col: colori[(Math.random() * colori.length) | 0], forma, freno: 1.5 })
    }
  }
  E.anello = (x, y, r, col) => E.granello(x, y, { s: 0.45, r, col, forma: 'anello' })
  E.fumo = (x, y) => E.granello(x, y, { vx: caso(2, 9), vy: caso(-20, -13), s: 2.4, r: caso(4, 7), col: '#ffffff', forma: 'fumo' })
  // sx, sy: dove parte, in pixel dello schermo
  E.vola = (sprite, sx, sy, meta, ritardo, arrivo) => {
    const p = voli[(v0 = (v0 + 1) % L.voli)]
    Object.assign(p, { vivo: true, sprite, x: sx, y: sy, meta, t: -ritardo, arrivo, curva: caso(-60, 60) })
  }
  E.scrivi = (x, y, testo, col, grande) => {
    const p = scritte[(s0 = (s0 + 1) % L.scritte)]
    Object.assign(p, { vivo: true, x, y, testo, col, grande, t: 0 })
  }

  E.avanza = (dt) => {
    for (const p of granelli) {
      if (!p.vivo) continue
      p.t += dt
      if (p.t >= p.s) {
        p.vivo = false
        continue
      }
      const f = 1 - p.freno * dt
      p.vx *= f
      p.vy = p.vy * f + p.peso * dt
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.giro += p.vgiro * dt
    }
    for (const p of voli) {
      if (!p.vivo) continue
      p.t += dt
      if (p.t >= 0.55) {
        p.vivo = false
        p.arrivo?.()
      }
    }
    for (const p of scritte) if (p.vivo && (p.t += dt) > 1.1) p.vivo = false
  }

  E.disegnaMondo = (g) => {
    for (const p of granelli) {
      if (!p.vivo) continue
      const k = p.t / p.s
      g.globalAlpha = p.forma === 'fumo' ? 0.45 * (1 - k) : Math.min(1, (1 - k) * 2)
      g.fillStyle = p.col
      if (p.forma === 'anello') {
        g.strokeStyle = p.col
        g.lineWidth = 4 * (1 - k)
        g.beginPath()
        g.arc(p.x, p.y, p.r * (0.3 + 0.7 * k), 0, T)
        g.stroke()
      } else if (p.forma === 'foglia') {
        g.beginPath()
        g.ellipse(p.x, p.y, p.r * 1.5, p.r * 0.8, p.giro, 0, T)
        g.fill()
      } else if (p.forma === 'stella') {
        const r = p.r * (1 - k) * 1.5
        g.beginPath()
        for (let j = 0; j < 8; j++) {
          const a = (j * T) / 8 + p.giro * 0.2
          const q = j % 2 ? r * 0.35 : r
          g.lineTo(p.x + Math.cos(a) * q, p.y + Math.sin(a) * q)
        }
        g.fill()
      } else {
        g.beginPath()
        g.arc(p.x, p.y, p.forma === 'fumo' ? p.r * (1 + k * 1.6) : p.r * (1 - k * 0.5), 0, T)
        g.fill()
      }
    }
    g.globalAlpha = 1
  }
  E.disegnaSopra = (g, z, versoSchermo) => {
    for (const p of voli) {
      if (!p.vivo || p.t < 0) continue
      const k = p.t / 0.55
      const e = k * k * (3 - 2 * k)
      const m = p.meta()
      const x = p.x + (m.x - p.x) * e + p.curva * Math.sin(k * Math.PI)
      const y = p.y + (m.y - p.y) * e - 50 * Math.sin(k * Math.PI)
      copia(g, p.sprite, x, y, 1.15 - 0.4 * k)
    }
    g.textAlign = 'center'
    g.lineJoin = 'round'
    for (const p of scritte) {
      if (!p.vivo) continue
      const q = versoSchermo(p.x, p.y)
      const su = Math.min(1, p.t * 7)
      g.globalAlpha = Math.min(1, (1.1 - p.t) * 3)
      g.font = '800 ' + Math.round((p.grande ? 27 : 17) * (0.6 + 0.4 * su)) + 'px "Baloo 2"'
      g.lineWidth = 5
      g.strokeStyle = 'rgba(74,44,32,.75)'
      g.strokeText(p.testo, q.x, q.y - 22 * z - p.t * 26)
      g.fillStyle = p.col
      g.fillText(p.testo, q.x, q.y - 22 * z - p.t * 26)
    }
    g.globalAlpha = 1
  }
  return E
}
