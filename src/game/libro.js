// Da dove viene una cosa e a cosa serve, scritto partendo dai dati veri.

import { natura, edifici, ricette, traguardi } from './config.js'
import { ha, attivi } from './partita.js'

const A_MANO = { fibra: 'Si falcia l\'erba alta.', legno: 'Si abbattono gli alberi.', pietra: 'Si rompono massi e rocce grigie.', argilla: 'Dalle vene rosse della riva bassa.', ghianda: 'Dagli alberi abbattuti.', cristallo: 'Si passa il dito sui cristalli del bosco alto.', rame: 'Trivella accanto a una vena di rame.' }
export function daDove(p, id) {
  const v = []
  if (A_MANO[id]) v.push(A_MANO[id])
  if (natura.semi[id]) v.push('Si semina: matura in ' + natura.semi[id].cresce_s + ' secondi, più il tempo di darle acqua.')
  if (ricette[id]) v.push('Al banco da lavoro' + (ha(p, 'officina') ? ', o all\'officina.' : '.'))
  for (const [k, e] of Object.entries(edifici)) if (e.ricetta?.fuori[id]) v.push(e.nome + (ha(p, k) ? '.' : ', che non hai ancora.'))
  return v.join(' ')
}
export function serveA(p, id) {
  const v = []
  if (id === 'ghianda') v.push('Ripiantare gli alberi')
  if (id === 'nastro') v.push('Collegare le macchine')
  for (const t of attivi(p)) if (t.vuole[id]) v.push('Traguardo: ' + t.nome)
  for (const [k, r] of Object.entries(ricette)) if (r.dentro[id] && ha(p, k)) v.push({ corda: 'Corda', asse: 'Assi', ingranaggio: 'Ingranaggi', nastro: 'Nastri', pistone: 'Pistoni' }[k])
  for (const [k, e] of Object.entries(edifici)) if (ha(p, k) && (e.ricetta?.dentro[id] || (e.costo[id] && !e.decoro && !(e.massimo === 1 && p.celle.some((o) => o?.id === k))))) v.push(e.nome + (e.ricetta?.dentro[id] ? '' : ' (per costruirla)'))
  return [...new Set(v)]
}
// Le cose da tenere d'occhio: quelle dei traguardi aperti, con i loro ingredienti.
export function servonoOra(p) {
  const v = new Set()
  const metti = (id, giu) => {
    if (v.has(id)) return
    v.add(id)
    if (!giu) return
    for (const k in ricette[id]?.dentro) metti(k, giu - 1)
    for (const e of Object.values(edifici)) if (e.ricetta?.fuori[id]) for (const k in e.ricetta.dentro) metti(k, giu - 1)
  }
  for (const t of attivi(p)) for (const id of Object.keys(t.vuole)) metti(id, 1)
  return v
}
export const nomeEra = (p) => traguardi.ere[Math.min(traguardi.ere.length, p.era) - 1].nome
