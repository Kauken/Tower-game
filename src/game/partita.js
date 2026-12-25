// Le regole della valle. Qui non si disegna e non si tocca lo schermo: lo
// stesso codice gira nel simulatore (strumenti/simula.mjs).
//
// La valle e' un elenco di celle. Una cella e' vuota (null) oppure ha dentro
// una cosa sola: erba, albero, masso, vena, campo, edificio. Le cose larghe
// stanno nella cella in alto a sinistra e segnano le altre come 'parte'.
// Quello che si muove da solo sta in trasporti.js.

import { valle, roba, natura, edifici, ricette, traguardi, LARGA, ALTA, indice, colonna, riga } from './config.js'
import * as M from './trasporti.js'

export const VERSIONE = 2
export { indice, colonna, riga }
const dentro = (c, r) => c >= 0 && r >= 0 && c < LARGA && r < ALTA
const segno = (i) => valle.legenda[valle.mappa[riga(i)][colonna(i)]]
export const acqua = (i) => segno(i) === 'acqua'
export const regioneDi = (r) => valle.regioni.find((x) => r <= x.fino_riga)
export const aperta = (p, i) => regioneDi(riga(i)).era <= p.era
const fra = (a, b) => a + Math.random() * (b - a)
export const ha = (p, id) => p.sblocchi.includes(id) || edifici[id]?.decoro <= p.era

export function creaPartita() {
  const p = {
    versione: VERSIONE, era: 1, tempo: 0, roba: {}, sblocchi: [], fatti: [], consegne: {}, celle: [],
    folletto: null, prossimoFolletto: natura.folletto.ogni_s[0], visti: [], raccolti: 0, nastri: [], coperte: {}, fioriture: 0, eventi: []
  }
  for (let i = 0; i < LARGA * ALTA; i++) p.celle.push(nasce(i))
  for (let i = 0; i < LARGA * ALTA; i++) {
    const s = segno(i)
    if ((s === 'casa' || s === 'grande') && !p.celle[i]) occupa(p, i, { t: s, lato: s === 'casa' ? 2 : 3 })
  }
  return p
}

function nasce(i) {
  const s = segno(i)
  if (s === 'erba') return { t: 'erba', alta: true, fra: 0 }
  if (s === 'quercia' || s === 'pino' || s === 'ciliegio') return { t: 'albero', specie: s, vita: natura.albero.colpi, cresce: 1 }
  if (s === 'masso') return { t: 'masso', vita: natura.masso.colpi }
  if (natura.vene[s]) return { t: 'vena', id: s, vita: natura.vene[s].colpi }
  if (s === 'cristallo') return { t: 'cristallo', carica: 1 }
  return null
}

function occupa(p, i, cosa) {
  for (let r = 0; r < cosa.lato; r++) for (let c = 0; c < cosa.lato; c++) p.celle[i + r * LARGA + c] = { t: 'parte', di: i }
  p.celle[i] = cosa
}

// Le celle dove passa un nastro (1) o il giro della mietitrice (2).
export function segnaCoperte(p) {
  p.coperte = {}
  for (const o of p.celle) if (o?.giro) for (const i of o.giro) p.coperte[i] = 2
  for (const n of p.nastri) for (const i of n.via) p.coperte[i] = 1
}

export const ancora = (p, i) => (p.celle[i]?.t === 'parte' ? p.celle[i].di : i)
export const cosaIn = (p, i) => p.celle[ancora(p, i)]
export const racconta = (p, tipo, dati) => p.eventi.push({ tipo, ...dati })

// ---------------------------------------------------------------- il paniere

// Contati una volta e tenuti da parte: li chiede ogni nastro a ogni passo.
const contati = new WeakMap()
export const posti = (p) => {
  let n = contati.get(p)
  if (n === undefined) {
    n = traguardi.paniere
    for (const o of p.celle) if (o?.t === 'edificio' && edifici[o.id].posti) n += edifici[o.id].posti
    contati.set(p, n)
  }
  return n
}
export const quanti = (p, id) => p.roba[id] || 0
export const spazio = (p, id) => (roba[id].senza_limite ? 1e9 : Math.max(0, posti(p) - quanti(p, id)))

// muto: e' arrivato da solo, non serve farlo volare nel paniere.
export function metti(p, id, n, i, muto) {
  const entra = Math.min(n, spazio(p, id))
  if (entra > 0) {
    p.roba[id] = quanti(p, id) + entra
    if (!p.visti.includes(id)) p.visti.push(id)
    racconta(p, muto ? 'arrivato' : 'preso', { id, n: entra, i })
  }
  return entra
}
const pieno = (p, id, i) => {
  if (spazio(p, id) > 0) return false
  racconta(p, 'pieno', { id, i })
  return true
}
export const bastano = (p, costo) => Object.entries(costo).every(([id, n]) => quanti(p, id) >= n)
const paga = (p, costo) => {
  for (const [id, n] of Object.entries(costo)) p.roba[id] -= n
}

// ------------------------------------------------------------------ il dito

// Quale gesto comincia chi appoggia il dito qui? Quello che hai in mano vale
// solo dove ha senso; altrove il dito fa quello che la cosa chiede. Se la
// risposta e' null, il dito sposta la vista.
export function gestoPer(p, i, mano) {
  if (!aperta(p, i)) return null
  const o = cosaIn(p, i)
  if (p.coperte[i] === 1) return null
  if (mano.tipo === 'zappa' && !o && !acqua(i)) return 'zappa'
  if (mano.tipo === 'zappa' && o?.t === 'erba') return 'zappa'
  if (mano.tipo === 'zappa' && o?.t === 'campo') return 'spiana'
  if (mano.tipo === 'seme' && o?.t === 'campo' && !o.seme) return 'semina'
  if (mano.tipo === 'ghianda' && piantabile(p, i)) return 'pianta'
  if (!o) return null
  if (o.t === 'erba') return o.alta ? 'falcia' : null
  if (o.t === 'albero') return o.cresce >= 1 ? 'colpisci' : null
  if (o.t === 'masso' || o.t === 'vena') return 'colpisci'
  if (o.t === 'cristallo') return 'cogli'
  if (o.t === 'campo') return o.seme ? 'cura' : null
  if (o.t === 'edificio') return ricettaDi(o) ? 'servi' : 'apri'
  if (o.t === 'grande' || o.t === 'casa') return 'apri'
  return null
}
// mia: la costruzione che si sta spostando non fa ingombro a se stessa.
const libera = (p, i, mia) => !acqua(i) && p.coperte[i] !== 1 && (!p.celle[i] || (p.celle[i].t === 'erba' && !p.celle[i].alta) || (mia !== undefined && ancora(p, i) === mia))
const piantabile = (p, i) => libera(p, i) && !p.coperte[i] && aperta(p, i)

// La ricetta di una macchina. La trivella e l'officina ce l'hanno a seconda di
// dove stanno o di cosa gli hai chiesto: si preparano una volta sola.
const speciali = {}
export function ricettaDi(o) {
  const e = edifici[o.id]
  if (!e) return null
  if (e.ricetta) return e.ricetta
  if (o.scava) return (speciali[o.scava] ||= { dentro: {}, fuori: { [o.scava]: 1 }, s: e.scava_s })
  if (o.fa) return (speciali['banco_' + o.fa] ||= { ...ricette[o.fa], s: ricette[o.fa].s * e.officina })
  return null
}

// Applica il gesto a una cella. Dice se ha fatto qualcosa.
export function applica(p, gesto, i, mano) {
  if (!aperta(p, i)) return false
  const a = ancora(p, i)
  const o = p.celle[a]
  if (gesto === 'falcia') return o?.t === 'erba' && o.alta && falcia(p, i, o)
  if (gesto === 'colpisci') return !!o && ((o.t === 'albero' && o.cresce >= 1) || o.t === 'masso' || o.t === 'vena') && colpisci(p, i, o)
  if (gesto === 'cura') return o?.t === 'campo' && !!o.seme && cura(p, i, o, mano)
  if (gesto === 'servi') return o?.t === 'edificio' && !!ricettaDi(o) && servi(p, a, o)
  if (gesto === 'cogli') return o?.t === 'cristallo' && cogli(p, i, o)
  if (gesto === 'zappa') {
    if (o?.t === 'erba' && o.alta) {
      racconta(p, 'falciato', { i })
      for (const [id, n] of Object.entries(natura.erba.da)) metti(p, id, n, i)
    } else if (!libera(p, i)) return false
    p.celle[i] = { t: 'campo', seme: null, cresce: 0, acqua: false, bevuto: 0 }
    racconta(p, 'zappato', { i })
    return true
  }
  if (gesto === 'spiana') {
    if (o?.t !== 'campo') return false
    if (o.seme && o.cresce >= 1) metti(p, o.seme, natura.semi[o.seme].resa, i)
    p.celle[i] = null
    racconta(p, 'zappato', { i })
    return true
  }
  if (gesto === 'semina') {
    if (o?.t !== 'campo' || o.seme) return false
    semina(o, mano.id)
    racconta(p, 'seminato', { i })
    return true
  }
  if (gesto === 'pianta') {
    if (!piantabile(p, i) || quanti(p, 'ghianda') < 1) return false
    p.roba.ghianda--
    p.piantato = true
    const specie = ['quercia', 'quercia', 'ciliegio', 'pino'][(Math.random() * 4) | 0]
    p.celle[i] = { t: 'albero', specie, vita: natura.albero.colpi, cresce: 0 }
    racconta(p, 'seminato', { i })
    return true
  }
  return false
}

export const semina = (o, id) => Object.assign(o, { seme: id, cresce: 0, acqua: false, bevuto: 0 })

export function cogli(p, i, o, muto) {
  if (!(o.carica >= 1)) return false
  if (!muto && pieno(p, 'cristallo', i)) return false
  o.carica = 0
  racconta(p, 'colto', { i, muto })
  for (const [id, n] of Object.entries(natura.cristallo.da)) metti(p, id, n, i, muto)
  return true
}

export function falcia(p, i, o, muto) {
  if (!muto && pieno(p, 'fibra', i)) return false
  o.alta = false
  o.fra = fra(...natura.erba.ricresce_s)
  racconta(p, 'falciato', { i, muto })
  for (const [id, n] of Object.entries(natura.erba.da)) metti(p, id, n, i, muto)
  return true
}

function colpisci(p, i, o) {
  const def = o.t === 'albero' ? natura.albero : o.t === 'masso' ? natura.masso : natura.vene[o.id]
  if (def.chiusa) {
    racconta(p, 'nota', { testo: def.chiusa, i })
    return false
  }
  if (pieno(p, Object.keys(def.da)[0], i)) return false
  o.vita -= natura.attrezzi.colpo[ha(p, 'ascia2') ? 1 : 0]
  racconta(p, 'colpo', { i, su: o.t, specie: o.specie || o.id })
  if (o.vita > 0) return true
  for (const [id, n] of Object.entries(def.da)) metti(p, id, n, i)
  if (o.t === 'vena') {
    o.vita = def.colpi
    return true
  }
  if (o.t === 'albero' && Math.random() < natura.albero.ghianda_in_piu) metti(p, 'ghianda', 1, i)
  p.celle[i] = null
  racconta(p, 'caduto', { i, su: o.t, specie: o.specie })
  return true
}

export const assetato = (o) => !o.acqua && o.cresce < 1 && (o.bevuto === 0 || o.cresce >= natura.sete_a)
const bagna = (o) => {
  o.acqua = true
  o.bevuto++
}

function cura(p, i, o, mano) {
  if (o.cresce >= 1) {
    const id = o.seme
    // A paniere pieno il campo si libera lo stesso: se restasse occupato, un
    // orto tutto maturo della verdura sbagliata bloccherebbe la valle.
    if (spazio(p, id) <= 0) racconta(p, 'avanzo', { id, i })
    p.raccolti++
    racconta(p, 'raccolto', { i, id })
    metti(p, id, natura.semi[id].resa, i)
    // Con la sacca il campo si risemina da solo: con quello che hai in mano, o con lo stesso di prima.
    semina(o, ha(p, 'sacca') ? (mano?.tipo === 'seme' ? mano.id : id) : null)
    return true
  }
  if (!assetato(o)) return false
  bagna(o)
  racconta(p, 'bagnato', { i })
  return true
}

// Il premio della passata lunga: ogni tot raccolti senza staccare il dito.
export function premioPassata(p, id, i) {
  if (metti(p, id, natura.passata.premio, i)) racconta(p, 'passata', { id, i })
}

// Riempie una macchina e ne svuota il cassetto senza fare rumore.
export function rifornisci(p, o, riserva) {
  const q = ricettaDi(o)
  if (!q) return false
  let fatto = false
  for (const id in q.fuori) {
    const n = Math.min(o.fuori[id] || 0, spazio(p, id))
    if (n > 0) {
      o.fuori[id] -= n
      metti(p, id, n, null, true)
      fatto = true
    }
  }
  for (const id in q.dentro) {
    const n = Math.min(edifici[o.id].capienza - (o.dentro[id] || 0), quanti(p, id) - riserva)
    if (n > 0) {
      p.roba[id] -= n
      o.dentro[id] = (o.dentro[id] || 0) + n
      fatto = true
    }
  }
  return fatto
}

// Cosa manca a una macchina ferma, detto con parole.
export function perche(p, i, o) {
  const q = ricettaDi(o)
  if (edifici[o.id].officina && !o.fa) return 'Scegli cosa deve fabbricare'
  if (o.ferma) return 'L\'hai fermata tu'
  if (!q) return ''
  if (o.stato === 'lavora') return 'Sta lavorando'
  if (o.stato === 'piena') return 'È piena: ritira quello che ha fatto'
  if (o.stato === 'solo') return 'Vuole lavanda qui vicino'
  const manca = Object.keys(q.dentro).filter((id) => !(o.dentro[id] >= q.dentro[id]))
  return manca.length ? 'Le serve: ' + manca.map((id) => roba[id].nome.toLowerCase()).join(', ') : 'Sta per partire'
}

// Un tocco su una macchina: prende quello che ha fatto e la riempie.
function servi(p, i, o) {
  const e = edifici[o.id]
  const q = ricettaDi(o)
  let fatto = false
  for (const id of Object.keys(q.fuori)) {
    const n = Math.min(o.fuori[id] || 0, spazio(p, id))
    if (n > 0) {
      o.fuori[id] -= n
      metti(p, id, n, i)
      fatto = true
    } else if (o.fuori[id] > 0) pieno(p, id, i)
  }
  for (const id of Object.keys(q.dentro)) {
    const n = Math.min(e.capienza - (o.dentro[id] || 0), quanti(p, id))
    if (n > 0) {
      p.roba[id] -= n
      o.dentro[id] = (o.dentro[id] || 0) + n
      racconta(p, 'versato', { id, n, i })
      fatto = true
    }
  }
  if (!fatto) racconta(p, 'nota', { testo: e.nome + '. ' + perche(p, i, o), i })
  return fatto
}

// --------------------------------------------------------------- costruire

export function forza(p) {
  let data = 0
  let usata = 0
  for (const o of p.celle) {
    if (o?.t !== 'edificio') continue
    data += edifici[o.id].forza || 0
    usata += edifici[o.id].usa || 0
  }
  return { data, usata }
}

export function divieto(p, id) {
  const e = edifici[id]
  if (e.massimo && p.celle.filter((o) => o?.t === 'edificio' && o.id === id).length >= e.massimo) return 'Ne basta uno'
  if (!bastano(p, e.costo)) return 'Ti manca: ' + Object.entries(e.costo).filter(([k, n]) => quanti(p, k) < n).map(([k, n]) => n - quanti(p, k) + ' ' + roba[k].nome.toLowerCase()).join(', ')
  if (e.usa) {
    const f = forza(p)
    if (f.data - f.usata < e.usa) return 'Non basta la forza: serve un\'altra ruota' + (ha(p, 'caldaia') ? ' o una caldaia' : '')
  }
  return null
}

// Il contorno di una costruzione, cella per cella.
function* bordo(i, lato) {
  const c0 = colonna(i)
  const r0 = riga(i)
  for (let k = 0; k < lato; k++) for (const [c, r] of [[c0 - 1, r0 + k], [c0 + lato, r0 + k], [c0 + k, r0 - 1], [c0 + k, r0 + lato]]) if (dentro(c, r)) yield indice(c, r)
}
const venaAccanto = (p, i, lato) => {
  let trovata = null
  for (const j of bordo(i, lato)) if (p.celle[j]?.t === 'vena' && (!trovata || p.celle[j].id === 'vena_rame')) trovata = p.celle[j].id
  return trovata
}
export function siMette(p, id, i, mia) {
  const { lato, riva, accanto } = edifici[id]
  const c0 = colonna(i)
  const r0 = riga(i)
  if (!dentro(c0, r0) || !dentro(c0 + lato - 1, r0 + lato - 1)) return false
  for (let r = r0; r < r0 + lato; r++) for (let c = c0; c < c0 + lato; c++) {
    const j = indice(c, r)
    // l'erba alta si falcia da sola quando ci si costruisce sopra
    if ((!libera(p, j, mia) && p.celle[j]?.t !== 'erba') || p.coperte[j] || !aperta(p, j)) return false
  }
  if (accanto) return !!venaAccanto(p, i, lato)
  if (!riva) return true
  for (const j of bordo(i, lato)) if (acqua(j)) return true
  return false
}

// Il dito non e' preciso: si prende il posto buono piu' vicino a dove tocca.
export function postoVicino(p, id, x, y, mia) {
  const lato = edifici[id].lato
  let meglio = -1
  let d0 = 1.7
  for (let r = Math.floor(y - lato - 1); r <= y + 1; r++) for (let c = Math.floor(x - lato - 1); c <= x + 1; c++) {
    const d = Math.hypot(c + lato / 2 - x, r + lato / 2 - y)
    if (d < d0 && dentro(c, r) && siMette(p, id, indice(c, r), mia)) {
      d0 = d
      meglio = indice(c, r)
    }
  }
  return meglio
}

export function costruisci(p, id, i) {
  if (divieto(p, id) || !siMette(p, id, i)) return false
  paga(p, edifici[id].costo)
  const o = { t: 'edificio', id, lato: edifici[id].lato, dentro: {}, fuori: {}, fatto: 0, stato: 'vuota' }
  if (edifici[id].accanto) o.scava = Object.keys(natura.vene[venaAccanto(p, i, o.lato)].da)[0]
  occupa(p, i, o)
  contati.delete(p)
  racconta(p, 'costruito', { i, id })
  return true
}

// Chi puntava a questa costruzione adesso punta a quella nuova, o a niente.
function stacca(p, a, nuova) {
  M.togliNastri(p, (n) => n.da === a || n.a === a)
  for (const o of p.celle) if (o?.tappe) o.tappe = o.tappe.map((x) => (x === a ? nuova : x)).filter((x) => x >= 0)
}

// Spostare porta con se' tutto quello che c'e' dentro.
export function sposta(p, a, i) {
  const o = p.celle[a]
  if (o?.t !== 'edificio' || !siMette(p, o.id, i, a)) return false
  if (a === i) return true
  for (let k = 0; k < p.celle.length; k++) if (p.celle[k]?.di === a) p.celle[k] = null
  p.celle[a] = null
  if (edifici[o.id].accanto) {
    const scava = Object.keys(natura.vene[venaAccanto(p, i, o.lato)].da)[0]
    if (scava !== o.scava) for (const [id, n] of Object.entries(o.fuori)) p.roba[id] = quanti(p, id) + n
    if (scava !== o.scava) o.fuori = {}
    o.scava = scava
  }
  delete o.g
  delete o.d
  occupa(p, i, o)
  stacca(p, a, i)
  racconta(p, 'costruito', { i, id: o.id })
  return true
}

// Cosa fabbrica l'officina. Quello che aveva dentro torna nel paniere.
export function scegliLavoro(p, i, id) {
  const o = p.celle[i]
  if (o.fa === id) return
  for (const mucchio of [o.dentro, o.fuori]) for (const [k, n] of Object.entries(mucchio)) p.roba[k] = quanti(p, k) + n
  Object.assign(o, { fa: id, dentro: {}, fuori: {}, fatto: 0 })
  M.togliNastri(p, (n) => (n.da === i || n.a === i) && M.nonSiCollega({ ...p, nastri: [] }, n.da, n.a))
}

// Smontare rende tutto: spostare una cosa non deve mai costare.
export function smonta(p, i) {
  const a = ancora(p, i)
  const o = p.celle[a]
  if (o?.t !== 'edificio') return false
  const e = edifici[o.id]
  if (e.forza) {
    const f = forza(p)
    if (f.data - e.forza < f.usata) {
      racconta(p, 'nota', { testo: 'Le macchine hanno bisogno della sua forza', i: a })
      return false
    }
  }
  stacca(p, a, -1)
  for (let k = 0; k < p.celle.length; k++) if (p.celle[k]?.di === a) p.celle[k] = null
  p.celle[a] = null
  contati.delete(p)
  segnaCoperte(p)
  for (const mucchio of [e.costo, o.dentro, o.fuori]) for (const [id, n] of Object.entries(mucchio)) p.roba[id] = quanti(p, id) + n
  racconta(p, 'smontato', { i: a })
  return true
}

export function fabbrica(p, id) {
  const r = ricette[id]
  if (!ha(p, id) || !bastano(p, r.dentro) || spazio(p, id) < 1) return false
  paga(p, r.dentro)
  for (const [k, n] of Object.entries(r.fuori)) metti(p, k, n, null)
  racconta(p, 'fabbricato', { id })
  return true
}

// ---------------------------------------------------------------- traguardi

// Finiti i traguardi l'Albero continua a fiorire, chiedendo ogni volta un po' di piu'.
function fioritura(p) {
  const F = traguardi.fioriture
  const n = p.fioriture
  const vuole = {}
  for (const [id, q] of Object.entries(F.giri[n % F.giri.length])) vuole[id] = Math.round((q * (1 + F.cresce * n)) / 2) * 2
  const premio = n < F.massimo ? 'Tutte le piante crescono il ' + Math.round(F.bonus * 100) + '% più in fretta' : 'Una fioritura in più sull\'Albero'
  return { id: 'fioritura' + n, nome: F.nome + ' ' + (n + 1), testo: F.testo, vuole, sblocca: [], premio, dopo: [], fioritura: true }
}
export const spinta = (p) => 1 + traguardi.fioriture.bonus * Math.min(p.fioriture, traguardi.fioriture.massimo)
export const attivi = (p) => {
  const v = traguardi.elenco.filter((t) => !p.fatti.includes(t.id) && t.dopo.every((d) => p.fatti.includes(d)))
  return v.length ? v : [fioritura(p)]
}
export const consegnato = (p, t, id) => p.consegne[t.id]?.[id] || 0

export function consegna(p, idTraguardo) {
  const t = attivi(p).find((x) => x.id === idTraguardo)
  if (!t) return false
  const c = (p.consegne[t.id] ||= {})
  let dato = false
  for (const [id, n] of Object.entries(t.vuole)) {
    const k = Math.min(n - (c[id] || 0), quanti(p, id))
    if (k <= 0) continue
    p.roba[id] -= k
    c[id] = (c[id] || 0) + k
    dato = true
    racconta(p, 'consegnato', { id, n: k })
  }
  if (Object.entries(t.vuole).every(([id, n]) => c[id] >= n)) {
    if (t.fioritura) p.fioriture++
    else p.fatti.push(t.id)
    delete p.consegne[t.id]
    for (const s of t.sblocca) if (!p.sblocchi.includes(s)) p.sblocchi.push(s)
    if (t.grande) p.era++
    racconta(p, t.grande ? 'era' : 'traguardo', { traguardo: t })
  }
  return dato
}

// ----------------------------------------------------------- il tempo passa

export function passo(p, dt) {
  p.tempo += dt
  const cresce = spinta(p)
  for (let i = 0; i < p.celle.length; i++) {
    const o = p.celle[i]
    if (!o) continue
    if (o.t === 'campo') {
      if (o.seme && o.cresce < 1 && o.acqua) {
        const prima = o.cresce
        o.cresce = Math.min(1, o.cresce + (dt * cresce) / natura.semi[o.seme].cresce_s)
        if (o.bevuto === 1 && prima < natura.sete_a && o.cresce >= natura.sete_a) {
          o.cresce = natura.sete_a
          o.acqua = false
        }
        if (o.cresce >= 1) racconta(p, 'maturo', { i })
      }
    } else if (o.t === 'albero') {
      if (o.cresce < 1) o.cresce = Math.min(1, o.cresce + dt / natura.albero.cresce_s)
    } else if (o.t === 'erba') {
      if (!o.alta && (o.fra -= dt) <= 0) o.alta = true
    } else if (o.t === 'cristallo') {
      if (o.carica < 1) o.carica = Math.min(1, o.carica + dt / natura.cristallo.ricresce_s)
    } else if (o.t === 'edificio') lavora(p, i, o, dt)
  }
  M.muoviNastri(p, dt)
  const F = natura.folletto
  if (p.folletto) {
    p.folletto.resta -= dt
    if (p.folletto.resta <= 0) p.folletto = null
  } else if ((p.prossimoFolletto -= dt) <= 0 && p.fatti.length > 1) {
    p.prossimoFolletto = fra(...F.ogni_s)
    p.folletto = { c: fra(2, 11), r: fra(22, 30), resta: F.resta_s }
  }
}

function lavora(p, i, o, dt) {
  const e = edifici[o.id]
  if (e.annaffia) {
    o.fatto += dt
    if (o.fatto < 0.8) return
    o.fatto = 0
    const c0 = colonna(i)
    const r0 = riga(i)
    for (let r = r0 - 2; r <= r0 + 2; r++) for (let c = c0 - 2; c <= c0 + 2; c++) {
      if (!dentro(c, r) || Math.hypot(c - c0, r - r0) > e.annaffia) continue
      const x = p.celle[indice(c, r)]
      if (x?.t === 'campo' && x.seme && assetato(x)) {
        bagna(x)
        racconta(p, 'spruzzo', { i, su: indice(c, r) })
      }
    }
    return
  }
  if (e.mietitrice) return M.muoviMietitrice(p, o, dt)
  if (e.custode) return M.muoviCustode(p, i, o, dt)
  if (e.dirigibile) return M.muoviDirigibile(p, i, o, dt)
  const q = ricettaDi(o)
  if (!q) return
  if (o.ferma) {
    o.stato = 'ferma'
    return
  }
  const uscita = Object.keys(q.fuori)[0]
  if ((o.fuori[uscita] || 0) + q.fuori[uscita] > e.capienza) o.stato = 'piena'
  else if (!Object.entries(q.dentro).every(([id, n]) => o.dentro[id] >= n)) o.stato = 'vuota'
  else if (e.vicino && !seminatoVicino(p, i, e.vicino)) o.stato = 'solo'
  else {
    o.stato = 'lavora'
    o.fatto += dt / q.s
    if (o.fatto >= 1) {
      o.fatto = 0
      for (const [id, n] of Object.entries(q.dentro)) o.dentro[id] -= n
      for (const [id, n] of Object.entries(q.fuori)) o.fuori[id] = (o.fuori[id] || 0) + n
      racconta(p, 'prodotto', { i, id: uscita })
    }
  }
}

function seminatoVicino(p, i, { seme, raggio }) {
  const c0 = colonna(i)
  const r0 = riga(i)
  for (let r = r0 - 3; r <= r0 + 3; r++) for (let c = c0 - 3; c <= c0 + 3; c++) {
    if (dentro(c, r) && p.celle[indice(c, r)]?.seme === seme && Math.hypot(c - c0, r - r0) <= raggio) return true
  }
  return false
}

export function prendiFolletto(p) {
  if (!p.folletto) return
  const scelte = p.visti.filter((id) => id !== 'ghianda' && spazio(p, id) > 0)
  const id = scelte[(Math.random() * scelte.length) | 0] || 'fibra'
  p.folletto = null
  metti(p, id, natura.folletto.regalo, null)
  racconta(p, 'regalo', { id, n: natura.folletto.regalo })
}

// ------------------------------------------------------------- salvataggio

export const impacchetta = (p) => JSON.stringify({ ...p, eventi: [], folletto: null, salvatoIl: Date.now() })

// La valle di prima era piu' bassa di otto righe, in cima. Le righe di casa
// scendono di otto, quelle alte rinascono sulla mappa nuova.
function daUno(p) {
  const VECCHIE = 11
  const GIU = 8
  const celle = []
  for (let i = 0; i < LARGA * ALTA; i++) celle.push(nasce(i))
  p.roba ||= {}
  p.celle.forEach((o, i) => {
    if (riga(i) >= VECCHIE) celle[i + GIU * LARGA] = o?.di === undefined ? o : { ...o, di: o.di + GIU * LARGA }
    else if (o?.t === 'edificio') for (const mucchio of [edifici[o.id]?.costo || {}, o.dentro, o.fuori]) for (const [id, n] of Object.entries(mucchio)) p.roba[id] = (p.roba[id] || 0) + n
  })
  celle.forEach((o, i) => {
    if (o?.t === 'parte' && celle[o.di]?.lato === undefined) celle[i] = null
  })
  return { ...p, versione: 2, celle, nastri: [], coperte: {}, fioriture: 0 }
}

export function riapri(testo) {
  let p = JSON.parse(testo)
  if (p.versione === 1 && p.celle.length === LARGA * 34) p = daUno(p)
  if (p.versione !== VERSIONE || p.celle.length !== LARGA * ALTA) throw new Error('salvataggio di un\'altra versione')
  // Una cosa tolta dalla configurazione sparisce, il resto della valle resta.
  p.celle.forEach((o, i) => {
    if ((o?.t === 'edificio' && !edifici[o.id]) || (o?.t === 'campo' && o.seme && !natura.semi[o.seme])) p.celle[i] = null
  })
  for (const t of traguardi.elenco) if (p.fatti.includes(t.id)) for (const x of t.sblocca) if (!p.sblocchi.includes(x)) p.sblocchi.push(x)
  p.nastri = p.nastri.filter((n) => p.celle[n.da]?.t === 'edificio' && p.celle[n.a]?.t === 'edificio')
  segnaCoperte(p)
  p.eventi = []
  // Mentre non c'eri crescono i campi e lavorano le macchine, fino a un tetto.
  const via = Math.min(valle.tetto_fuori_s, Math.max(0, (Date.now() - p.salvatoIl) / 1000))
  const prima = { ...p.roba }
  for (let t = 0; t < via; t += 1) {
    passo(p, 1)
    p.eventi.length = 0
  }
  const arrivati = Object.entries(p.roba).map(([id, n]) => [id, n - (prima[id] || 0)]).filter(([, n]) => n > 0)
  return { p, via, arrivati }
}
