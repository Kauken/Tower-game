// Chi lavora nella valle. Nessuno si guida: ognuno ha un mestiere, cerca da se'
// la cosa piu' vicina da fare, ci va a piedi e la fa con le stesse regole del
// dito (partita.js e animali.js). Quindi quello che fanno loro e' vero.

import { valle, natura, persone, animali, edifici, LARGA, ALTA, indice, colonna, riga } from './config.js'
import * as P from './partita.js'
import * as A from './animali.js'
import * as M from './mercato.js'

export const prezzo = (p) => Math.round((persone.prezzo * Math.pow(persone.rincaro, p.persone.length)) / 10) * 10
export const prezzoAttrezzi = (w) => persone.attrezzi[w.liv - 1] || 0
export function assumi(p, mestiere) {
  if (!P.ha(p, 'persone') || !persone.mestieri[mestiere]) return false
  if (p.persone.length >= persone.massimo) return P.no(p, 'Per ora non c\'è altra gente che cerca lavoro')
  const n = prezzo(p)
  if (p.monete < n) return P.no(p, 'Servono ' + n + ' monete, ne hai ' + Math.floor(p.monete))
  p.monete -= n
  const [x, y] = M.STRADA[0]
  const w = { id: p.prossimo++, nome: persone.nomi[p.persone.length % persone.nomi.length], mestiere, liv: 1, x, y, verso: 1, fa: null, via: null, t: 0, riposo: 0 }
  p.persone.push(w)
  P.racconta(p, 'assunto', { nome: w.nome })
  return true
}
export function cambia(p, id, mestiere) {
  const w = p.persone.find((x) => x.id === id)
  Object.assign(w, { mestiere, fa: null, via: null, porta: null })
  P.racconta(p, 'mestiere', {})
}
export function attrezza(p, id) {
  const w = p.persone.find((x) => x.id === id)
  const n = prezzoAttrezzi(w)
  if (!n) return false
  if (p.monete < n) return P.no(p, 'Servono ' + n + ' monete')
  p.monete -= n
  w.liv++
  P.racconta(p, 'mestiere', {})
  return true
}
// Dopo che la mappa e' cambiata, ognuno si guarda intorno da capo.
export const liberi = (p) => p.persone.forEach((w) => Object.assign(w, { fa: null, via: null, porta: null }))

// ------------------------------------------------------------ la strada
const PASSA = ['campo', 'nido', 'pascolo', 'pozzo']
const chiusa = (p, i) => {
  const o = P.cosaIn(p, i)
  return o?.t === 'edificio' && !PASSA.includes(o.id)
}
const da = new Int32Array(LARGA * ALTA)
// La strada piu' corta fino alla cella `meta`, o a una accanto se e' occupata.
export function strada(p, x, y, meta) {
  const inizio = indice(Math.max(0, Math.min(LARGA - 1, Math.floor(x))), Math.max(0, Math.min(ALTA - 1, Math.floor(y))))
  const buone = new Set(chiusa(p, meta) ? P.intorno(P.ancora(p, meta), p.celle[P.ancora(p, meta)].w, p.celle[P.ancora(p, meta)].h, 1) : [meta])
  da.fill(-1)
  da[inizio] = inizio
  const coda = [inizio]
  for (let k = 0; k < coda.length; k++) {
    const i = coda[k]
    if (buone.has(i) && !chiusa(p, i)) {
      const via = []
      for (let j = i; j !== inizio; j = da[j]) via.push([colonna(j) + 0.5, riga(j) + 0.8])
      return via.reverse()
    }
    const [c, r] = [colonna(i), riga(i)]
    for (const [a, b] of [[c + 1, r], [c - 1, r], [c, r + 1], [c, r - 1]]) {
      if (a < 0 || b < 0 || a >= LARGA || b >= ALTA) continue
      const j = indice(a, b)
      if (da[j] >= 0 || chiusa(p, j) || valle.mappa[b][a] === '^') continue
      da[j] = i
      coda.push(j)
    }
  }
  return [[colonna(meta) + 0.5, riga(meta) + 0.8]]
}

// ---------------------------------------------------------- cosa c'e' da fare
const LAVORI = {
  campi(p, metti) {
    for (const i of p.case) {
      const o = p.celle[i]
      if (o.id !== 'campo') continue
      o.zolle.forEach((z, k) => {
        const j = i + (k % o.w) + Math.floor(k / o.w) * LARGA
        const seme = z.prima || o.zolle.find((q) => q.seme)?.seme
        if (!z.zappata) metti(j, 'zolla', 0)
        else if (P.maturo(z)) P.spazio(p, z.seme) > 0 && metti(j, 'zolla', 0)
        else if (z.seme && !z.conc && P.ha(p, 'concime') && P.quanti(p, 'concime') > 0 && z.cresce < 0.7) metti(j, 'zolla', 0, 'concime')
        else if (P.assetato(z)) metti(j, 'zolla', 0)
        else if (!z.seme && seme && P.quanti(p, 's_' + seme) > 0) metti(j, 'zolla', 1, 's_' + seme)
      })
    }
    p.celle.forEach((o, i) => P.carico(o) && P.spazio(p, natura.frutti[o.specie].da) > 0 && metti(i, 'frutti', 0))
  },
  animali(p, metti) {
    for (const b of p.bestie) {
      if (b.via || b.selvatica || A.alCoperto(p, b)) continue
      const i = indice(Math.floor(b.x), Math.floor(b.y - 0.05))
      if (b.pronto) P.spazio(p, animali[b.s].da) >= animali[b.s].quanti && metti(i, 'mungi', -1, b.id)
      else if (b.sazio <= 0 && p.celle[b.casa]?.erba && b.ferma && !b.morde) metti(i, 'porta', 1, b.id)
      else if (b.sazio <= 0 && p.celle[b.casa]?.id === 'nido' && !p.grani.length && P.quanti(p, 'becchime') > 0) metti(i, 'spargi', 1, b.id)
    }
    for (const i of p.case) if (edifici[p.celle[i].id].tiene) daServire(p, i, metti, 3)
  },
  trasporti(p, metti) {
    for (const i of p.case) if (P.ricetta(p.celle[i])) daServire(p, i, metti, 1)
    if (M.pronti(p) >= Math.min(4, M.posto(p)) && M.posto(p) > 0) metti(P.trova(p, 'cassetta'), 'servi', 2)
  }
}
function daServire(p, i, metti, minimo) {
  const o = p.celle[i]
  const fuori = Object.entries(o.fuori).some(([id, n]) => n >= minimo && P.spazio(p, id) > 0)
  const manca = P.siMangia(o).some((id) => P.quanti(p, id) > 0 && P.entra(o, id) >= (edifici[o.id].mangiatoia ? edifici[o.id].mangiatoia * o.liv * 0.4 : P.ricetta(o).dentro[id] * 2))
  if (fuori || manca) metti(i, 'servi', 0)
}
function pensa(p, w) {
  const presi = new Set(p.persone.filter((x) => x !== w && x.fa).map((x) => x.fa.i))
  let scelta = null
  let d0 = 1e9
  LAVORI[w.mestiere](p, (i, che, peso, altro) => {
    if (presi.has(i)) return
    const d = Math.abs(colonna(i) + 0.5 - w.x) + Math.abs(riga(i) + 0.5 - w.y) + peso * 5
    if (d < d0) [d0, scelta] = [d, { i, che, altro }]
  })
  if (!scelta) return void (w.riposo = 0.8)
  w.fa = scelta
  w.t = 0
  w.via = strada(p, w.x, w.y, scelta.i)
  w.porta = scelta.che === 'servi' ? P.siMangia(p.celle[scelta.i]).find((id) => P.quanti(p, id) > 0) || null : null
}
function esegui(p, w) {
  const { i, che, altro } = w.fa
  const b = che === 'mungi' || che === 'porta' || che === 'spargi' ? p.bestie.find((x) => x.id === altro) : null
  p.chi = w.id
  if (che === 'zolla') P.lavoraZolla(p, i, altro ? { id: altro } : null)
  else if (che === 'frutti') P.cogli(p, i)
  else if (che === 'servi') P.servi(p, i)
  else if (che === 'mungi' && b) for (let k = 0; k < animali[b.s].colpi && b.pronto; k++) A.raccogli(p, b)
  else if (che === 'porta' && b) A.guida(p, b, ...A.erbaAlta(p, b))
  else if (che === 'spargi' && b) A.spargi(p, b.x + b.verso * 0.4, b.y)
  p.chi = undefined
  w.porta = null
}
export function muovi(p, dt) {
  for (const w of p.persone) {
    if (w.riposo > 0) {
      w.riposo -= dt
      continue
    }
    if (!w.fa) {
      pensa(p, w)
      continue
    }
    const svelto = persone.svelto[w.liv - 1]
    if (w.via?.length) {
      A.cammina(w, persone.passo * svelto, dt)
      continue
    }
    w.t += dt * svelto
    const lungo = w.fa.che === 'mungi' ? natura.mani.colpo_ogni_s * animali[p.bestie.find((b) => b.id === w.fa.altro)?.s]?.colpi * 1.6 || 0 : persone.lavoro_s
    if (w.t < lungo) continue
    esegui(p, w)
    w.fa = null
  }
}
