// La scena. Il fondo (prato, strade, piazzole, nastri) si dipinge una volta e
// si copia finche' la mappa non cambia. Il resto si disegna riga per riga,
// dall'alto in basso, cosi' chi sta davanti copre.

import { valle, natura, edifici, mezzi, LARGA, ALTA, CELLA as C, indice, colonna, riga } from './config.js'
import aspetto from '../../config/aspetto.json'
import * as P from './partita.js'
import * as N from './trasporti.js'
import { creaSprite, FUMO, PRATO } from './sprite.js'
import { copia, rumore, PX } from './pixel.js'

const Q = C / PX
export const W = LARGA * C
export const H = ALTA * C
const suolo = (c, r) => valle.legenda[valle.mappa[r]?.[c]]
const fasce = ['strada', 'binari', 'pista'].map((v) => {
  const righe = valle.mappa.map((_, r) => r).filter((r) => suolo(0, r) === v)
  return { via: v, da: righe[0], n: righe.length }
})
export const fascia = (v) => fasce.find((f) => f.via === v)
const FASE = { strada: 1, binari: 4, pista: 5 }

export function creaScena() {
  const S = creaSprite()
  const scena = { S }
  const piccola = document.createElement('canvas')
  const fondo = document.createElement('canvas')
  fondo.width = LARGA * Q
  fondo.height = ALTA * Q
  let fatto = -1
  let faseFatta = 0
  const scosse = new Map()
  const nate = new Map()
  scena.scuoti = (i, forza = 1) => scosse.set(i, { t: 0, forza })
  scena.nasce = (i) => nate.set(i, 0)
  scena.avanza = (dt) => {
    for (const [i, s] of scosse) if ((s.t += dt) > 0.35) scosse.delete(i)
    for (const [i, t] of nate) t > 0.25 ? nate.delete(i) : nate.set(i, t + dt)
  }
  // Uno scossone o una nascita deformano il disegno, senza sfocarlo.
  const metti = (g, s, x, y, i) => {
    const q = scosse.get(i)
    const n = nate.get(i)
    if (q) x += Math.sin(q.t * 45) * 2 * PX * q.forza * (1 - q.t / 0.35)
    if (n === undefined) return copia(g, s, x, y)
    const k = Math.min(1, 0.4 + n * 3.2)
    g.save()
    g.translate(Math.round(x / PX) * PX, Math.round(y / PX) * PX)
    g.scale(1, k)
    g.drawImage(s.c, -s.ox, -s.oy, s.w, s.h)
    g.restore()
  }

  // ---------------------------------------------------------------- il fondo
  const rett = (g, x, y, w, h, col, bordo) => {
    g.fillStyle = bordo
    g.fillRect(x + 2, y, w - 4, h)
    g.fillRect(x, y + 2, w, h - 4)
    g.fillRect(x + 1, y + 1, w - 2, h - 2)
    g.fillStyle = col
    g.fillRect(x + 2, y + 1, w - 4, h - 2)
    g.fillRect(x + 1, y + 2, w - 2, h - 4)
  }
  function dipingi(p) {
    const g = fondo.getContext('2d')
    const l = fondo.width
    const barra = (x, y, w, h, col) => {
      g.fillStyle = col
      g.fillRect(x, y, w, h)
    }
    barra(0, 0, l, fondo.height, PRATO.base)
    for (let r = 0; r < ALTA; r++) for (let c = 0; c < LARGA; c++) if (rumore(c + 3, r + 8) > 0.88) {
      const [x, y] = [c * Q + 5, r * Q + 7]
      for (const [a, b] of [[0, 0], [1, 1], [2, 1], [3, 1], [4, 0]]) barra(x + a, y + b, 1, 1, PRATO.ciuffo)
    }
    for (const f of fasce) {
      if (FASE[f.via] > p.fase) continue
      const [y, h] = [f.da * Q, f.n * Q]
      if (f.via === 'strada') {
        barra(0, y, l, h, '#a8a192')
        barra(0, y + 1, l, h - 2, '#c9c3b4')
        for (let x = 4; x < l; x += 16) barra(x, y + h / 2 - 1, 8, 2, '#ece7da')
      } else if (f.via === 'pista') {
        barra(0, y, l, h, '#6d7480')
        barra(0, y + 1, l, h - 2, '#8d949f')
        for (let x = 2; x < l; x += 24) barra(x, y + h / 2 - 1, 13, 2, '#f3f0e4')
      } else {
        barra(0, y + 4, l, h - 8, '#cfc6b0')
        for (let x = 1; x < l; x += 6) barra(x, y + 8, 3, h - 14, '#a2734e')
        for (const k of [11, h - 11]) barra(0, y + k, l, 2, '#7f8a99')
      }
    }
    // la stradina da casa al mercato, e dal mercato alla strada
    const sabbia = '#e2cc9c'
    const m = p.case.find((i) => p.celle[i].fisso)
    const casa = p.celle.findIndex((o) => o?.t === 'casa')
    const [mx, my, kx, ky] = [colonna(m) * Q, riga(m) * Q, colonna(casa) * Q, riga(casa) * Q]
    barra(mx + 19, my + 40, 10, fasce[0].da * Q - my - 40, sabbia)
    barra(kx + 19, ky + 44, 10, my + 30 - ky - 44, sabbia)
    barra(kx + 19, my + 20, mx - kx, 10, sabbia)
    for (const i of p.case) if (edifici[p.celle[i].id].lato > 1) rett(g, colonna(i) * Q, riga(i) * Q, 3 * Q, 3 * Q, '#d9d3bf', '#bdb69f')
    // i nastri: prima si contano i lati aperti di ogni cella
    const lati = {}
    const versi = {}
    const incroci = []
    for (const n of p.nastri) n.via.forEach((i, k) => {
      const e = N.entrata(n, k)
      const u = N.uscita(p, n, k)
      const s = p.coperte[i]
      if (s.length > 1 && s[1][0] === n) return void incroci.push([i, e])
      lati[i] = (lati[i] || 0) | (1 << u) | (1 << ((e + 2) % 4))
      versi[i] = u
    })
    for (const n of p.nastri) if (n.entra) lati[n.dove] |= 1 << ((n.verso + 2) % 4)
    for (const i in lati) {
      const [x, y] = [colonna(+i) * Q, riga(+i) * Q]
      g.drawImage(S.nastri[lati[i]].c, x, y)
      if ((+colonna(+i) + riga(+i)) % 2 === 0 && p.coperte[i].length === 1) g.drawImage(S.frecce[versi[i]].c, x + 4, y + 4)
    }
    // dove due nastri si incrociano, uno passa sopra come un ponte
    for (const [i, e] of incroci) {
      const [x, y] = [colonna(i) * Q, riga(i) * Q]
      if (e % 2) {
        barra(x + 1, y, 14, 16, '#5f667b')
        barra(x + 3, y, 10, 16, '#d5d8e0')
        g.drawImage(S.frecce[e].c, x + 4, y + 4)
      } else {
        barra(x, y + 1, 16, 14, '#5f667b')
        barra(x, y + 3, 16, 10, '#d5d8e0')
        g.drawImage(S.frecce[e].c, x + 4, y + 4)
      }
    }
    // i terreni non ancora tuoi: velati, con uno steccato
    for (const t of valle.lotti) if (!p.lotti.includes(t.id)) {
      const [x, y] = [t.da[0] * Q, t.da[1] * Q]
      const [w, h] = [(t.a[0] - t.da[0] + 1) * Q, (t.a[1] - t.da[1] + 1) * Q]
      barra(x, y, w, h, 'rgba(120,150,130,.38)')
    }
    fatto = p.disegno
    faseFatta = p.fase
  }

  const vicini = (p, c, r) => [[0, -1], [1, 0], [0, 1], [-1, 0]].reduce((m, [x, y], k) => m | (c + x >= 0 && c + x < LARGA && p.celle[indice(c + x, r + y)]?.t === 'campo' ? 1 << k : 0), 0)
  const tinta = (g, x, y, w, h, col, a = 1) => {
    g.globalAlpha = a
    g.fillStyle = col
    g.fillRect(Math.round(x / PX) * PX, Math.round(y / PX) * PX, w, h)
    g.globalAlpha = 1
  }
  const cornice = (g, i, lato, col, t) => {
    const [x, y, l] = [colonna(i) * C, riga(i) * C, lato * C]
    const b = PX * (Math.sin(t * 6) > 0 ? 2 : 1)
    for (const [a, c, w, h] of [[-b, -b, l + 2 * b, b], [-b, l, l + 2 * b, b], [-b, 0, b, l], [l, 0, b, l]]) tinta(g, x + a, y + c, w, h, col)
  }
  // L'angolo dove si mette un cartello, a schermo: lo usa gioco.js per i prezzi.
  scena.cartelli = (p) => valle.lotti.filter((l) => l.prezzo && l.fase <= p.fase && !p.lotti.includes(l.id)).map((l) => ({ ...l, x: ((l.da[0] + l.a[0] + 1) / 2) * C, y: ((l.da[1] + l.a[1] + 1) / 2) * C }))

  // Dove sta un mezzo adesso. null quando e' lontano.
  scena.doveMezzo = (p, m) => {
    const d = mezzi[m.id]
    const f = fascia(d.via)
    const stessi = p.mezzi.filter((x) => x.id === m.id)
    const k = stessi.indexOf(m)
    const corsie = d.via === 'binari' ? f.n * 0.5 + 0.35 : d.via === 'pista' ? f.n * 0.5 + 0.55 : f.n * 0.5 + 0.35
    const casa = (d.via === 'strada' ? colonna(p.case.find((i) => p.celle[i].fisso)) + 1.5 : LARGA * 0.45) * C - k * S.mezzi[m.id].w * 1.12
    const y = (f.da + corsie) * C
    if (m.stato === 'fermo') return { x: casa, y, fermo: true }
    const s = m.t * d.viaggio_s
    const via = Math.min(5, d.viaggio_s * 0.4)
    if (s < via) {
      const q = s / via
      const alto = d.via === 'pista' ? Math.max(0, q - 0.55) ** 1.6 * 700 : 0
      return { x: casa + q * q * (W + 400 - casa), y: y - alto, alto }
    }
    const torna = d.viaggio_s - s
    if (torna < via) {
      const q = torna / via
      const alto = d.via === 'pista' ? Math.max(0, q - 0.55) ** 1.6 * 700 : 0
      return { x: casa - q * q * (casa + 400), y: y - alto, alto }
    }
    return null
  }

  // ---------------------------------------------------------------- la scena
  scena.disegna = (grande, m, effetti) => {
    const { p, cam, vw, vh, dpr, t, mano } = m
    if (fatto !== p.disegno || faseFatta !== p.fase) dipingi(p)
    const z = cam.z
    // l'angolo in alto a sinistra cade sempre su un pixel intero
    const cx = Math.floor(cam.x / PX) * PX
    const cy = Math.floor(cam.y / PX) * PX
    const pw = Math.ceil(vw / z / PX) + 2
    const ph = Math.ceil(vh / z / PX) + 2
    if (piccola.width !== pw || piccola.height !== ph) {
      piccola.width = pw
      piccola.height = ph
    }
    const g = piccola.getContext('2d')
    g.setTransform(1 / PX, 0, 0, 1 / PX, -cx / PX, -cy / PX)
    g.imageSmoothingEnabled = false
    g.globalAlpha = 1
    tinta(g, cx, cy, pw * PX, ph * PX, PRATO.base)
    g.drawImage(fondo, 0, 0, W, H)
    const c0 = Math.max(0, Math.floor(cam.x / C) - 1)
    const c1 = Math.min(LARGA - 1, Math.ceil((cam.x + vw / z) / C))
    const r0 = Math.max(0, Math.floor(cam.y / C) - 1)
    const r1 = Math.min(ALTA - 1, Math.ceil((cam.y + vh / z) / C) + 2)
    const vede = (x, y, m = 2) => x > (c0 - m) * C && x < (c1 + m) * C && y > (r0 - m) * C && y < (r1 + m) * C

    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
      const i = indice(c, r)
      const o = p.celle[i]
      if (o?.t === 'campo') copia(g, (o.acqua ? S.bagnata : S.secca)[vicini(p, c, r)], (c + 0.5) * C, (r + 1) * C)
    }
    if (mano.tipo === 'edificio' || mano.tipo === 'sposta') suggerisci(g, m, r0, r1, c0, c1)
    for (const n of p.nastri) for (const [id, pos] of n.roba) {
      const [x, y] = N.dove(p, n, pos)
      if (vede(x * C, y * C, 0)) copia(g, S.oggetti[id], x * C, y * C - PX * 2)
    }
    if (m.filo) filo(g, m)

    // tutto quello che sta in piedi, in ordine di piede
    const cose = []
    const sopra = []
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
      const i = indice(c, r)
      const o = p.celle[i]
      const x = (c + 0.5) * C
      const y = (r + 1) * C
      if (!o) continue
      if (o.t === 'campo' && o.seme) {
        const s = o.cresce >= 1 ? 3 : o.cresce > 0.6 ? 2 : o.cresce > 0.25 ? 1 : 0
        cose.push([y - 4, () => metti(g, S.piante[o.seme][s], x, y - 6, i)])
        // una goccia sola ogni gruppo di campi assetati, non una per pianta
        if (P.assetato(o) && !P.assetato(p.celle[i - 1]) && !(r && P.assetato(p.celle[i - LARGA]))) sopra.push(() => copia(g, S.goccia, x, y - 30 + Math.round(Math.sin(t * 4)) * PX))
      } else if (o.t === 'albero') cose.push([y, () => metti(g, o.cresce >= 1 ? S.alberi[o.specie] : S.alberelli[o.specie][o.cresce > 0.5 ? 1 : 0], x, y - 3, i)])
      else if (o.t === 'vena') cose.push([y, () => metti(g, S.vena, x, y - 3, i)])
    }
    for (const i of p.case) {
      const o = p.celle[i]
      const x = (colonna(i) + o.lato / 2) * C
      const y = (riga(i) + o.lato) * C
      if (vede(x, y, 4)) cose.push([y, () => edificio(g, p, i, o, x, y - 6, t, sopra)])
      const passo = edifici[o.id].passo_s
      if (passo) {
        const v = P.giroDelTrattore(p, i)
        const [a, b] = [v[o.passo % v.length], v[(o.passo + 1) % v.length]]
        const k = Math.min(1, o.avanti)
        const vicine = Math.abs(colonna(a) - colonna(b)) + Math.abs(riga(a) - riga(b)) < 9
        const px = (colonna(a) + (vicine ? (colonna(b) - colonna(a)) * k : 0) + 0.5) * C
        const py = (riga(a) + (vicine ? (riga(b) - riga(a)) * k : 0) + 1) * C
        const dx = colonna(b) - colonna(a)
        const s = S.piccoli[o.id]
        cose.push([py + 1, () => {
          if (dx < 0) specchia(g, s.lato, px, py - 3)
          else copia(g, dx > 0 ? s.lato : riga(b) > riga(a) ? s.giu : s.su, px, py - 3 - (Math.sin(t * 20) > 0.6 ? PX : 0))
        }])
      }
    }
    const casa = p.celle.findIndex((o) => o?.t === 'casa')
    cose.push([(riga(casa) + 3) * C, () => metti(g, S.edifici.casa, (colonna(casa) + 1.5) * C, (riga(casa) + 3) * C - 6, casa)])
    for (const x of p.mezzi) {
      const d = scena.doveMezzo(p, x)
      if (!d) continue
      const y = d.y - (!d.fermo && !d.alto && Math.sin(t * 18) > 0.5 ? PX : 0)
      cose.push([d.alto ? 1e6 : d.y, () => {
        if (d.alto) tinta(g, d.x - 60, d.y + d.alto - 6, 120, 9, '#33413f', 0.18)
        copia(g, S.mezzi[x.id], d.x, y)
      }])
    }
    cose.sort((a, b) => a[0] - b[0])
    for (const [, f] of cose) f()
    if (m.trascina) {
      const { id, i, no } = m.trascina
      const l = edifici[id].lato
      const [x, y] = [(colonna(i) + l / 2) * C, (riga(i) + l) * C]
      tinta(g, colonna(i) * C, riga(i) * C, l * C, l * C, no ? '#cf4a3c' : '#ffffff', 0.45)
      if (edifici[id].raggio) {
        const q = edifici[id].raggio
        tinta(g, (colonna(i) - q) * C, (riga(i) - q) * C, (l + 2 * q) * C, (l + 2 * q) * C, id === 'irrigatore' ? '#4a9fd8' : '#fff6dc', 0.28)
      }
      g.globalAlpha = 0.85
      copia(g, S.edifici[id], x, y - 6)
      g.globalAlpha = 1
    }
    for (const f of sopra) f()
    effetti.disegnaMondo(g)

    // la tela piccola diventa grande, a quadretti netti
    grande.setTransform(1, 0, 0, 1, 0, 0)
    grande.imageSmoothingEnabled = false
    const k = z * PX * dpr
    grande.drawImage(piccola, Math.round((cx - cam.x) * z * dpr), Math.round((cy - cam.y) * z * dpr), Math.round(pw * k), Math.round(ph * k))
    grande.setTransform(dpr, 0, 0, dpr, 0, 0)
  }
  const specchia = (g, s, x, y) => {
    g.save()
    g.translate(Math.round(x / PX) * PX, Math.round(y / PX) * PX)
    g.scale(-1, 1)
    g.drawImage(s.c, -s.ox, -s.oy, s.w, s.h)
    g.restore()
  }
  function edificio(g, p, i, o, x, y, t, sopra) {
    const S0 = S.edifici[o.fisso && p.fase < 3 ? 'mercato' : o.id]
    const gira = o.gira > 0
    const spinto = o.spinta > 0
    metti(g, S0, x, y - (gira && Math.sin(t * (spinto ? 26 : 13)) > 0.7 ? PX : 0), i)
    if (o.id === 'mulino') copia(g, S.pale[gira ? Math.floor(t * (spinto ? 14 : 7)) % 6 : 2], x, y - 40 * PX)
    if (o.id === 'trattore') copia(g, S.oggetti[o.seme], x, y - 11 * PX)
    if (o.id === 'trivella' && gira) tinta(g, x - PX * 3, y - (30 - ((t * 24) % 18)) * PX, PX * 7, PX * 3, '#f0b07c')
    // il livello: un pallino d'oro per ogni miglioria
    for (let k = 1; k < (o.liv || 1); k++) {
      tinta(g, x + ((k - o.liv / 2) * 6 - 2) * PX, y - 26 * PX, PX * 4, PX * 4, '#33413f')
      tinta(g, x + ((k - o.liv / 2) * 6 - 1) * PX, y - 25 * PX, PX * 2, PX * 2, '#ffdb5c')
    }
    if (gira && FUMO[o.id]) scena.fuma?.(i, FUMO[o.id].map(([a, b]) => [x + a * PX, y + b * PX]))
    const f = P.fermo(p, i)
    if (f && !f.muto && (f.pieno || o.fermo > aspetto.fumetto_dopo_s)) sopra.push(() => {
      const su = Math.round(Math.sin(t * 3 + i)) * PX
      copia(g, S.fumetto, x, y - 40 * PX + su)
      copia(g, S.oggetti[f.id], x, y - 55 * PX + su)
    })
  }
  // Mentre si sceglie dove costruire: si velano i posti dove non si puo'.
  function suggerisci(g, m, r0, r1, c0, c1) {
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
      const o = P.cosaIn(m.p, indice(c, r))
      if (!P.aperta(m.p, indice(c, r)) || o?.lato) continue
      if ((c + r) % 2 === 0 && !o) tinta(g, (c + 0.5) * C - PX, (r + 0.5) * C - PX, PX * 2, PX * 2, '#ffffff', 0.5)
    }
  }
  // Il nastro che si sta tirando col dito.
  function filo(g, m) {
    const { p, filo: f, t } = m
    cornice(g, f.da, p.celle[f.da].lato, '#ffdb5c', t)
    for (const i of f.buone) if (i !== f.a) cornice(g, i, p.celle[i].lato, '#ffffff', 0)
    if (f.a >= 0) cornice(g, f.a, p.celle[f.a].lato, f.no ? '#cf4a3c' : '#5da35a', t)
    f.via?.forEach((i, k) => {
      const [x, y] = [colonna(i) * C, riga(i) * C]
      tinta(g, x + 2 * PX, y + 2 * PX, 12 * PX, 12 * PX, '#ffdb5c', 0.55 + 0.3 * Math.sin(t * 8 - k))
    })
  }
  scena.cornice = cornice
  return scena
}
