// La cassetta sulla strada, chi passa a prenderla, la bottega, gli ordini, il
// paese che cresce e i traguardi. Non si vende mai con un tocco: la roba parte
// quando passa qualcuno, e i soldi tornano quando e' arrivata.

import { valle, natura, roba, animali, edifici, mezzi, bottega, paese, missioni, colonna } from './config.js'
import * as P from './partita.js'
import * as A from './animali.js'

const somma = (o) => Object.values(o).reduce((a, b) => a + b, 0)
// La strada di chi porta la roba: dal mercato del paese alla cassetta.
const rigaStrada = valle.mappa.findIndex((r) => r[0] === '=')
const colCassetta = valle.mappa.find((r) => r.includes('C')).indexOf('C')
export const STRADA = [[4.3, rigaStrada + 4.8], [4.3, rigaStrada + 1.4], [colCassetta - 0.6, rigaStrada + 1.4]]
const TRATTI = STRADA.slice(1).map(([x, y], k) => Math.hypot(x - STRADA[k][0], y - STRADA[k][1]))
const LUNGA = TRATTI.reduce((a, b) => a + b, 0)
export function doveMezzo(p) {
  let d = p.mezzo.k * LUNGA
  for (let k = 0; k < TRATTI.length; k++) {
    if (d <= TRATTI[k] || k === TRATTI.length - 1) {
      const q = Math.min(1, d / TRATTI[k])
      const [a, b] = [STRADA[k], STRADA[k + 1]]
      return { x: a[0] + (b[0] - a[0]) * q, y: a[1] + (b[1] - a[1]) * q, verso: p.mezzo.stato === 'va' ? -1 : 1 }
    }
    d -= TRATTI[k]
  }
}
export const mezzoDi = (p) => mezzi[p.mezzo.liv]
export const giro_s = (m) => (2 * LUNGA) / m.passo + 4

// ------------------------------------------------------------ i prezzi
export const fama = (p, id) => {
  const F = paese.fama
  let [n, soglia] = [0, F.prima]
  while ((p.venduti[id] || 0) >= soglia) {
    n++
    soglia *= F.cresce
  }
  return { n, prossima: Math.round(soglia) }
}
export const prezzo = (p, id) => roba[id].prezzo * (1 + paese.prezzi_per_livello * (p.paese - 1)) * (1 + paese.fama.prezzi * fama(p, id).n)

// ---------------------------------------------------------- la cassetta
export const siVende = (id) => roba[id].prezzo > 0
export const usata = (p, id) => id === 'legna' || p.case.some((i) => P.siMangia(p.celle[i]).includes(id))
// Quanto ne resta in casa: 0, una scorta, oppure tutto (-1).
export const tiene = (p, id) => p.tieni[id] ?? (usata(p, id) ? natura.scorte.in_casa : 0)
export const mancaOrdini = (p, id) => p.ordini.reduce((n, o) => n + Math.max(0, (o.vuole[id] || 0) - (o.dati[id] || 0)), 0)
const inViaggio = (p, id) => (p.cassetta[id] || 0) + (p.mezzo.stato === 'va' || p.mezzo.stato === 'carica' ? p.mezzo.carico[id] || 0 : 0)
export const capienza = (p) => mezzoDi(p).porta * 2
export const posto = (p) => capienza(p) - somma(p.cassetta)
export const daMandare = (p, id) => {
  if (!siVende(id) || !P.ha(p, 'cassetta')) return 0
  const t = tiene(p, id)
  if (t < 0) return 0
  const q = P.quanti(p, id)
  // la legna serve prima a te: gli ordini non toccano la scorta
  if (id === 'legna') return Math.max(0, q - t)
  return Math.max(0, q - t, Math.min(q, mancaOrdini(p, id) - inViaggio(p, id)))
}
export const pronti = (p) => p.visti.reduce((n, id) => n + daMandare(p, id), 0)
// Prima quello che chiede il traguardo, poi gli ordini, poi quello che vale di piu'.
const chiesto = (p, id) => (missioneDi(p).vuole?.['venduto:' + id] ? 2 : mancaOrdini(p, id) > 0 ? 1 : 0)
const inFila = (p, ids) => ids.sort((a, b) => chiesto(p, b) - chiesto(p, a) || prezzo(p, b) - prezzo(p, a))
export function riempi(p) {
  if (!P.ha(p, 'cassetta')) return P.no(p, 'Prima raccogli qualcosa da mandare al mercato')
  if (posto(p) <= 0) return P.no(p, 'La cassetta è piena: aspetta che passi ' + (p.mezzo.liv > 1 ? mezzoDi(p).nome.toLowerCase() : 'il pastore'))
  const chiesti = (id) => Math.max(0, mancaOrdini(p, id) - inViaggio(p, id))
  let n = 0
  const muovi_ = (id, q) => {
    q = Math.min(q, posto(p), P.quanti(p, id))
    if (q <= 0) return
    p.roba[id] -= q
    p.cassetta[id] = (p.cassetta[id] || 0) + q
    n += q
    P.racconta(p, 'incassettato', { id, n: q, i: P.trova(p, 'cassetta') })
  }
  const ids = inFila(p, p.visti.filter((id) => daMandare(p, id) > 0))
  for (const id of ids) muovi_(id, Math.min(chiesti(id), daMandare(p, id)))
  for (const id of ids) muovi_(id, daMandare(p, id))
  if (!n) return P.no(p, p.visti.some((id) => siVende(id) && P.quanti(p, id) > 0) ? 'Quello che hai lo stai tenendo da parte' : 'Non hai ancora niente da vendere')
  return true
}

// ------------------------------------------------------------ la bottega
export function compra(p, id, muto) {
  const b = bottega[id]
  if (p.monete < b.prezzo) return muto ? false : P.no(p, 'Servono ' + b.prezzo + ' monete, ne hai ' + Math.floor(p.monete))
  if (P.spazio(p, id) <= 0) return muto ? false : P.no(p, 'Ne hai già la casa piena')
  p.monete -= b.prezzo
  p.arrivi.push({ id, n: b.pezzi })
  P.racconta(p, 'ordinato', { id })
  return true
}
export const prezzoBestia = (p, s) => Math.round(animali[s].prezzo * Math.pow(animali[s].rincaro, Math.max(0, A.quante(p, s) - (s === 'gallina' ? 1 : 0) + inArrivo(p, s))))
export const inArrivo = (p, s) => [...p.arrivi, ...p.mezzo.porta].filter((a) => a.s === s).length
const casaDi = (s) => Object.values(edifici).filter((d) => d.bestie?.includes(s)).map((d) => d.nome.toLowerCase())
export const nonSiCompra = (p, s) => (A.casaPer(p, s) < 0 ? 'Non c\'è posto: ci vuole un altro ' + casaDi(s)[0] : p.monete < prezzoBestia(p, s) ? 'Servono ' + prezzoBestia(p, s) + ' monete, ne hai ' + Math.floor(p.monete) : null)
export function compraBestia(p, s) {
  const perche = nonSiCompra(p, s)
  if (perche) return P.no(p, perche)
  p.monete -= prezzoBestia(p, s)
  p.arrivi.push({ s, casa: A.casaPer(p, s) })
  P.racconta(p, 'ordinato', { s })
  return true
}
export function compraMezzo(p) {
  const m = mezzi[p.mezzo.liv + 1]
  if (!m || !P.ha(p, 'mezzi')) return false
  if (p.monete < m.prezzo) return P.no(p, 'Servono ' + m.prezzo + ' monete, ne hai ' + Math.floor(p.monete))
  p.monete -= m.prezzo
  p.mezzo.liv++
  P.racconta(p, 'mezzo', { liv: p.mezzo.liv })
  return true
}
export const quantiInArrivo = (p, id) => [...p.arrivi, ...p.mezzo.porta].reduce((n, a) => n + (a.id === id ? a.n : 0), 0)
function consegna(p) {
  const [x, y] = STRADA.at(-1)
  for (const a of p.mezzo.porta) {
    if (a.s) {
      const b = A.nuova(p, a.s, a.casa, x, y)
      b.via = [[x + 1.2, y - 1.2], [colonna(a.casa) + p.celle[a.casa].w / 2, Math.floor(a.casa / valle.mappa[0].length) + p.celle[a.casa].h - 0.3]]
      b.sazio = animali[a.s].sazia_s
      p.bestie.push(b)
    } else {
      p.roba[a.id] = P.quanti(p, a.id) + a.n
      P.visto(p, a.id)
      P.conta(p, 'comprato:' + a.id, a.n)
    }
    P.racconta(p, 'arrivato', { ...a, x, y })
  }
  p.mezzo.porta = []
}

// ------------------------------------------------------------ gli ordini
export const soglia = (p) => Math.round(paese.stelle.prima * Math.pow(paese.stelle.cresce, p.paese - 1))
function nuovoOrdine(p) {
  const O = paese.ordini
  const note = p.visti.filter((id) => siVende(id) && (p.conta['raccolto:' + id] || 0) > 0)
  const gia = p.ordini.map((o) => o.cliente)
  const chi = paese.clienti.filter(([n, v]) => !gia.includes(n) && v.some((id) => note.includes(id)))
  if (!chi.length) return null
  const [nome, vuole] = chi[Math.floor(Math.random() * chi.length)]
  const grande = Math.floor(Math.random() * O.stelle.length)
  const scelte = vuole.filter((id) => note.includes(id)).sort(() => Math.random() - 0.5).slice(0, p.paese > 2 && grande ? 2 : 1)
  const valore = O.valore * Math.pow(O.cresce, p.paese - 1) * (1 + grande * 0.6)
  const o = { id: p.prossimo++, cliente: nome, vuole: {}, dati: {}, stelle: O.stelle[grande] }
  for (const id of scelte) {
    const n = Math.max(O.pezzi_minimi, Math.round(valore / scelte.length / roba[id].prezzo))
    o.vuole[id] = n > 20 ? Math.round(n / 5) * 5 : n
  }
  o.premio = Math.max(2, Math.round(Object.entries(o.vuole).reduce((a, [id, n]) => a + n * prezzo(p, id), 0) * O.premio))
  return o
}
export function cambiaOrdine(p, id) {
  if (p.cambio > 0) return P.no(p, 'Ne puoi cambiare un altro fra ' + Math.ceil(p.cambio) + ' secondi')
  const k = p.ordini.findIndex((o) => o.id === id)
  if (k < 0) return false
  const o = nuovoOrdine(p)
  if (!o) return P.no(p, 'Per ora nessun altro chiede qualcosa')
  p.ordini[k] = o
  p.cambio = paese.ordini.cambia_ogni_s
  return true
}
// I lavori del paese: le monete che avanzano diventano stelle.
export const prezzoOpera = (p) => Math.round((paese.opere.prezzo * Math.pow(paese.opere.cresce, p.paese - 1) * Math.pow(paese.opere.ancora, p.opere || 0)) / 10) * 10
export function opera(p) {
  if (!P.ha(p, 'opere')) return false
  const n = prezzoOpera(p)
  if (p.monete < n) return P.no(p, 'Servono ' + n + ' monete, ne hai ' + Math.floor(p.monete))
  p.monete -= n
  p.opere = (p.opere || 0) + 1
  p.stelle++
  P.racconta(p, 'opera', {})
  cresci(p)
  return true
}
function cresci(p) {
  while (p.stelle >= soglia(p)) {
    p.stelle -= soglia(p)
    p.paese++
    p.opere = 0
    p.disegno++
    P.racconta(p, 'paese', { liv: p.paese })
  }
}
function vendi(p) {
  let soldi = 0
  const { carico } = p.mezzo
  for (const id in carico) {
    let n = carico[id]
    if (!n) continue
    soldi += Math.round(n * prezzo(p, id))
    const prima = fama(p, id).n
    p.venduti[id] = (p.venduti[id] || 0) + n
    P.conta(p, 'venduto:' + id, n)
    P.conta(p, 'pezzi', n)
    if (fama(p, id).n > prima) P.racconta(p, 'fama', { id, n: prima + 1 })
    for (const o of p.ordini) {
      const q = Math.min(n, (o.vuole[id] || 0) - (o.dati[id] || 0))
      if (q <= 0) continue
      o.dati[id] = (o.dati[id] || 0) + q
      n -= q
    }
  }
  p.monete += soldi
  p.conto?.(soldi)
  P.racconta(p, 'venduto', { soldi })
  p.mezzo.carico = {}
  for (const o of p.ordini.filter((x) => Object.entries(x.vuole).every(([id, n]) => (x.dati[id] || 0) >= n))) {
    p.monete += o.premio
    p.conto?.(o.premio)
    p.stelle += o.stelle
    P.conta(p, 'ordini')
    P.racconta(p, 'ordine', { cliente: o.cliente, premio: o.premio, stelle: o.stelle })
    p.ordini.splice(p.ordini.indexOf(o), 1)
  }
  cresci(p)
}

// --------------------------------------------------------------- il tempo
export function muovi(p, dt) {
  p.cambio = Math.max(0, p.cambio - dt)
  if (P.ha(p, 'ordini') && p.ordini.length < paese.ordini.posti && (p.posta -= dt) <= 0) {
    const o = nuovoOrdine(p)
    if (o) {
      p.ordini.push(o)
      p.posta = p.ordini.length < paese.ordini.posti && !p.conta.ordini ? 0 : paese.ordini.nuovo_ogni_s
    }
  }
  if (P.ha(p, 'sempre')) for (const id in p.sempre) if (p.sempre[id] && P.quanti(p, id) + quantiInArrivo(p, id) < bottega[id].pezzi) compra(p, id, true)
  const m = p.mezzo
  const d = mezzoDi(p)
  m.attesa += dt
  if (m.stato === 'paese') {
    if (!somma(p.cassetta) && !p.arrivi.length) m.attesa = 0
    else if (m.attesa > 1.2) Object.assign(m, { stato: 'viene', attesa: 0, porta: p.arrivi.splice(0) })
  } else if (m.stato === 'viene') {
    m.k = Math.min(1, m.k + (dt * d.passo) / LUNGA)
    if (m.k >= 1) {
      consegna(p)
      Object.assign(m, { stato: 'carica', attesa: 0 })
    }
  } else if (m.stato === 'carica') {
    for (const id of inFila(p, Object.keys(p.cassetta))) {
      const n = Math.min(p.cassetta[id], d.porta - somma(m.carico))
      if (n <= 0) continue
      p.cassetta[id] -= n
      m.carico[id] = (m.carico[id] || 0) + n
      P.racconta(p, 'caricato', { id, n })
    }
    if (m.attesa > (somma(m.carico) >= d.porta ? 1 : 3)) Object.assign(m, { stato: 'va', attesa: 0 })
  } else {
    m.k = Math.max(0, m.k - (dt * d.passo) / LUNGA)
    if (m.k <= 0) {
      if (somma(m.carico)) vendi(p)
      Object.assign(m, { stato: 'paese', attesa: 0 })
    }
  }
  controlla(p)
}

// ------------------------------------------------------------ i traguardi
const N = missioni.elenco.length
export const missioneDi = (p) => (p.missione < N ? missioni.elenco[p.missione] : { cap: missioni.capitoli.length, id: 'paese' + p.paese, nome: 'Il paese cresce', testo: 'Porta il paese al livello ' + (p.paese + 1), stelle: true, premio: 0, sblocca: [] })
const STATO = {
  scorta: (p, x) => P.quanti(p, x), ha: (p, x) => P.quantiEdifici(p, x), animali: (p, x) => A.quante(p, x), persone: (p) => p.persone.length, terreni: (p) => p.lotti.length - 1, mezzo: (p) => p.mezzo.liv, paese: (p) => p.paese
}
export function obiettivo(p) {
  const m = missioneDi(p)
  if (m.stelle) return [p.stelle, soglia(p)]
  const [[q, n]] = Object.entries(m.vuole)
  const [tipo, che] = q.split(':')
  const ho = STATO[tipo] ? STATO[tipo](p, che) : (p.conta[q] || 0) - (p.base[q] || 0)
  return [Math.min(n, ho), n]
}
function controlla(p) {
  const m = missioneDi(p)
  if (m.stelle) return
  const [ho, tot] = obiettivo(p)
  if (ho < tot) return
  p.monete += m.premio
  for (const x of m.sblocca) if (!P.ha(p, x)) p.sblocchi.push(x)
  p.missione++
  p.base = { ...p.conta }
  P.racconta(p, 'missione', { missione: m, capitolo: missioneDi(p).cap > m.cap ? missioneDi(p).cap : 0, fine: p.missione === N })
}
