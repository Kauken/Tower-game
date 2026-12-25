// Il mercato: i mezzi che portano via la merce, i soldi e le missioni.

import { roba, natura, edifici, mezzi, missioni, valle } from './config.js'
import * as P from './partita.js'

export const missioneDi = (p) => missioni.elenco[p.missione] || p.ordine
export const manca = (p, id) => Math.max(0, (missioneDi(p)?.vuole?.[id] || 0) - (p.fatto[id] || 0))
export const inViaggio = (p, id) => p.mezzi.reduce((n, m) => n + (m.stato === 'va' ? m.carico[id] || 0 : 0), 0)

// Una cosa si vende tutta, tranne quando serve a una macchina che hai
// costruito: allora se ne tiene una scorta e si vende il resto. Il giocatore
// puo' decidere lui (vendi: vero tutta, falso niente).
export const serveInCasa = (p, id) => p.case.some((i) => edifici[p.celle[i].id].dentro?.[id])
export const siVende = (p, id) => p.vendi[id] ?? !serveInCasa(p, id)
export const scorta = (p, id) => (siVende(p, id) ? 0 : p.vendi[id] === false ? Infinity : Math.round(P.tetto(p) * natura.scorte.in_casa))

// Cosa caricherebbe un mezzo adesso: prima la missione, poi le cose piu' care.
// La roba della missione viaggia solo sul mezzo piu' grande che hai: gli altri
// intanto portano via il resto.
export function caricoPronto(p, m) {
  const { porta } = mezzi[m.id]
  const carico = {}
  let posto = porta
  const prendi = (id, n) => {
    const q = Math.min(posto, n)
    if (q <= 0) return
    carico[id] = (carico[id] || 0) + q
    posto -= q
  }
  const grande = m.id === p.mezzi.at(-1).id
  const chiesta = missioneDi(p)?.vuole || {}
  if (grande) for (const id in chiesta) prendi(id, Math.min(P.quanti(p, id), manca(p, id) - inViaggio(p, id)))
  const altre = p.visti.filter((id) => (grande || !manca(p, id)) && P.quanti(p, id) > scorta(p, id)).sort((a, b) => roba[b].prezzo - roba[a].prezzo)
  for (const id of altre) prendi(id, P.quanti(p, id) - (carico[id] || 0) - scorta(p, id))
  const finisce = grande && !!missioneDi(p)?.vuole && Object.keys(chiesta).every((id) => (carico[id] || 0) + inViaggio(p, id) >= manca(p, id)) && Object.keys(chiesta).some((id) => carico[id] && manca(p, id) > inViaggio(p, id))
  return { carico, n: porta - posto, finisce }
}

// ------------------------------------------------------------- i mezzi
const VIE = ['strada', 'binari', 'pista']
export const quantiMezzi = (p, id) => p.mezzi.filter((m) => m.id === id).length
export const prezzoMezzo = (p, id) => Math.round((mezzi[id].prezzo * Math.pow(natura.copie.rincaro, quantiMezzi(p, id))) / 5) * 5
export function arriva(p, id) {
  // il furgone prende il posto del carretto, il camion quello del furgone
  const d = mezzi[id]
  p.mezzi = p.mezzi.filter((m) => m.id === id || mezzi[m.id].via !== d.via)
  p.mezzi.push({ id, stato: 'fermo', t: 0, attesa: 0, carico: {}, n: 0 })
  p.mezzi.sort((a, b) => VIE.indexOf(mezzi[a.id].via) - VIE.indexOf(mezzi[b.id].via))
}
export function nonSiCompra(p, id) {
  const d = mezzi[id]
  if (d.fase > p.fase && missioneDi(p)?.compra !== id) return 'Arriva più avanti'
  if (quantiMezzi(p, id) >= d.massimo) return 'Ne hai già il massimo'
  const n = prezzoMezzo(p, id)
  return p.monete < n ? 'Servono ' + n + ' monete, ne hai ' + Math.floor(p.monete) : null
}
export function compraMezzo(p, id) {
  const no = nonSiCompra(p, id)
  if (no) return P.racconta(p, 'nota', { testo: no }), false
  p.monete -= prezzoMezzo(p, id)
  // quello che era in viaggio non si perde
  for (const m of p.mezzi) if (m.stato === 'va' && m.id !== id && mezzi[m.id].via === mezzi[id].via) vendi(p, m)
  arriva(p, id)
  P.racconta(p, 'mezzo', { id })
  controlla(p)
  return true
}
function parti(p, m) {
  const { carico, n } = caricoPronto(p, m)
  if (!n) return false
  for (const id in carico) p.roba[id] -= carico[id]
  Object.assign(m, { stato: 'va', t: 0, attesa: 0, carico, n })
  P.racconta(p, 'partito', { id: m.id, carico, n })
  return true
}
// Il giocatore manda il mezzo. Se non si puo', dice perche'.
export function manda(p) {
  const m = p.mezzi.find((x) => !mezzi[x.id].da_solo)
  if (!m) return false
  if (m.stato !== 'fermo') return P.racconta(p, 'nota', { testo: 'Il ' + mezzi[m.id].nome.toLowerCase() + ' sta tornando' }), false
  if (!parti(p, m)) return P.racconta(p, 'nota', { testo: 'Non c\'è ancora niente da portare al mercato' }), false
  return true
}
function vendi(p, m) {
  let soldi = 0
  const v = missioneDi(p)?.vuole
  for (const id in m.carico) {
    soldi += m.carico[id] * roba[id].prezzo
    if (v?.[id]) p.fatto[id] = Math.min(v[id], (p.fatto[id] || 0) + m.carico[id])
  }
  p.monete += soldi
  p.consegnati += m.n
  if (p.conto) p.conto(soldi, m)
  P.racconta(p, 'venduto', { id: m.id, soldi, carico: m.carico })
  Object.assign(m, { stato: 'torna', carico: {}, n: 0 })
}
export function muovi(p, dt) {
  for (const m of p.mezzi) {
    const d = mezzi[m.id]
    if (m.stato === 'fermo') {
      if (!d.da_solo) continue
      const { n, finisce } = caricoPronto(p, m)
      m.pronti = n
      m.attesa = n ? m.attesa + dt : 0
      if (n >= d.porta || finisce || m.attesa >= d.attesa_s) parti(p, m)
      // un mezzo alla volta carica: gli altri della stessa via aspettano
      if (m.stato === 'fermo') for (const x of p.mezzi) if (x !== m && x.id === m.id && x.stato === 'fermo') x.attesa = 0
      continue
    }
    m.t += dt / d.viaggio_s
    if (m.stato === 'va' && m.t >= 0.5) {
      vendi(p, m)
      controlla(p)
    }
    if (m.t >= 1) Object.assign(m, { stato: 'fermo', t: 0, attesa: 0 })
  }
}

// ------------------------------------------------------------ le missioni
export const obiettivo = (p) => {
  const m = missioneDi(p)
  if (m.compra) return [Math.min(p.monete, mezzi[m.compra].prezzo), mezzi[m.compra].prezzo]
  if (m.lotto) {
    const n = valle.lotti.find((l) => l.id === m.lotto).prezzo
    return [Math.min(p.monete, n), n]
  }
  return Object.entries(m.vuole).reduce(([a, b], [id, n]) => [a + (p.fatto[id] || 0), b + n], [0, 0])
}
export function controlla(p) {
  const m = missioneDi(p)
  const fatta = m.compra ? quantiMezzi(p, m.compra) > 0 : m.lotto ? p.lotti.includes(m.lotto) : Object.entries(m.vuole).every(([id, n]) => (p.fatto[id] || 0) >= n)
  if (!fatta) return
  p.monete += m.premio
  p.fatto = {}
  if (m.ordine) p.ordine = nuovoOrdine(p, m.ordine + 1)
  else {
    for (const x of m.sblocca) if (!p.sblocchi.includes(x)) p.sblocchi.push(x)
    p.missione++
    if (m.compra) {
      p.fase = mezzi[m.compra].fase
      for (const l of valle.lotti) if (l.fase === p.fase && !l.prezzo && !p.lotti.includes(l.id)) p.lotti.push(l.id)
      p.disegno++
    }
    if (p.missione >= missioni.elenco.length) p.ordine = nuovoOrdine(p, 1)
  }
  P.racconta(p, 'missione', { missione: m, fase: m.compra ? p.fase : 0 })
  if (missioneDi(p).lotto || missioneDi(p).compra) controlla(p)
}
// Finite le missioni le citta' continuano a ordinare, sempre un po' di piu'.
function nuovoOrdine(p, k) {
  const O = missioni.ordini
  const id = O.roba[(k * 2 + 1) % O.roba.length]
  const citta = O.citta[k % O.citta.length]
  const valore = O.valore * Math.pow(O.cresce, k - 1)
  const n = Math.max(50, Math.round(valore / roba[id].prezzo / 50) * 50)
  return { id: 'ordine' + k, ordine: k, fase: p.fase, nome: 'Ordine da ' + citta, testo: 'Spedisci ' + n + ' ' + roba[id].nome.toLowerCase(), vuole: { [id]: n }, premio: Math.round((n * roba[id].prezzo * O.premio) / 100) * 100, sblocca: [] }
}
