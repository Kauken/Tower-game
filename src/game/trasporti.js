// I nastri. Ognuno va da una macchina a un'altra e trova la strada da solo.
// Se incontra un nastro che va nello stesso posto ci si unisce (`entra` dice
// a quale): cosi' tante linee diventano una sola, ordinata.
//
// Le cose sul nastro sono [id, posizione, quanti pezzi]. La posizione si conta
// in celle dall'inizio: 0.5 e' il centro della prima cella.

import { natura, edifici, LARGA, ALTA, colonna, riga } from './config.js'
import * as P from './partita.js'

const D = [1, LARGA, -1, -LARGA]
const passoIn = (i, d) => {
  const c = colonna(i) + (d === 0) - (d === 2)
  const r = riga(i) + (d === 1) - (d === 3)
  return c < 0 || r < 0 || c >= LARGA || r >= ALTA ? -1 : i + D[d]
}
export const deposito = (o) => o?.id === 'magazzino'
export const nodo = (o) => o?.t === 'edificio' && o.id !== 'irrigatore'
const escono = (o) => (deposito(o) ? null : o.id === 'trattore' ? [o.seme] : o.id === 'taglialegna' ? ['legno'] : Object.keys(edifici[o.id].fuori || {}))
const entrano = (o) => (deposito(o) ? null : Object.keys(edifici[o.id].dentro || {}))

export function nonSiCollega(p, da, a) {
  const x = p.celle[da]
  const y = p.celle[a]
  if (!nodo(x) || !nodo(y) || da === a) return 'Trascina da una macchina a un\'altra'
  if (p.nastri.some((n) => n.da === da && n.a === a)) return 'Sono già collegate'
  if (deposito(x) && deposito(y)) return 'I magazzini hanno già le stesse scorte'
  const e = entrano(y)
  const u = escono(x)
  if (e && !e.length) return edifici[y.id].nome + ': non ha bisogno di niente'
  if (e && u && !u.some((id) => e.includes(id))) return edifici[y.id].nome + ': non sa che farsene'
  return null
}

// Quali celle sono coperte, e da quali nastri.
export function segna(p) {
  p.coperte = {}
  for (const n of p.nastri) n.via.forEach((i, k) => (p.coperte[i] ||= []).push([n, k]))
}
const direzione = (da, a) => D.indexOf(a - da)
const dentroDi = (p, i) => (p.celle[i]?.t === 'parte' ? p.celle[i].di : p.celle[i]?.lato ? i : -1)
// La direzione con cui il nastro lascia la cella k, e quella con cui ci entra.
export const uscita = (p, n, k) => (k < n.via.length - 1 ? direzione(n.via[k], n.via[k + 1]) : n.verso)
export const entrata = (n, k) => (k ? direzione(n.via[k - 1], n.via[k]) : n.parte)

// La strada piu' comoda: costa ogni cella, un po' le curve e gli incroci,
// poco unirsi a un nastro che va gia' li'.
export function percorso(p, da, a) {
  const C = natura.nastro
  const costo = new Float64Array(LARGA * ALTA * 4).fill(Infinity)
  const prima = new Int32Array(LARGA * ALTA * 4).fill(-1)
  const coda = []
  const spingi = (s, c, q) => {
    if (c >= costo[s] - 1e-9) return
    costo[s] = c
    prima[s] = q
    let k = coda.push([c, s]) - 1
    while (k > 0) {
      const su = (k - 1) >> 1
      if (coda[su][0] <= coda[k][0]) break
      ;[coda[su], coda[k]] = [coda[k], coda[su]]
      k = su
    }
  }
  const togli = () => {
    const x = coda[0]
    const y = coda.pop()
    if (coda.length) {
      coda[0] = y
      let k = 0
      for (;;) {
        let m = 2 * k + 1
        if (m >= coda.length) break
        if (m + 1 < coda.length && coda[m + 1][0] < coda[m][0]) m++
        if (coda[k][0] <= coda[m][0]) break
        ;[coda[m], coda[k]] = [coda[k], coda[m]]
        k = m
      }
    }
    return x
  }
  // quanto costa entrare in una cella andando verso d (Infinity: non si passa)
  const peso = (i, d) => {
    if (i < 0 || !P.aperta(p, i) || P.via(i)) return Infinity
    const o = p.celle[i]
    if (o && o.t !== 'campo' && o.t !== 'albero') return Infinity
    const s = p.coperte[i]
    if (!s) return 1 + (o ? C.costo_pianta : 0)
    if (s.length > 1) return Infinity
    const [n, k] = s[0]
    const u = uscita(p, n, k)
    if (u !== entrata(n, k) || u % 2 === d % 2 || p.nastri.some((t) => t.entra === n.id && t.dove === i)) return Infinity
    return 1 + C.costo_incrocio
  }
  const lato = p.celle[da].lato
  for (let k = 0; k < lato; k++) for (const [i, d] of [[da + k * LARGA + lato - 1, 0], [da + (lato - 1) * LARGA + k, 1], [da + k * LARGA, 2], [da + k, 3]]) {
    const j = passoIn(i, d)
    // si parte su una cella libera: gli incroci cominciano dopo
    const c = j >= 0 && p.coperte[j] ? Infinity : peso(j, d)
    if (c < Infinity) spingi(j * 4 + d, c + Math.abs(k - 1) * 0.1, -1)
  }
  while (coda.length) {
    const [c, s] = togli()
    if (c > costo[s] + 1e-9) continue
    const i = s >> 2
    const d = s & 3
    const incrocio = !!p.coperte[i]
    for (let e = 0; e < 4; e++) {
      if (e === (d + 2) % 4 || (incrocio && e !== d)) continue
      const j = passoIn(i, e)
      if (j < 0) continue
      const t = p.coperte[j]?.find(([n]) => n.a === a)
      const unito = t && p.coperte[j].length === 1 && uscita(p, t[0], t[1]) !== (e + 2) % 4 && e !== entrata(t[0], t[1]) ? t : null
      if (dentroDi(p, j) === a || unito) {
        const via = []
        for (let q = s; q >= 0; q = prima[q]) via.unshift(q >> 2)
        let primo = s
        while (prima[primo] >= 0) primo = prima[primo]
        // unirsi costa meno che correre accanto fino in fondo
        const fine = c + (unito ? (t[0].via.length - t[1]) * C.costo_unito : 0) + (e !== d ? C.costo_curva : 0)
        const m = { via, verso: e, parte: primo & 3, entra: unito ? t[0].id : null, dove: unito ? j : null, fine }
        if (!percorso.migliore || fine < percorso.migliore.fine) percorso.migliore = m
        continue
      }
      const w = peso(j, e)
      if (w < Infinity) spingi(j * 4 + e, c + w + (e !== d ? C.costo_curva : 0), s)
    }
    if (percorso.migliore && c > percorso.migliore.fine) break
  }
  const m = percorso.migliore || null
  percorso.migliore = null
  return m
}
percorso.migliore = null

export const prezzoVia = (via) => via.length * natura.nastro.prezzo
export function posaNastro(p, da, a) {
  const no = nonSiCollega(p, da, a)
  if (no) return no
  const m = percorso(p, da, a)
  if (!m) return 'Non c\'è un passaggio libero'
  const n = prezzoVia(m.via)
  if (p.monete < n) return 'Servono ' + n + ' monete per questo nastro'
  p.monete -= n
  for (const i of m.via) P.sgombra(p, i)
  delete m.fine
  p.nastri.push({ id: p.prossimo++, da, a, ...m, roba: [] })
  P.riordina(p)
  P.racconta(p, 'nastro', { via: m.via, i: a })
  return null
}
export function togliNastri(p, quali) {
  const via = p.nastri.filter(quali)
  for (const n of via) {
    for (const [id, , q] of n.roba) {
      p.roba[id] = P.quanti(p, id) + q
      segnaArrivo(p, n.a, id, -q)
    }
    p.monete += prezzoVia(n.via)
    p.nastri = p.nastri.filter((x) => x !== n)
    // chi si era unito a questo si prende il pezzo che gli serve
    const rami = p.nastri.filter((x) => x.entra === n.id).sort((x, y) => n.via.indexOf(x.dove) - n.via.indexOf(y.dove))
    if (rami.length) {
      const [primo, ...altri] = rami
      const coda = n.via.slice(n.via.indexOf(primo.dove))
      p.monete -= prezzoVia(coda)
      primo.via.push(...coda)
      Object.assign(primo, { entra: n.entra, dove: n.dove, verso: n.verso })
      for (const x of altri) x.entra = primo.id
    }
  }
  if (via.length) P.riordina(p)
  return via.length
}

// Quanto e' gia' in viaggio verso una macchina, o verso le scorte.
function segnaArrivo(p, a, id, n) {
  const m = deposito(p.celle[a]) ? (p.inArrivo ||= {}) : (p.celle[a].inArrivo ||= {})
  m[id] = Math.max(0, (m[id] || 0) + n)
}
export function riconta(p) {
  p.inArrivo = {}
  for (const i of p.case) p.celle[i].inArrivo = {}
  for (const n of p.nastri) for (const [id, , q] of n.roba) segnaArrivo(p, n.a, id, q)
}
// Su un nastro lungo viaggia piu' roba: si manda anche quella che la macchina
// consumera' durante il viaggio, se no un nastro lungo renderebbe meno.
const posto = (p, n, id) => {
  const y = p.celle[n.a]
  if (deposito(y)) return P.spazio(p, id)
  const d = edifici[y.id]
  if (!d.dentro?.[id]) return 0
  return P.entra(p, n.a, id) + Math.ceil(n.via.length / natura.nastro.celle_al_s / d.ogni_s) * d.dentro[id] * P.forza(y)
}
// Per quanti giri ha gia' da lavorare la macchina in fondo al nastro.
function fame(p, n) {
  const y = p.celle[n.a]
  const d = edifici[y.id].dentro
  return Math.min(...Object.keys(d).map((id) => ((y.dentro[id] || 0) + (y.inArrivo?.[id] || 0)) / d[id] / P.forza(y)))
}
function carica(p, n) {
  const x = p.celle[n.da]
  let scelta = null
  let q = 0
  if (deposito(x)) {
    // dalle scorte si manda quello di cui la macchina e' piu' a corto
    const y = p.celle[n.a]
    let poco = Infinity
    for (const id in edifici[y.id].dentro) {
      const quota = ((y.dentro[id] || 0) + (y.inArrivo?.[id] || 0)) / edifici[y.id].dentro[id]
      const k = Math.min(P.quanti(p, id), posto(p, n, id), P.forza(y))
      if (k > 0 && quota < poco) [poco, scelta, q] = [quota, id, k]
    }
    if (scelta) p.roba[scelta] -= q
  } else for (const id in x.fuori) {
    const k = Math.floor(Math.min(x.fuori[id], posto(p, n, id), P.forza(x)))
    if (k <= 0) continue
    x.fuori[id] -= k
    ;[scelta, q] = [id, k]
    break
  }
  if (scelta) {
    segnaArrivo(p, n.a, scelta, q)
    n.roba.push([scelta, 0, q])
  }
}
export function muovi(p, dt) {
  const { celle_al_s: v, distanza: s, precedenza_s } = natura.nastro
  const quanti = p.nastri.length
  if (!quanti) return
  p.turno = ((p.turno || 0) + 1) % quanti
  const sbarre = {}
  for (const n of p.nastri) if (n.entra && n.aspetta > precedenza_s) (sbarre[n.entra] ||= []).push(n.dove)
  const cerca = {}
  const prelievi = []
  for (const n of p.nastri) cerca[n.id] = n
  for (let k = 0; k < quanti; k++) {
    const n = p.nastri[(k + p.turno) % quanti]
    const L = n.via.length + (n.entra ? 0.5 : 0)
    const stop = (sbarre[n.id] || []).map((i) => n.via.indexOf(i) + 0.5 - s)
    let tetto = L
    for (const q of n.roba) {
      let t = Math.min(tetto, q[1] + v * dt)
      for (const x of stop) if (q[1] <= x && t > x) t = x
      q[1] = Math.max(q[1], t)
      tetto = q[1] - s
    }
    const primo = n.roba[0]
    n.aspetta = 0
    if (primo && primo[1] >= L - 1e-6) {
      if (n.entra) {
        const t = cerca[n.entra]
        const qui = t.via.indexOf(n.dove) + 0.5
        if (t.roba.every((q) => Math.abs(q[1] - qui) >= s - 1e-6)) {
          n.roba.shift()
          primo[1] = qui
          const j = t.roba.findIndex((q) => q[1] < qui)
          t.roba.splice(j < 0 ? t.roba.length : j, 0, primo)
        } else n.aspetta = (n.attesa = (n.attesa || 0) + dt)
        if (n.roba[0] !== primo) n.attesa = 0
      } else {
        n.roba.shift()
        const y = p.celle[n.a]
        segnaArrivo(p, n.a, primo[0], -primo[2])
        if (deposito(y)) {
          p.roba[primo[0]] = P.quanti(p, primo[0]) + primo[2]
          if (!p.visti.includes(primo[0])) p.visti.push(primo[0])
          P.racconta(p, 'arrivato', { id: primo[0], n: primo[2], i: n.a })
        } else y.dentro[primo[0]] = (y.dentro[primo[0]] || 0) + primo[2]
      }
    }
    const ultimo = n.roba.at(-1)
    if (!ultimo || ultimo[1] >= s) deposito(p.celle[n.da]) ? prelievi.push([fame(p, n), n]) : carica(p, n)
  }
  // dal magazzino pesca per prima la macchina piu' a corto
  prelievi.sort((x, y) => x[0] - y[0])
  for (const [, n] of prelievi) carica(p, n)
}
// Dove si trova, in celle, una cosa sul nastro.
export function dove(p, n, pos) {
  const k = Math.min(n.via.length - 1, Math.floor(pos))
  const f = pos - k - 0.5
  const d = f < 0 ? entrata(n, k) : uscita(p, n, k)
  return [colonna(n.via[k]) + 0.5 + f * ((d === 0) - (d === 2)), riga(n.via[k]) + 0.5 + f * ((d === 1) - (d === 3))]
}
