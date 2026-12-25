// La scena. Il fondo (prato, montagna, strade, bosco velato) si dipinge una
// volta e si copia finche' la mappa non cambia. Il resto si disegna dall'alto
// in basso, cosi' chi sta davanti copre.

import { valle, natura, animali, edifici, paese, persone, LARGA, ALTA, CELLA as C, indice, colonna, riga } from './config.js'
import aspetto from '../../config/aspetto.json'
import * as P from './partita.js'
import * as A from './animali.js'
import * as M from './mercato.js'
import { creaSprite, PRATO } from './sprite.js'
import { copia, rumore, PX } from './pixel.js'

const Q = C / PX
export const W = LARGA * C
export const H = ALTA * C
const righe = (k) => valle.mappa.map((r, i) => [r, i]).filter(([r]) => r[0] === k).map(([, i]) => i)
const [MONTE, STRADA, PAESE] = ['^', '=', ','].map(righe)
const rgba = (col, a) => 'rgba(' + [1, 3, 5].map((k) => parseInt(col.slice(k, k + 2), 16)).join() + ',' + a + ')'

export function creaScena() {
  const S = creaSprite()
  const scena = { S }
  const piccola = document.createElement('canvas')
  const fondo = document.createElement('canvas')
  fondo.width = LARGA * Q
  fondo.height = ALTA * Q
  let fatto = -1
  let di = null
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
  const tinta = (g, x, y, w, h, col, a = 1) => {
    g.globalAlpha = a
    g.fillStyle = col
    g.fillRect(Math.round(x / PX) * PX, Math.round(y / PX) * PX, w, h)
    g.globalAlpha = 1
  }

  // ---------------------------------------------------------------- il fondo
  function dipingi(p) {
    const g = fondo.getContext('2d')
    const l = fondo.width
    const barra = (x, y, w, h, col) => {
      g.fillStyle = col
      g.fillRect(x, y, w, h)
    }
    // la terra battuta, coi bordi mangiati dall'erba
    const sentiero = (x, y, w, h) => {
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const d = Math.min(w > h ? j : i, w > h ? h - 1 - j : w - 1 - i)
        if (d === 0 && rumore((x + i) >> 1, (y + j) >> 1) > 0.5) continue
        const n = rumore((x + i) >> 1, y + j)
        barra(x + i, y + j, 1, 1, d <= 1 ? '#c9a874' : n > 0.95 ? '#c9a874' : n < 0.04 ? '#efd9a8' : '#dfc08c')
      }
    }
    barra(0, 0, l, fondo.height, PRATO.base)
    for (let r = MONTE.length; r < ALTA; r++) for (let c = 0; c < LARGA; c++) {
      const n = rumore(c + 3, r + 8)
      if (n < 0.86 || STRADA.includes(r)) continue
      const [x, y] = [c * Q + 3 + Math.floor(n * 7), r * Q + 7]
      for (const [a, b, q] of [[0, 0, 3], [3, -1, 4], [6, 0, 3]]) barra(x + a, y + b, 1, q, PRATO.ciuffo)
      barra(x + 3, y - 1, 1, 1, PRATO.punta)
    }
    // la montagna in cima alla valle
    for (let x = 0; x < l; x++) {
      const a = MONTE.length * Q - 9 + Math.floor(Math.sin(x * 0.07) * 5 + Math.sin(x * 0.23) * 3)
      for (let y = 0; y < a; y++) {
        const f = Math.sin(x * 0.09 + y * 0.11) + Math.sin(x * 0.19 - y * 0.05)
        barra(x, y, 1, 1, y > a - 2 ? '#3d3648' : y > a - 5 ? '#5a5264' : y > a - 16 ? ((x + (y >> 1)) % 13 === 0 ? '#5a5264' : '#756c7a') : y > a - 18 ? '#c3bbb0' : f > 1 ? '#a8a09c' : '#988f92')
      }
    }
    // la strada, il sentiero di casa, la piazza del mercato
    sentiero(0, STRADA[0] * Q + 3, l, STRADA.length * Q - 6)
    const casa = P.trova(p, 'casa')
    const cass = P.trova(p, 'cassetta')
    const [kx, ky] = [colonna(casa) * Q + 27, riga(casa) * Q + 46]
    const cy = riga(cass) * Q + 4
    sentiero(kx, ky, 11, cy - ky + 11)
    sentiero(kx, cy, colonna(cass) * Q - kx + 8, 11)
    sentiero(colonna(cass) * Q + 9, cy + 4, 14, STRADA[0] * Q - cy + 2)
    const [mx, my] = M.STRADA[0]
    sentiero(mx * Q - 8, STRADA.at(-1) * Q + 10, 15, (my - STRADA.at(-1)) * Q - 6)
    sentiero(4, my * Q - 2, mx * Q + 8, 14)
    // i terreni degli altri: bosco piu' scuro
    for (const t of valle.lotti) if (!p.lotti.includes(t.id)) {
      barra(t.da[0] * Q, t.da[1] * Q, (t.a[0] - t.da[0] + 1) * Q, (t.a[1] - t.da[1] + 1) * Q, rgba(PRATO.bosco, 0.34))
    }
    // le canalette del pozzo
    for (const i of p.case) if (p.celle[i].id === 'pozzo') {
      const q = edifici.pozzo.raggio
      const [x, y] = [colonna(i) * Q + 8, riga(i) * Q + 8]
      const n = q * Q + 7
      for (const [a, b, w, h] of [[-n, -1, n * 2, 3], [-1, -n, 3, n * 2]]) barra(x + a - 1, y + b - 1, w + 2, h + 2, '#8c7a5c')
      for (const [a, b, w, h] of [[-n, -1, n * 2, 3], [-1, -n, 3, n * 2]]) barra(x + a, y + b, w, h, '#4a9fd8')
    }
    // il pascolo: prato piu' chiaro
    for (const i of p.case) if (p.celle[i].erba) barra(colonna(i) * Q + 1, riga(i) * Q + 6, p.celle[i].w * Q - 2, p.celle[i].h * Q - 8, '#9fce74')
    fatto = p.disegno
    di = p
  }

  // I terreni che si possono comprare adesso: gioco.js ci scrive il prezzo.
  scena.cartelli = (p) => (P.ha(p, 'terreni') ? valle.lotti.filter((l) => !p.lotti.includes(l.id) && P.confina(p, l)).map((l) => ({ ...l, x: ((l.da[0] + l.a[0] + 1) / 2) * C, y: ((l.da[1] + l.a[1] + 1) / 2) * C })) : [])
  scena.monte = { x: W / 2, y: MONTE.length * C * 0.45 }

  // ---------------------------------------------------------------- la scena
  scena.disegna = (grande, m, effetti) => {
    const { p, cam, vw, vh, dpr, t, mano } = m
    if (fatto !== p.disegno || di !== p) dipingi(p)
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
    tinta(g, cx, cy, pw * PX, ph * PX, cy < 0 ? '#988f92' : PRATO.base)
    if (cy < 0) tinta(g, cx, 0, pw * PX, ph * PX, PRATO.base)
    g.drawImage(fondo, 0, 0, W, H)
    const c0 = Math.max(0, Math.floor(cam.x / C) - 1)
    const c1 = Math.min(LARGA - 1, Math.ceil((cam.x + vw / z) / C))
    const r0 = Math.max(0, Math.floor(cam.y / C) - 1)
    const r1 = Math.min(ALTA - 1, Math.ceil((cam.y + vh / z) / C) + 2)
    const vede = (x, y, k = 2) => x > (c0 - k) * C && x < (c1 + k) * C && y > (r0 - k) * C && y < (r1 + k) * C

    const cose = []
    const sopra = []
    const detti = new Set()
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
      const i = indice(c, r)
      const o = p.celle[i]
      if (!o) continue
      const x = (c + 0.5) * C
      const y = (r + 1) * C
      const zolla = P.zollaIn(p, i)
      if (zolla) {
        const lati = [[0, -1], [1, 0], [0, 1], [-1, 0]].reduce((n, [a, b], k) => n | (P.zollaIn(p, indice(c + a, r + b)) ? 1 << k : 0), 0)
        copia(g, S.terra[!zolla.zappata ? 'dura' : zolla.acqua || (zolla.seme && p.bagna.has(i)) ? 'bagnata' : 'secca'][lati], x, y)
        if (zolla.conc) for (const [a, b] of [[-15, -12], [9, -30], [15, -9], [-6, -36]]) tinta(g, x + a, y + b, PX * 2, PX, '#3f2a20')
        if (!zolla.seme) continue
        const s = zolla.cresce >= 1 ? 3 : zolla.cresce > 0.6 ? 2 : zolla.cresce > 0.25 ? 1 : 0
        cose.push([y - 4, () => metti(g, S.piante[zolla.seme][s], x, y - 6, i)])
        // una goccia sola ogni gruppo di zolle assetate, non una per pianta
        const sete = (j) => P.assetato(P.zollaIn(p, j)) && !p.bagna.has(j)
        if (sete(i) && !sete(i - 1) && !sete(i - LARGA)) sopra.push(() => copia(g, S.goccia, x, y - 30 + Math.round(Math.sin(t * 4)) * PX))
      } else if (o.t === 'albero') cose.push([y, () => {
        const f = natura.frutti[o.specie]
        const s = o.cresce < 1 ? (o.specie === 'rovo' ? S.alberelli.tondo[0] : (S.alberelli[o.specie] || S.alberelli.tondo)[o.cresce > 0.5 ? 1 : 0]) : f ? S.alberi[o.specie][o.frutto >= 1 ? 1 : 0] : S.alberi[o.specie]
        metti(g, s, x, y - 3, i)
      }])
    }
    for (const i of p.case) {
      const o = p.celle[i]
      if (o.erba) pascolo(g, i, o, cose)
    }
    if (mano.tipo === 'edificio' || mano.tipo === 'sposta') quadretti(g, m, r0, r1, c0, c1)
    for (const [x, y] of p.grani) {
      tinta(g, x * C, y * C, PX * 2, PX, '#f4d06a')
      tinta(g, x * C, y * C + PX, PX, PX, '#a9762c')
    }
    for (const i of p.case) {
      const o = p.celle[i]
      const x = (colonna(i) + o.w / 2) * C
      const y = (riga(i) + o.h) * C
      if (o.zolle) {
        const f = P.fermo(p, i)
        // un fumetto solo per ogni seme che manca, non uno per campo
        if (f && !M.quantiInArrivo(p, f.id) && !detti.has(f.id) && detti.add(f.id)) sopra.push(() => fumetto(g, S.oggetti[f.id], x, y - C, t, i))
      }
      if (!o.erba && o.id !== 'campo' && vede(x, y, 5)) cose.push([y - (o.id === 'nido' ? 20 : 6), () => edificio(g, p, i, o, x, y - 6, t, sopra)])
    }
    for (const b of p.bestie) if (!A.alCoperto(p, b) || b.via) bestia(g, p, b, t, cose, sopra)
    for (const w of p.persone) cose.push([w.y * C, () => {
      const passo = w.via?.length && Math.sin(t * 14 + w.id) > 0
      copia(g, S.persone[persone.mestieri[w.mestiere].figura][w.verso], w.x * C, w.y * C - (passo ? PX : 0))
      if (w.porta) copia(g, S.oggetti[w.porta], w.x * C, w.y * C - 31 * PX)
      else if (w.t > 0 && w.fa && Math.sin(t * 16) > 0) tinta(g, (w.x + 0.35 * w.verso) * C, w.y * C - 12 * PX, PX, PX, '#ffffff')
    }])
    carovana(g, p, t, cose)
    PAESE.length && paese.case.forEach(([c, r, che, liv], k) => {
      if (p.paese < liv) return
      const [x, y] = [(c + 0.5) * C, (PAESE[0] + r + 1) * C]
      if (vede(x, y, 6)) cose.push([y, () => metti(g, S.paese[che] || S.alberi[che], x, y, 'paese' + k)])
    })
    cose.sort((a, b) => a[0] - b[0])
    for (const [, f] of cose) f()
    if (m.trascina) fantasma(g, m)
    for (const f of sopra) f()
    effetti.disegnaMondo(g)

    // la tela piccola diventa grande, a quadretti netti
    grande.setTransform(1, 0, 0, 1, 0, 0)
    grande.imageSmoothingEnabled = false
    const k = z * PX * dpr
    grande.drawImage(piccola, Math.round((cx - cam.x) * z * dpr), Math.round((cy - cam.y) * z * dpr), Math.round(pw * k), Math.round(ph * k))
    grande.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  const fumetto = (g, s, x, y, t, i) => {
    const su = Math.round(Math.sin(t * 3 + i)) * PX
    copia(g, S.fumetto, x, y + su)
    copia(g, s, x, y - 16 * PX + su)
  }
  function pascolo(g, i, o, cose) {
    const [x, y] = [colonna(i) * C, riga(i) * C]
    o.erba.forEach((e, k) => copia(g, S.erba[e >= 1 ? 3 : Math.floor(e * 3)], x + ((k % o.w) + 0.5) * C, y + (Math.floor(k / o.w) + 1) * C - PX * 2))
    for (let k = 0; k < o.w; k++) {
      cose.push([y + 18, () => copia(g, S.steccato, x + k * C, y + 14 * PX)])
      if (k) cose.push([y + o.h * C, () => copia(g, S.steccato, x + k * C, y + o.h * C - PX)])
    }
    for (let k = 0; k <= o.h * 2; k++) for (const a of [0, o.w * C - PX * 2]) cose.push([y + 18 + k * 21, () => copia(g, S.palo, x + a + PX, Math.min(y + o.h * C - PX, y + 14 * PX + k * 7.2 * PX))])
  }
  function bestia(g, p, b, t, cose, sopra) {
    const [x, y] = [b.x * C, b.y * C]
    const S0 = S.bestie[b.s]
    const s = S0[b.s === 'gallina' ? b.id % 3 && (b.id % 2 ? 1 : 2) : b.s === 'pecora' && (b.pronto || b.cresce > 0.6) ? 1 : 0] || S0[0]
    cose.push([y, () => {
      const passo = b.ferma === false && Math.sin(t * (b.fretta ? 22 : 12) + b.id) > 0
      const becca = b.ferma && !b.pronto && Math.sin(t * 2.2 + b.id * 1.7) > 0.75
      const q = scosse.get('b' + b.id)
      copia(g, s[b.verso], x + (q ? Math.sin(q.t * 45) * PX * 1.5 : 0), y - (passo ? PX : 0) + (becca ? PX : 0))
    }])
    const alto = b.s === 'gallina' ? 15 : 24
    if (b.pronto) sopra.push(() => fumetto(g, S.oggetti[animali[b.s].da], x, y - alto * PX, t, b.id))
    else if (b.sazio <= 0 && b.ferma && !b.morde && p.celle[b.casa]?.erba) sopra.push(() => fumetto(g, S.erba[3], x, y - alto * PX + 0, t, b.id))
  }
  // Chi porta la roba al mercato: davanti il pastore, dietro la bestia, poi il carro.
  function carovana(g, p, t, cose) {
    const d = M.doveMezzo(p)
    const m = p.mezzo
    const v = m.stato === 'paese' ? 1 : d.verso
    const muove = m.stato === 'va' || m.stato === 'viene'
    const y = d.y * C
    const passo = (k) => (muove && Math.sin(t * 12 + k) > 0 ? PX : 0)
    const pezzi = [[1.05, S.persone.pastore], [0, m.liv < 2 ? S.bestie.asino[m.liv + 1] : m.liv === 2 ? S.bestie.asino[0] : S.bestie.bue[0]]]
    if (m.liv === 2) pezzi.push([-1.45, S.carri.carretto])
    if (m.liv === 3) pezzi.push([-2, S.carri.carro])
    pezzi.forEach(([q, s], k) => cose.push([y + 6, () => copia(g, s[v], (d.x + q * v) * C, y + 6 - passo(k * 2))]))
  }
  function edificio(g, p, i, o, x, y, t, sopra) {
    if (o.id === 'cassetta') {
      metti(g, S.cassetta[0], x, y, i)
      const roba_ = Object.entries(p.cassetta).filter(([, n]) => n > 0).slice(0, 4)
      roba_.forEach(([id], k) => copia(g, S.oggetti[id], x + (k - (roba_.length - 1) / 2) * 7 * PX, y - 13 * PX))
      return metti(g, S.cassetta[1], x, y, i)
    }
    const gira = o.gira > 0
    const spinto = o.spinta > 0
    const uova = o.id === 'nido' ? Math.min(4, o.fuori.uovo || 0) : 0
    metti(g, o.id === 'nido' ? S.nidi[uova] : S.edifici[o.id], x, y - (gira && Math.sin(t * (spinto ? 26 : 13)) > 0.7 ? PX : 0), i)
    if (o.id === 'mulino') copia(g, S.vele[gira ? Math.floor(t * (spinto ? 14 : 7)) % 6 : 2], x, y - 54 * PX)
    if (o.id === 'setaccio') copia(g, S.oggetti[o.scelta], x, y - 24 * PX)
    if (o.id === 'casa' && scena.fuma) scena.fuma(x + 15 * PX, y - 54 * PX)
    // il livello: una stellina d'oro per ogni miglioria
    for (let k = 1; k < o.liv; k++) copia(g, S.attrezzi.stella, x + (k - o.liv / 2) * 13 * PX, y - 3 * PX)
    const f = P.fermo(p, i)
    if (f && (f.pieno || !('fermo' in o) || o.fermo > aspetto.fumetto_dopo_s)) sopra.push(() => fumetto(g, S.oggetti[f.id], x, y - (o.id === 'nido' ? 12 : 42) * PX, t, i))
  }
  // Mentre si costruisce si vede la griglia: una crocetta a ogni angolo libero.
  function quadretti(g, m, r0, r1, c0, c1) {
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
      const i = indice(c, r)
      if (!P.prato(i) || !P.aperta(m.p, i)) continue
      const [x, y] = [c * C, r * C]
      tinta(g, x - PX, y, PX * 3, PX, '#ffffff', 0.6)
      tinta(g, x, y - PX, PX, PX * 3, '#ffffff', 0.6)
      if (P.cosaIn(m.p, i)?.t === 'edificio' && P.ancora(m.p, i) !== m.mano.i) tinta(g, x + PX, y + PX, C - PX, C - PX, '#e0483a', 0.28)
    }
  }
  function fantasma(g, m) {
    const { id, i, no } = m.trascina
    const d = edifici[id]
    const [c, r] = [colonna(i), riga(i)]
    for (let b = 0; b < d.h; b++) for (let a = 0; a < d.w; a++) tinta(g, (c + a) * C + PX, (r + b) * C + PX, C - PX, C - PX, no ? '#e0483a' : '#ffffff', 0.62)
    if (d.raggio) for (const j of P.intorno(i, d.w, d.h, d.raggio)) tinta(g, colonna(j) * C + PX, riga(j) * C + PX, C - PX, C - PX, '#4a9fd8', 0.35)
    g.globalAlpha = 0.85
    copia(g, S.edifici[id], (c + d.w / 2) * C, (r + d.h) * C - (id === 'campo' ? 0 : 6))
    if (id === 'mulino') copia(g, S.vele[2], (c + d.w / 2) * C, (r + d.h) * C - 6 - 54 * PX)
    g.globalAlpha = 1
  }
  return scena
}
