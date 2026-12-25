// Legge i file in config/ e controlla che stiano in piedi fra loro.

import valle from '../../config/valle.json' with { type: 'json' }
import natura from '../../config/natura.json' with { type: 'json' }
import roba from '../../config/roba.json' with { type: 'json' }
import edifici from '../../config/edifici.json' with { type: 'json' }
import mezzi from '../../config/mezzi.json' with { type: 'json' }
import missioni from '../../config/missioni.json' with { type: 'json' }

export { valle, natura, roba, edifici, mezzi, missioni }
export const LARGA = valle.mappa[0].length
export const ALTA = valle.mappa.length
export const CELLA = 48
export const indice = (c, r) => r * LARGA + c
export const colonna = (i) => i % LARGA
export const riga = (i) => Math.floor(i / LARGA)

// Le cose che si sbloccano senza essere una costruzione o un seme.
export const ATTREZZI = { zappa: 'La zappa', alberello: 'Gli alberelli da piantare', seminatrice: 'La seminatrice a mano', nastro: 'I nastri', livelli: 'Le migliorie' }

export function trovaErrori() {
  const e = []
  const materiali = (dove, m) => {
    for (const [id, n] of Object.entries(m || {})) {
      if (!roba[id]) e.push(dove + ': "' + id + '" non esiste in roba.json')
      if (!(n > 0)) e.push(dove + ': la quantità di "' + id + '" deve essere più di zero')
    }
  }
  valle.mappa.forEach((r, k) => {
    if (r.length !== LARGA) e.push('valle.json: la riga ' + (k + 1) + ' della mappa è lunga ' + r.length + ' invece di ' + LARGA)
    for (const x of r) if (!valle.legenda[x]) e.push('valle.json: il segno "' + x + '" nella riga ' + (k + 1) + ' non è nella legenda')
  })
  for (const s of ['H', 'M']) if (valle.mappa.join('').split(s).length !== 2) e.push('valle.json: sulla mappa ci deve essere un solo "' + s + '"')
  const lotti = valle.lotti.map((l) => l.id)
  if (!(natura.scorte.in_casa >= 0 && natura.scorte.in_casa < 1)) e.push('natura.json: scorte in_casa va da 0 a meno di 1, se no il magazzino si riempie e non si vende più niente')
  if (!valle.lotti.some((l) => !l.prezzo && l.fase === 1)) e.push('valle.json: serve un terreno gratis dalla fase 1')
  const fasi = missioni.fasi.length
  for (const [dove, v] of [['natura.json, scorte per_fase', natura.scorte.per_fase], ['natura.json, livelli massimo_per_fase', natura.livelli.massimo_per_fase]]) if (v.length !== fasi) e.push(dove + ': ci vuole un numero per ognuna delle ' + fasi + ' fasi')
  if (natura.livelli.forza.length !== natura.livelli.prezzo.length) e.push('natura.json: i livelli hanno ' + natura.livelli.forza.length + ' forze ma ' + natura.livelli.prezzo.length + ' prezzi')
  for (const id of Object.keys(natura.semi)) if (!roba[id]) e.push('natura.json: il seme "' + id + '" non esiste in roba.json')
  for (const [id, d] of Object.entries(edifici)) {
    materiali('edifici.json, ' + id, d.dentro)
    materiali('edifici.json, ' + id, d.fuori)
    if (d.fuori && !(d.ogni_s > 0)) e.push('edifici.json: a "' + id + '" manca ogni_s')
    for (const s of d.semi || []) if (!natura.semi[s]) e.push('edifici.json: "' + id + '" coltiva "' + s + '", che non è un seme')
  }
  for (const [id, m] of Object.entries(mezzi)) {
    if (!['strada', 'binari', 'pista'].includes(m.via)) e.push('mezzi.json: "' + id + '" non sa su che via andare')
    if (!(m.porta > 0 && m.viaggio_s > 0)) e.push('mezzi.json: a "' + id + '" mancano porta o viaggio_s')
  }
  // Ogni missione deve chiedere solo cose che a quel punto si sanno gia' fare.
  const sa = new Set(missioni.inizio)
  const nomi = new Set()
  const siFa = (id, giro = 0) => {
    if (giro > 9) return false
    if (natura.semi[id]) return sa.has(id)
    if (id === 'legno' || id === 'rame') return true
    return Object.entries(edifici).some(([k, d]) => d.fuori?.[id] && sa.has(k) && Object.keys(d.dentro || {}).every((x) => siFa(x, giro + 1)))
  }
  let fase = 1
  for (const m of missioni.elenco) {
    const dove = 'missioni.json, "' + m.id + '"'
    if (nomi.has(m.id)) e.push(dove + ' è scritta due volte')
    nomi.add(m.id)
    if (m.fase !== fase) e.push(dove + ' è della fase ' + m.fase + ' ma arriva durante la ' + fase)
    if ([m.vuole, m.compra, m.lotto].filter(Boolean).length !== 1) e.push(dove + ' deve chiedere una cosa sola fra vuole, compra e lotto')
    materiali(dove, m.vuole)
    const scritto = m.vuole && m.testo.match(/\d+/)
    if (scritto && !Object.values(m.vuole).includes(+scritto[0])) e.push(dove + ': il testo dice ' + scritto[0] + ', ma la missione chiede ' + Object.values(m.vuole).join(' e '))
    for (const id of Object.keys(m.vuole || {})) if (roba[id] && !siFa(id)) e.push(dove + ': chiede "' + id + '", che a quel punto non si può ancora fare')
    if (m.lotto && !lotti.includes(m.lotto)) e.push(dove + ': il terreno "' + m.lotto + '" non esiste')
    if (m.compra) {
      if (!mezzi[m.compra]) e.push(dove + ': il mezzo "' + m.compra + '" non esiste')
      else if (mezzi[m.compra].fase !== ++fase) e.push(dove + ': il mezzo "' + m.compra + '" dovrebbe aprire la fase ' + fase)
    }
    for (const s of m.sblocca) {
      if (!edifici[s] && !natura.semi[s] && !ATTREZZI[s]) e.push(dove + ': sblocca "' + s + '", che non esiste')
      sa.add(s)
    }
  }
  if (fase !== fasi) e.push('missioni.json: le fasi sono ' + fasi + ' ma le missioni arrivano alla ' + fase)
  for (const id of Object.keys(edifici)) if (!sa.has(id)) e.push('missioni.json: nessuna missione sblocca "' + id + '"')
  for (const id of missioni.ordini.roba) if (!roba[id]) e.push('missioni.json, ordini: "' + id + '" non esiste')
  return e
}
