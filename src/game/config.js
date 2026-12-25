// Tutta la configurazione passa da qui. Se e' incoerente il gioco si ferma
// all'avvio con un errore in italiano: meglio di una valle vuota e muta.

import valle from '../../config/valle.json'
import roba from '../../config/roba.json'
import natura from '../../config/natura.json'
import edifici from '../../config/edifici.json'
import ricette from '../../config/ricette.json'
import traguardi from '../../config/traguardi.json'

export { valle, roba, natura, edifici, ricette, traguardi }

export const LARGA = valle.mappa[0].length
export const ALTA = valle.mappa.length
export const CELLA = valle.cella
export const indice = (c, r) => r * LARGA + c
export const colonna = (i) => i % LARGA
export const riga = (i) => (i / LARGA) | 0

const ALTRI_SBLOCCHI = ['zappa', 'falce2', 'acqua2', 'cesto2', 'ascia2', 'sacca']

export function trovaErrori() {
  const errori = []
  const no = (dove, cosa) => errori.push(dove + ': ' + cosa)
  const controlla = (dove, quanti) => {
    for (const [id, n] of Object.entries(quanti || {})) {
      if (!roba[id]) no(dove, 'il materiale "' + id + '" non esiste')
      if (!(n > 0)) no(dove, '"' + id + '" deve essere maggiore di zero')
    }
  }
  const ricetta = (dove, r) => {
    controlla(dove, r.dentro)
    controlla(dove, r.fuori)
    if (!(r.s > 0)) no(dove, 'manca il tempo')
    if (Object.keys(r.dentro).length > 3) no(dove, 'piu\' di tre ingredienti')
    for (const id of Object.keys(r.fuori)) if (r.dentro[id]) no(dove, 'produce "' + id + '", che e\' anche un suo ingrediente')
  }
  valle.mappa.forEach((riga, i) => {
    if (riga.length !== LARGA) no('valle, riga ' + i, 'e\' lunga ' + riga.length + ' invece di ' + LARGA)
    for (const s of riga) if (!valle.legenda[s]) no('valle, riga ' + i, 'il segno "' + s + '" non e\' nella legenda')
  })
  controlla('erba', natura.erba.da)
  controlla('albero', natura.albero.da)
  controlla('masso', natura.masso.da)
  for (const [k, v] of Object.entries(natura.vene)) controlla(k, v.da)
  // Un numero dimenticato qui ferma un mezzo senza dirlo a nessuno.
  const NUMERI = {
    nastro: ['celle_al_s', 'distanza', 'lungo_massimo', 'riserva', 'costo_acqua', 'costo_incrocio', 'costo_campo', 'costo_curva'],
    mietitrice: ['giro_massimo', 'aggira'],
    dirigibile: ['tappe_massime']
  }
  for (const [k, v] of Object.entries(NUMERI)) for (const n of v) if (!(natura[k]?.[n] > 0)) no('natura, ' + k, 'manca il numero "' + n + '"')
  for (const [k, e] of Object.entries(edifici)) if (!['lavoro', 'aiuti', 'abbellire'].includes(e.gruppo)) no(k, 'gruppo "' + e.gruppo + '" sconosciuto: lavoro, aiuti o abbellire')
  for (const k of Object.keys(natura.semi)) if (!roba[k]) no('semi', '"' + k + '" non e\' fra i materiali')
  for (const [k, e] of Object.entries(edifici)) {
    controlla(k, e.costo)
    if (e.ricetta) ricetta(k, e.ricetta)
    if ((e.ricetta || e.officina || e.scava_s) && !(e.capienza > 0)) no(k, 'manca la capienza')
    if (e.usa && e.forza) no(k, 'da\' e usa forza insieme')
  }
  for (const [k, r] of Object.entries(ricette)) ricetta('ricetta ' + k, r)

  // Ogni traguardo si deve poter raggiungere con quello che e' gia' aperto.
  const ids = traguardi.elenco.map((t) => t.id)
  const aperti = new Set()
  const fatti = new Set()
  const siFa = (id, era) =>
    ['fibra', 'legno', 'pietra', 'ghianda'].includes(id) || (id === 'argilla' && era >= 2) || (id === 'rame' && era >= 3 && aperti.has('trivella')) || (id === 'cristallo' && era >= 4) ||
    (natura.semi[id] && aperti.has(id)) || (ricette[id] && aperti.has(id) && Object.keys(ricette[id].dentro).every((x) => siFa(x, era))) ||
    Object.entries(edifici).some(([k, e]) => aperti.has(k) && e.ricetta?.fuori[id] && [...Object.keys(e.costo), ...Object.keys(e.ricetta.dentro)].every((x) => siFa(x, era)))
  for (const t of traguardi.elenco) {
    controlla('traguardo ' + t.id, t.vuole)
    for (const d of t.dopo) {
      if (!ids.includes(d)) no('traguardo ' + t.id, 'aspetta "' + d + '", che non esiste')
      else if (!fatti.has(d)) no('traguardo ' + t.id, 'aspetta "' + d + '", che viene dopo di lui')
    }
    for (const id of Object.keys(t.vuole)) if (roba[id] && !siFa(id, t.era)) no('traguardo ' + t.id, 'chiede "' + id + '", che a quel punto non si puo\' ancora fare')
    for (const s of t.sblocca) {
      if (!edifici[s] && !ricette[s] && !natura.semi[s] && !ALTRI_SBLOCCHI.includes(s)) no('traguardo ' + t.id, 'sblocca "' + s + '", che non esiste')
      aperti.add(s)
    }
    fatti.add(t.id)
  }
  if (traguardi.ere.length !== traguardi.elenco.filter((t) => t.grande).length + 1) no('traguardi', 'le ere non sono una piu\' dei risvegli')
  for (const giro of traguardi.fioriture.giri) {
    controlla('fioriture', giro)
    for (const id of Object.keys(giro)) if (roba[id] && !siFa(id, 9)) no('fioriture', 'chiedono "' + id + '", che non si puo\' fare')
  }
  return errori
}
