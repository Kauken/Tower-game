// Legge i file in config/ e controlla che stiano in piedi fra loro.

import valle from '../../config/valle.json' with { type: 'json' }
import natura from '../../config/natura.json' with { type: 'json' }
import roba from '../../config/roba.json' with { type: 'json' }
import animali from '../../config/animali.json' with { type: 'json' }
import edifici from '../../config/edifici.json' with { type: 'json' }
import persone from '../../config/persone.json' with { type: 'json' }
import mezzi from '../../config/mezzi.json' with { type: 'json' }
import bottega from '../../config/bottega.json' with { type: 'json' }
import paese from '../../config/paese.json' with { type: 'json' }
import missioni from '../../config/missioni.json' with { type: 'json' }

export { valle, natura, roba, animali, edifici, persone, mezzi, bottega, paese, missioni }
export const LARGA = valle.mappa[0].length
export const ALTA = valle.mappa.length
export const CELLA = 48
export const indice = (c, r) => r * LARGA + c
export const colonna = (i) => i % LARGA
export const riga = (i) => Math.floor(i / LARGA)

// Le cose che si sbloccano senza essere una merce, un edificio o un animale.
export const NOVITA = {
  cassetta: ['La cassetta', 'edificio_cassetta'], bottega: ['La bottega', 'moneta'], ordini: ['Gli ordini del paese', 'lettera'], terreni: ['I terreni in vendita', 'cartello'],
  mezzi: ['Mezzi più grandi', 'mezzo_1'], persone: ['Gente da assumere', 'persona_contadina'], sempre: ['La spesa che si ripete da sola', 'moneta'], livelli: ['Le migliorie degli edifici', 'martello'],
  opere: ['Aiutare i lavori del paese', 'martello'], becchime_mano: ['Becchime', 'becchime'], legna: ['Tagliare gli alberi', 'ascia'], concime: ['Il concime sui campi', 'concime']
}

export function trovaErrori() {
  const e = []
  const c = (ok, testo) => ok || e.push(testo)
  const pos = (n) => typeof n === 'number' && n > 0
  valle.mappa.forEach((r, i) => c(r.length === LARGA, 'valle.json: la riga ' + (i + 1) + ' della mappa è lunga ' + r.length + ' invece di ' + LARGA))
  valle.mappa.forEach((r) => [...r].forEach((k) => c(valle.legenda[k], 'valle.json: il segno "' + k + '" non è nella legenda')))
  const tutta = valle.mappa.join('')
  for (const k of 'HCN') c(tutta.split(k).length === 2, 'valle.json: il segno "' + k + '" deve esserci una volta sola')
  c(valle.lotti.some((l) => l.id === valle.lotto_iniziale), 'valle.json: il lotto iniziale non esiste')
  c(valle.prezzi_lotti.length >= valle.lotti.length - 1, 'valle.json: mancano i prezzi di qualche terreno')
  for (const id in natura.semi) {
    c(roba[id], 'natura.json: la coltura "' + id + '" non è in roba.json')
    c(roba['s_' + id] && bottega['s_' + id], 'natura.json: i semi "s_' + id + '" devono stare in roba.json e in bottega.json')
    c(pos(natura.semi[id].cresce_s) && pos(natura.semi[id].resa), 'natura.json: "' + id + '" ha tempi o resa non validi')
    // un raccolto deve sempre ripagare il suo seme
    const b = bottega['s_' + id]
    if (b && roba[id]?.prezzo) c(roba[id].prezzo * natura.semi[id].resa > b.prezzo / b.pezzi, 'bottega.json: i semi di "' + id + '" costano più di quanto rende il raccolto')
  }
  for (const id in animali) {
    const a = animali[id]
    c(roba[a.cibo] && roba[a.da], 'animali.json: "' + id + '" mangia o produce una merce che non esiste')
    c(pos(a.ogni_s) && pos(a.sazia_s) && pos(a.prezzo) && pos(a.quanti) && pos(a.colpi), 'animali.json: "' + id + '" ha un numero non valido')
    c(a.digiuno > 0, 'animali.json: "' + id + '" senza cibo si fermerebbe del tutto')
    c(Object.values(edifici).some((d) => d.bestie?.includes(id)), 'animali.json: nessun edificio ospita "' + id + '"')
  }
  for (const id in edifici) {
    const d = edifici[id]
    c(pos(d.w) && pos(d.h), 'edifici.json: "' + id + '" non dice quanto è grande')
    c(d.fisso || pos(d.prezzo), 'edifici.json: "' + id + '" non ha un prezzo')
    for (const x of [...Object.keys(d.dentro || {}), ...Object.keys(d.fuori || {})]) c(roba[x], 'edifici.json: "' + id + '" usa la merce "' + x + '" che non esiste')
    c(!d.bestie || (pos(d.posti) && d.bestie.every((b) => animali[b])), 'edifici.json: "' + id + '" ospita animali che non esistono')
  }
  for (const id in bottega) c(roba[id] && pos(bottega[id].pezzi) && pos(bottega[id].prezzo), 'bottega.json: "' + id + '" non è valido')
  mezzi.forEach((m, k) => c(pos(m.porta) && pos(m.passo) && (!k || m.porta > mezzi[k - 1].porta), 'mezzi.json: "' + m.id + '" deve portare più di quello prima'))
  for (const [nome, vuole] of paese.clienti) for (const x of vuole) c(roba[x]?.prezzo > 0, 'paese.json: ' + nome + ' chiede "' + x + '", che non si vende')
  const conosciuto = (x) => edifici[x] || animali[x] || roba[x] || NOVITA[x]
  const visti = new Set()
  missioni.elenco.forEach((m, k) => {
    const chi = 'missioni.json: "' + m.nome + '"'
    c(!visti.has(m.id), chi + ' ha un id già usato')
    visti.add(m.id)
    c(missioni.capitoli[m.cap - 1] && (!k || m.cap >= missioni.elenco[k - 1].cap), chi + ' sta nel capitolo sbagliato')
    for (const x of m.sblocca) c(conosciuto(x), chi + ' sblocca "' + x + '" che non esiste')
    for (const [q, n] of Object.entries(m.vuole)) {
      const [tipo, che] = q.split(':')
      c(pos(n), chi + ' non dice quanto')
      c(['fiducia', 'scorta', 'raccolto', 'venduto', 'comprato', 'semi', 'ordini', 'ha', 'animali', 'persone', 'terreni', 'mezzo', 'paese'].includes(tipo), chi + ': "' + tipo + '" non si sa contare')
      if (che) c(conosciuto(che), chi + ' chiede "' + che + '" che non esiste')
      // quello che si legge deve essere vero: il numero nel testo e' quello chiesto
      const scritto = m.testo.match(/\d+/)
      if (scritto) c(n === +scritto[0], chi + ': nel testo c\'è scritto ' + scritto[0] + ' ma ne servono ' + n)
    }
  })
  return e
}
