// Le bestie. Ognuna ha una casa (nido, pollaio, pascolo, stalla), una fame e
// qualcosa che cresce: l'uovo, la lana, il latte. Senza cibo rallentano, mai
// peggio di cosi'. Nella stalla stanno al coperto e non si vedono girare.

import { animali, edifici, colonna, riga, indice, LARGA } from './config.js'
import * as P from './partita.js'

const caso = (a, b) => a + Math.random() * (b - a)
export const nuova = (p, s, casa, x, y) => ({ id: p.prossimo++, s, casa, x, y, tx: x, ty: y, sazio: 0, cresce: 0, pronto: false, colpi: 0, attesa: 1, verso: 1, ...(casa < 0 ? { selvatica: true, fiducia: 0 } : {}) })
export const quante = (p, s) => p.bestie.filter((b) => b.s === s && !b.selvatica).length
const ospiti = (p, i) => p.bestie.filter((b) => b.casa === i).length + [...p.arrivi, ...p.mezzo.porta].filter((a) => a.casa === i).length
// Prima gli edifici migliori: la stalla, poi il pascolo; il pollaio, poi il nido.
const case_ = (p, s, tranne) => p.case.filter((i) => i !== tranne && !p.celle[i].chiuso && edifici[p.celle[i].id].bestie?.includes(s)).sort((a, b) => edifici[p.celle[b].id].posti - edifici[p.celle[a].id].posti)
export const postiLiberi = (p, s, tranne) => case_(p, s, tranne).reduce((n, i) => n + P.posti(p.celle[i]) - ospiti(p, i), 0)
export const casaPer = (p, s) => case_(p, s).find((i) => ospiti(p, i) < P.posti(p.celle[i])) ?? -1
export const alCoperto = (p, b) => p.celle[b.casa]?.id === 'stalla'

// Un punto a caso dove puo' stare, dentro la sua casa o li' intorno.
function punto(p, b) {
  const o = p.celle[b.casa]
  if (!o) return [b.x + caso(-1.5, 1.5), b.y + caso(-1, 1)]
  const [c, r] = [colonna(b.casa), riga(b.casa)]
  if (o.erba) return [caso(c + 0.7, c + o.w - 0.7), caso(r + 1, r + o.h - 0.25)]
  for (let k = 0; k < 12; k++) {
    const x = caso(c - 2, c + o.w + 2)
    const y = caso(r - 0.5, r + o.h + 1.8)
    if (calpestabile(p, x, y)) return [x, y]
  }
  return [c + o.w / 2, r + o.h + 0.5]
}
const calpestabile = (p, x, y) => {
  const i = indice(Math.floor(x), Math.floor(y))
  return x > 0 && x < LARGA && P.libera(p, i)
}
export function assegna(p, b, casa) {
  b.casa = casa
  ritorna(p, b)
}
export function ritorna(p, b) {
  ;[b.tx, b.ty] = punto(p, b)
  b.pronto = false
  b.attesa = 3
  b.fretta = true
}
// Finito un edificio piu' capiente, le bestie di quelli piccoli ci si trasferiscono.
export function trasloca(p, i) {
  const d = edifici[p.celle[i].id]
  let n = 0
  for (const b of p.bestie) {
    if (b.selvatica || !d.bestie.includes(b.s) || b.casa === i || edifici[p.celle[b.casa].id].posti >= d.posti || ospiti(p, i) >= P.posti(p.celle[i])) continue
    assegna(p, b, i)
    n++
  }
  if (n) P.racconta(p, 'nota', { testo: n > 1 ? 'Le bestie si trasferiscono qui' : 'Si trasferisce qui', buona: true })
}

// ------------------------------------------------------------- col dito
export function bestiaIn(p, x, y) {
  let scelta = null
  let d0 = 0.95
  for (const b of p.bestie) {
    if (alCoperto(p, b)) continue
    const d = Math.hypot(b.x - x, b.y - 0.45 - y) - (b.pronto ? 0.25 : 0)
    if (d < d0) [d0, scelta] = [d, b]
  }
  // le galline di casa non si toccano: il dito cerca il nido
  return scelta && scelta.s === 'gallina' && !scelta.selvatica ? null : scelta
}
export const siSparge = (p, x, y) => {
  const i = indice(Math.floor(x), Math.floor(y))
  const o = P.cosaIn(p, i)
  return P.aperta(p, i) && (!o || o.t === 'albero' || ['nido', 'campo'].includes(o.id))
}
export function spargi(p, x, y) {
  if (!siSparge(p, x, y)) return false
  if (P.quanti(p, 'becchime') < 1) return P.no(p, 'Il becchime è finito: lo trovi alla bottega')
  if (p.grani.length > 60) return P.no(p, 'C\'è già becchime dappertutto')
  p.roba.becchime--
  p.grani.push([x, y])
  P.racconta(p, 'sparso', { x, y })
  return true
}
// La bestia va dove sta il dito, senza uscire dallo steccato.
export function guida(p, b, x, y) {
  const o = p.celle[b.casa]
  if (!o?.erba) return false
  const [c, r] = [colonna(b.casa), riga(b.casa)]
  b.tx = Math.max(c + 0.7, Math.min(c + o.w - 0.7, x))
  b.ty = Math.max(r + 0.9, Math.min(r + o.h - 0.25, y))
  b.attesa = 5
  b.fretta = true
  return true
}
// Un colpo di forbici, o una stretta alla mammella.
export function raccogli(p, b) {
  const d = animali[b.s]
  if (!b.pronto) return false
  if (P.spazio(p, d.da) < d.quanti) return P.no(p, 'In casa non c\'è più posto: porta qualcosa al mercato')
  b.colpi++
  P.racconta(p, 'colpo', { x: b.x, y: b.y - 0.4, su: d.da, b: b.id })
  if (b.colpi < d.colpi) return true
  Object.assign(b, { colpi: 0, pronto: false, cresce: 0, attesa: 0.5 })
  P.metti(p, d.da, d.quanti, { x: b.x, y: b.y - 0.4 })
  P.racconta(p, 'munto', { x: b.x, y: b.y - 0.4, id: d.da })
  return true
}
const erbaSotto = (b, o, casa) => Math.floor(b.x) - colonna(casa) + (Math.max(0, Math.min(o.h - 1, Math.floor(b.y - 0.05) - riga(casa)))) * o.w
// La cella con l'erba piu' alta: ci porta chi lavora con le bestie.
export function erbaAlta(p, b) {
  const o = p.celle[b.casa]
  let m = 0
  o.erba.forEach((e, k) => e > o.erba[m] + 0.05 && !p.bestie.some((x) => x !== b && x.casa === b.casa && erbaSotto(x, o, x.casa) === k) && (m = k))
  return [colonna(b.casa) + (m % o.w) + 0.5, riga(b.casa) + Math.floor(m / o.w) + 0.9]
}

// ------------------------------------------------------------- il tempo
export function muovi(p, dt) {
  for (const b of p.bestie) {
    const d = animali[b.s]
    if (b.via) {
      if (cammina(b, d.passo * 1.6, dt)) {
        delete b.via
        ritorna(p, b)
      }
      continue
    }
    const o = p.celle[b.casa]
    b.sazio = Math.max(0, b.sazio - dt)
    if (b.sazio <= 0) mangia(p, b, d, o, dt)
    if (o && !b.pronto) {
      b.cresce += (dt / d.ogni_s) * (b.sazio > 0 ? 1 : d.digiuno)
      if (b.cresce >= 1) {
        const t = edifici[o.id].tiene
        if (!t) Object.assign(b, { pronto: true, colpi: 0, tx: b.x, ty: b.y })
        else if (Object.values(o.fuori).reduce((a, n) => a + n, 0) + d.quanti <= t * o.liv) {
          o.fuori[d.da] = (o.fuori[d.da] || 0) + d.quanti
          if (edifici[o.id].concime) {
            o.fuori.concime = Math.min(20, (o.fuori.concime || 0) + edifici[o.id].concime)
          }
          b.cresce = 0
          P.racconta(p, 'deposto', { i: b.casa, id: d.da })
        } else b.cresce = 1
      }
    }
    if (o?.id === 'stalla') continue
    const dx = b.tx - b.x
    const dy = b.ty - b.y
    const lungo = Math.hypot(dx, dy)
    b.ferma = lungo < 0.05
    if (!b.ferma) {
      const v = d.passo * (b.fretta ? 2.2 : 0.8) * dt
      b.x += (dx / lungo) * Math.min(lungo, v)
      b.y += (dy / lungo) * Math.min(lungo, v)
      if (Math.abs(dx) > 0.05) b.verso = dx > 0 ? 1 : -1
    } else b.fretta = false
    if (b.pronto) continue
    if ((b.attesa -= dt) <= 0) {
      ;[b.tx, b.ty] = punto(p, b)
      b.attesa = caso(2.5, 6)
    }
  }
}
function mangia(p, b, d, o, dt) {
  if (o && edifici[o.id].mangiatoia) {
    if (o.dentro[d.cibo] > 0) {
      o.dentro[d.cibo]--
      b.sazio = d.sazia_s
    }
    return
  }
  if (b.s === 'gallina') {
    let k0 = -1
    let d0 = 8
    p.grani.forEach(([x, y], k) => {
      const q = Math.hypot(x - b.x, y - b.y)
      if (q < d0) [d0, k0] = [q, k]
    })
    if (k0 < 0) return
    ;[b.tx, b.ty] = p.grani[k0]
    b.fretta = true
    b.attesa = 1.5
    if (d0 > 0.2) return
    p.grani.splice(k0, 1)
    P.racconta(p, 'beccato', { x: b.x, y: b.y })
    if (!b.selvatica) return void (b.sazio = d.sazia_s)
    // la gallina del bosco: un chicco alla volta si fida
    b.sazio = 0.6
    P.conta(p, 'fiducia')
    if (++b.fiducia < d.fiducia) return
    delete b.selvatica
    b.sazio = d.sazia_s
    b.cresce = 0.6
    assegna(p, b, P.trova(p, 'nido'))
    P.racconta(p, 'fidata', { x: b.x, y: b.y })
    return
  }
  if (!o?.erba || !b.ferma) return
  const k = erbaSotto(b, o, b.casa)
  if (!(o.erba[k] >= 1)) return
  b.morde = (b.morde || 0) + dt
  b.attesa = 1
  if (b.morde < 1.2) return
  b.morde = 0
  o.erba[k] = 0
  b.sazio = d.sazia_s
  P.racconta(p, 'brucato', { x: b.x, y: b.y })
}
// Segue una strada fatta di punti. Vero quando e' arrivato.
export function cammina(b, v, dt) {
  let q = v * dt
  while (q > 0 && b.via.length) {
    const [x, y] = b.via[0]
    const l = Math.hypot(x - b.x, y - b.y)
    if (Math.abs(x - b.x) > 0.02) b.verso = x > b.x ? 1 : -1
    if (l <= q) {
      b.x = x
      b.y = y
      b.via.shift()
      q -= l
    } else {
      b.x += ((x - b.x) / l) * q
      b.y += ((y - b.y) / l) * q
      q = 0
    }
  }
  return !b.via.length
}
