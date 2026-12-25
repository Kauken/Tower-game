// Quello che si muove da solo: nastri, mietitrice, custodi, dirigibile.
// Qui come in partita.js non si tocca lo schermo.

import { natura, edifici, roba, LARGA, ALTA, indice, colonna, riga } from './config.js'
import * as P from './partita.js'

const dentro = (c, r) => c >= 0 && r >= 0 && c < LARGA && r < ALTA
const LATI = [[1, 0], [0, 1], [-1, 0], [0, -1]]

// ----------------------------------------------------------------- i nastri
// Un nastro parte da una costruzione e arriva a un'altra. La Dispensa vale
// come tutto il paniere: da li' esce quello che serve e li' torna il finito.

const eDispensa = (o) => !!edifici[o?.id]?.posti
const escono = (o) => (o?.t !== 'edificio' ? [] : Object.keys(P.ricettaDi(o)?.fuori || {}))
const entrano = (o) => (o?.t !== 'edificio' ? [] : Object.keys(P.ricettaDi(o)?.dentro || {}))
export const nodo = (o) => o?.t === 'edificio' && (eDispensa(o) || !!P.ricettaDi(o) || !!edifici[o.id].officina)

export function nonSiCollega(p, da, a) {
  const x = p.celle[da]
  const y = p.celle[a]
  if (da === a) return 'Tocca un\'altra costruzione'
  if (!nodo(x) || !nodo(y)) return 'Il nastro va da una macchina all\'altra, o alla dispensa'
  if (eDispensa(x) && eDispensa(y)) return 'Le dispense sono già in comune'
  if (p.nastri.some((n) => n.da === da && n.a === a)) return 'Questo nastro c\'è già'
  for (const o of [x, y]) if (edifici[o.id].officina && !o.fa) return 'Prima scegli cosa fa l\'officina'
  if (eDispensa(x)) return entrano(y).length ? null : edifici[y.id].nome + ': non le serve niente'
  if (eDispensa(y)) return null
  if (escono(x).some((id) => entrano(y).includes(id))) return null
  return edifici[y.id].nome + ': non usa ' + roba[escono(x)[0]].nome.toLowerCase()
}

// La strada la trova il gioco: la piu' corta, con poche curve.
export function percorso(p, da, a) {
  const N = natura.nastro
  const x = p.celle[da]
  const y = p.celle[a]
  const arrivo = new Set()
  for (let r = 0; r < y.lato; r++) for (let c = 0; c < y.lato; c++) arrivo.add(a + r * LARGA + c)
  const costo = new Map()
  const prima = new Map()
  const coda = []
  const spingi = (i, dir, k, da2) => {
    const s = i * 4 + dir
    if (costo.has(s) && costo.get(s) <= k) return
    costo.set(s, k)
    prima.set(s, da2)
    coda.push([k, i, dir])
  }
  const prova = (c, r, dir, k, da2, vecchia) => {
    if (!dentro(c, r)) return null
    const i = indice(c, r)
    if (arrivo.has(i)) return da2
    if (!P.aperta(p, i)) return null
    const o = p.celle[i]
    if (o && o.t !== 'erba' && o.t !== 'campo') return null
    if (p.coperte[i] === 2) return null
    spingi(i, dir, k + (P.acqua(i) ? N.costo_acqua : p.coperte[i] ? N.costo_incrocio : o?.t === 'campo' ? N.costo_campo : 1) + (vecchia !== undefined && vecchia !== dir ? N.costo_curva : 0), da2)
    return null
  }
  for (let r = 0; r < x.lato; r++) for (let c = 0; c < x.lato; c++) for (let d = 0; d < 4; d++) {
    const i = da + r * LARGA + c
    const [dc, dr] = LATI[d]
    if (prova(colonna(i) + dc, riga(i) + dr, d, 0, -1) === -1) return []
  }
  while (coda.length) {
    let m = 0
    for (let k = 1; k < coda.length; k++) if (coda[k][0] < coda[m][0]) m = k
    const [k, i, dir] = coda.splice(m, 1)[0]
    const s = i * 4 + dir
    if (k > costo.get(s)) continue
    for (let d = 0; d < 4; d++) {
      const [dc, dr] = LATI[d]
      const c = colonna(i) + dc
      const r = riga(i) + dr
      if (dentro(c, r) && arrivo.has(indice(c, r))) {
        const via = []
        for (let q = s; q !== -1; q = prima.get(q)) via.unshift(q >> 2)
        return via
      }
      prova(c, r, d, k, s, dir)
    }
  }
  return null
}

export const costoNastro = (via) => Math.max(1, via.length)

export function posaNastro(p, da, a) {
  const no = nonSiCollega(p, da, a)
  if (no) return no
  const via = percorso(p, da, a)
  if (!via) return 'Non c\'è un passaggio libero: sposta una macchina o abbatti un albero'
  if (via.length > natura.nastro.lungo_massimo) return 'Troppo lontane: un nastro arriva a ' + natura.nastro.lungo_massimo + ' celle'
  const n = costoNastro(via)
  if (P.quanti(p, 'nastro') < n) return 'Servono ' + n + ' nastri, ne hai ' + P.quanti(p, 'nastro')
  p.roba.nastro -= n
  // l'erba si falcia, un campo sulla strada si raccoglie e lascia il posto
  let campi = 0
  for (const i of via) {
    const o = p.celle[i]
    if (o?.t === 'campo') {
      campi++
      if (o.seme && o.cresce >= 1) P.metti(p, o.seme, natura.semi[o.seme].resa, i)
    }
    if (o?.t === 'erba' || o?.t === 'campo') p.celle[i] = null
  }
  if (campi) P.racconta(p, 'nota', { testo: campi > 1 ? campi + ' campi hanno lasciato il posto al nastro' : 'Un campo ha lasciato il posto al nastro' })
  p.nastri.push({ da, a, via, roba: [] })
  P.segnaCoperte(p)
  P.racconta(p, 'nastro', { via, i: a })
  return null
}
export function togliNastri(p, quali) {
  const via = p.nastri.filter(quali)
  if (!via.length) return 0
  p.nastri = p.nastri.filter((n) => !via.includes(n))
  for (const n of via) {
    p.roba.nastro = P.quanti(p, 'nastro') + costoNastro(n.via)
    for (const [id] of n.roba) p.roba[id] = P.quanti(p, id) + 1
  }
  P.segnaCoperte(p)
  return via.length
}

// La macchina a ha posto per questa cosa, contando quella gia' in viaggio?
function accetta(p, a, id) {
  const y = p.celle[a]
  if (eDispensa(y)) return P.spazio(p, id) > 0
  const r = P.ricettaDi(y)
  if (!r?.dentro[id] || y.ferma) return false
  let n = y.dentro[id] || 0
  for (const b of p.nastri) if (b.a === a) for (const q of b.roba) if (q[0] === id) n++
  return n < edifici[y.id].capienza
}
function carica(p, n) {
  const x = p.celle[n.da]
  if (eDispensa(x)) {
    const y = p.celle[n.a]
    let scelta = null
    let poco = 1e9
    const r = P.ricettaDi(y)
    for (const id in r?.dentro) {
      const q = (y.dentro[id] || 0) / r.dentro[id]
      if (q < poco && P.quanti(p, id) > natura.nastro.riserva && accetta(p, n.a, id)) {
        poco = q
        scelta = id
      }
    }
    if (scelta) p.roba[scelta]--
    return scelta
  }
  for (const id in P.ricettaDi(x)?.fuori) if (x.fuori[id] > 0 && accetta(p, n.a, id)) {
    x.fuori[id]--
    return id
  }
  return null
}
export function muoviNastri(p, dt) {
  const N = natura.nastro
  // A turno comincia un nastro diverso: chi pesca la stessa cosa se la divide.
  const quanti = p.nastri.length
  p.turno = quanti ? ((p.turno || 0) + 1) % quanti : 0
  for (let k = 0; k < quanti; k++) {
    const n = p.nastri[(k + p.turno) % quanti]
    const lungo = n.via.length + 1
    let tetto = lungo
    for (const q of n.roba) {
      q[1] = Math.min(tetto, q[1] + N.celle_al_s * dt)
      tetto = q[1] - N.distanza
    }
    const primo = n.roba[0]
    if (primo && primo[1] >= lungo - 1e-6) {
      const y = p.celle[n.a]
      if (eDispensa(y)) {
        if (P.metti(p, primo[0], 1, null, true)) n.roba.shift()
      } else {
        y.dentro[primo[0]] = (y.dentro[primo[0]] || 0) + 1
        n.roba.shift()
      }
    }
    const ultimo = n.roba[n.roba.length - 1]
    if (!ultimo || ultimo[1] >= N.distanza) {
      const id = carica(p, n)
      if (id) n.roba.push([id, 0])
    }
  }
}

// ------------------------------------------------------------ la mietitrice

export const percorribile = (p, i) => {
  if (P.acqua(i) || !P.aperta(p, i)) return false
  const t = p.celle[i]?.t
  return !t || t === 'erba' || t === 'campo'
}
// Da a a b passando solo dove la mietitrice passa, per aggirare un ostacolo
// mentre si disegna. Ridà le celle da aggiungere, b compresa, o null.
export function aggira(p, a, b, gia, massimo) {
  const da = new Map([[a, -1]])
  let fronte = [a]
  for (let k = 0; k < massimo && fronte.length; k++) {
    const poi = []
    for (const i of fronte) for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const c = colonna(i) + x
      const r = riga(i) + y
      if (c < 0 || r < 0 || c >= LARGA || r >= ALTA) continue
      const j = indice(c, r)
      if (da.has(j) || gia.includes(j) || p.coperte[j] === 1 || !percorribile(p, j)) continue
      da.set(j, i)
      if (j === b) {
        const via = []
        for (let q = b; q !== a; q = da.get(q)) via.unshift(q)
        return via
      }
      poi.push(j)
    }
    fronte = poi
  }
  return null
}
export const giroChiuso = (giro) => giro.length > 3 && Math.abs(colonna(giro[0]) - colonna(giro.at(-1))) + Math.abs(riga(giro[0]) - riga(giro.at(-1))) <= 1
export function dove(giro, k) {
  const a = giro[Math.min(giro.length - 1, Math.floor(k))]
  const b = giro[(Math.floor(k) + 1) % giro.length]
  const q = k % 1
  return { x: colonna(a) + (colonna(b) - colonna(a)) * q, y: riga(a) + (riga(b) - riga(a)) * q }
}
export function daiGiro(p, i, giro) {
  const o = p.celle[i]
  o.giro = giro
  o.k = 0
  o.verso = 1
  P.segnaCoperte(p)
}
function mieti(p, i) {
  const R = natura.mietitrice.raggio
  const c0 = colonna(i)
  const r0 = riga(i)
  for (let r = r0 - 1; r <= r0 + 1; r++) for (let c = c0 - 1; c <= c0 + 1; c++) {
    if (!dentro(c, r) || Math.hypot(c - c0, r - r0) > R) continue
    const j = indice(c, r)
    const o = p.celle[j]
    if (o?.t === 'campo' && o.seme && o.cresce >= 1 && P.spazio(p, o.seme) > 0) {
      const id = o.seme
      P.metti(p, id, natura.semi[id].resa, j, true)
      P.semina(o, id)
      p.raccolti++
      P.racconta(p, 'mietuto', { i: j, id })
    } else if (o?.t === 'erba' && o.alta && P.spazio(p, 'fibra') > 0) P.falcia(p, j, o, true)
  }
}
export function muoviMietitrice(p, o, dt) {
  if (!o.giro?.length || o.ferma) return
  const n = o.giro.length
  const chiuso = giroChiuso(o.giro)
  let resta = natura.mietitrice.celle_al_s * dt
  while (resta > 0) {
    const passo = Math.min(resta, 0.5)
    resta -= passo
    const prima = Math.round(o.k)
    o.k += passo * o.verso
    if (chiuso) o.k %= n
    else if (o.k >= n - 1) {
      o.k = Math.max(0, n - 1)
      o.verso = -1
    } else if (o.k <= 0) {
      o.k = 0
      o.verso = 1
    }
    const ora = Math.round(o.k) % n
    if (ora !== prima || n < 2) mieti(p, o.giro[ora])
  }
}

// ---------------------------------------------------------------- i custodi

const utile = (p, i) => {
  const o = p.celle[i]
  if (!o) return false
  if (o.t === 'albero') return o.cresce >= 1 && P.spazio(p, 'legno') > 0
  if (o.t === 'cristallo') return o.carica >= 1 && P.spazio(p, 'cristallo') > 0
  return o.t === 'erba' && o.alta && P.spazio(p, 'fibra') > 0
}
export function muoviCustode(p, i, o, dt) {
  const K = natura.custode
  const g = (o.g ||= { x: colonna(i), y: riga(i) + 0.6, fa: -1, t: 0, pausa: 0 })
  if (g.fa < 0) {
    if (o.ferma) return
    if ((g.pausa -= dt) > 0) return
    g.pausa = 1
    let d0 = 1e9
    const c0 = colonna(i)
    const r0 = riga(i)
    const R = Math.ceil(K.raggio)
    for (let r = r0 - R; r <= r0 + R; r++) for (let c = c0 - R; c <= c0 + R; c++) {
      if (!dentro(c, r) || Math.hypot(c - c0, r - r0) > K.raggio) continue
      const j = indice(c, r)
      if (!P.aperta(p, j) || !utile(p, j) || p.celle.some((q) => q?.g && q !== o && q.g.fa === j)) continue
      const d = Math.hypot(c - g.x, r - g.y) - (p.celle[j].t === 'erba' ? 0 : 1.5)
      if (d < d0) {
        d0 = d
        g.fa = j
      }
    }
    g.t = 0
    return
  }
  const x = colonna(g.fa)
  const y = riga(g.fa) + 0.45
  const d = Math.hypot(x - g.x, y - g.y)
  if (d > 0.05) {
    const v = Math.min(d, K.celle_al_s * dt)
    g.x += ((x - g.x) / d) * v
    g.y += ((y - g.y) / d) * v
    return
  }
  if ((g.t += dt) < K.lavoro_s) return
  const j = g.fa
  g.fa = -1
  g.pausa = 0
  if (!utile(p, j)) return
  const a = p.celle[j]
  if (a.t === 'erba') P.falcia(p, j, a, true)
  else if (a.t === 'cristallo') P.cogli(p, j, a, true)
  else {
    P.metti(p, 'legno', natura.albero.da.legno, j, true)
    P.racconta(p, 'caduto', { i: j, su: 'albero', specie: a.specie, piano: true })
    a.cresce = 0
    a.vita = natura.albero.colpi
  }
}

// ------------------------------------------------------------- il dirigibile

export const tappabile = (o) => o?.t === 'edificio' && (!!P.ricettaDi(o) || !!edifici[o.id].officina)
export function cambiaTappa(p, i, tappa) {
  const o = p.celle[i]
  o.tappe ||= []
  if (o.tappe.includes(tappa)) o.tappe = o.tappe.filter((x) => x !== tappa)
  else if (o.tappe.length >= natura.dirigibile.tappe_massime) return 'Il dirigibile fa al massimo ' + natura.dirigibile.tappe_massime + ' tappe'
  else o.tappe.push(tappa)
  return null
}
const mezzo = (p, i) => ({ x: colonna(i) + p.celle[i].lato / 2 - 0.5, y: riga(i) + p.celle[i].lato / 2 - 0.5 })
export function muoviDirigibile(p, i, o, dt) {
  const D = natura.dirigibile
  const casa = mezzo(p, i)
  const d = (o.d ||= { ...casa, k: 0, sosta: 0 })
  const tappe = o.tappe || []
  if (d.sosta > 0) {
    d.sosta -= dt
    return
  }
  const k = tappe.length ? d.k % (tappe.length + 1) : tappe.length
  const meta = k < tappe.length ? mezzo(p, tappe[k]) : casa
  const l = Math.hypot(meta.x - d.x, meta.y - d.y)
  const v = D.celle_al_s * dt
  if (l > v) {
    d.x += ((meta.x - d.x) / l) * v
    d.y += ((meta.y - d.y) / l) * v
    return
  }
  d.x = meta.x
  d.y = meta.y
  if (!tappe.length || o.ferma) return
  if (k < tappe.length && !p.celle[tappe[k]].ferma && P.rifornisci(p, p.celle[tappe[k]], natura.nastro.riserva)) P.racconta(p, 'consegna_volo', { i: tappe[k] })
  d.sosta = D.sosta_s
  d.k = (k + 1) % (tappe.length + 1)
}
