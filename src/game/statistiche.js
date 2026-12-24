// Mette insieme tutto quello che possiedi: scuole, sinergie, statistiche ed
// effetti speciali. Si rifa' da capo ogni volta che prendi o perdi qualcosa,
// cosi' non esiste un bonus che resta attaccato per sbaglio.

import {
  partita as regole, armi, edifici, benedizioni, reliquie, sinergie, guardiani, progressi, NOMI_SCUOLE
} from './config.js'

const AREA = ['raggio', 'area']

export function contaScuole(p, aggiunta) {
  const conta = {}
  for (const s of NOMI_SCUOLE) conta[s] = 0
  for (const a of p.armi) conta[armi[a.id].scuola] += a.evoluta ? 2 : 1
  for (const id of Object.keys(p.benedizioni)) if (benedizioni[id].scuola) conta[benedizioni[id].scuola]++
  for (const id of p.reliquie) for (const s of reliquie[id].scuole || []) conta[s]++
  const tipi = new Set()
  for (const st of p.strutture) if (st.viva && st.tipo !== 'casa') tipi.add(st.tipo)
  for (const t of tipi) if (edifici[t].scuola) conta[edifici[t].scuola]++
  for (const s of aggiunta || []) conta[s]++
  return conta
}

export function sinergieAttive(conta) {
  const attive = []
  for (const [id, s] of Object.entries(sinergie.coppie)) {
    if (s.scuole.every((x) => conta[x] >= sinergie.soglia_coppia)) attive.push(id)
  }
  for (const id of Object.keys(sinergie.maestrie)) if (conta[id] >= sinergie.soglia_maestria) attive.push('maestria_' + id)
  return attive
}

export const trovaSinergia = (id) =>
  id.startsWith('maestria_') ? { ...sinergie.maestrie[id.slice(9)], scuole: [id.slice(9)], maestria: true } : sinergie.coppie[id]

export function ricalcola(p) {
  const S = { ...regole.statistiche_base }
  const sp = {}
  const somma = (voce, volte = 1) => {
    if (!voce) return
    for (const k in voce.mod) S[k] += voce.mod[k] * volte
    for (const k in voce.speciali) sp[k] = (sp[k] || 0) + voce.speciali[k] * volte
  }
  somma(guardiani[p.guardiano])
  for (const [id, liv] of Object.entries(p.fondamenta)) somma(progressi.fondamenta[id], liv)
  for (const [id, liv] of Object.entries(p.benedizioni)) somma(benedizioni[id], liv)
  for (const id of p.reliquie) somma(reliquie[id])
  p.conta = contaScuole(p)
  const prima = p.sinergie
  p.sinergie = sinergieAttive(p.conta)
  for (const id of p.sinergie) {
    somma(trovaSinergia(id))
    if (prima && !prima.includes(id)) p.eventi.push({ tipo: 'sinergia', id })
  }
  for (const k in regole.minimi) S[k] = Math.max(regole.minimi[k], S[k])
  S.scuola = {}
  for (const s of NOMI_SCUOLE) S.scuola[s] = S['danno_' + s]
  p.S = S
  p.sp = sp

  const vitaPrima = p.vitaMassima
  p.vitaMassima = Math.max(1, Math.round((regole.torre.vita + S.vita_torre + p.vitaExtra) * p.vitaQuota))
  if (vitaPrima && p.vitaMassima > vitaPrima) p.vita += p.vitaMassima - vitaPrima
  p.vita = Math.min(p.vita, p.vitaMassima)

  // I rilanci dati da una reliquia si ricevono una volta sola.
  if (S.dadi > p.dadiDati) {
    p.dadi += S.dadi - p.dadiDati
    p.dadiDati = S.dadi
  }

  for (const a of p.armi) a.e = attaccoArma(p, a)
  for (const st of p.strutture) preparaStruttura(p, st)
}

function somme(base, gradini) {
  const e = { ...base }
  const per = { danno: 1, area: 1, cadenza: 1, stato: 1, esplode: 1, gittata: 1 }
  for (const g of gradini) {
    for (const k in g) {
      if (typeof g[k] === 'boolean') e[k] = g[k]
      if (typeof g[k] !== 'number') continue
      if (k.endsWith('_per')) per[k.slice(0, -4)] += g[k]
      else if (k === 'scala') e.scala = g[k]
      else e[k] = (e[k] || 0) + g[k]
    }
  }
  e.danno *= per.danno
  e.ricarica /= per.cadenza
  e.statoPer = per.stato
  for (const k of AREA) if (e[k]) e[k] *= per.area
  if (e.esplode) e.esplode *= per.esplode
  if (e.gittata) e.gittata *= per.gittata
  return e
}

function rifinisci(p, e) {
  const S = p.S
  for (const k of AREA) if (e[k]) e[k] *= S.area
  if (e.esplode) e.esplode *= S.area
  if (e.gittata) e.gittata *= S.gittata
  if (e.tipo === 'proiettile') e.perfora += S.perforazione
  if (e.tipo === 'catena') e.salti += S.rimbalzi
  return e
}

export function attaccoArma(p, a) {
  const def = armi[a.id]
  const gradini = def.livelli.slice(0, a.livello - 1)
  if (a.evoluta) gradini.push(def.evoluzione)
  const e = rifinisci(p, somme(def, gradini))
  e.colpi += p.S.proiettili
  e.ricarica /= p.S.cadenza
  return e
}

function preparaStruttura(p, st) {
  let base = regole.casa.vita
  if (st.tipo !== 'casa') {
    const def = edifici[st.tipo]
    const gradini = new Array(st.livello - 1).fill(def.miglioria)
    st.e = rifinisci(p, somme(def, gradini))
    st.e.ricarica /= p.S.edifici_cadenza
    base = def.vita * (1 + (def.miglioria.vita_per || 0) * (st.livello - 1))
  }
  const massima = Math.round(base * p.S.edifici_vita)
  if (st.vitaMassima && massima !== st.vitaMassima && st.viva) st.vita = (st.vita / st.vitaMassima) * massima
  st.vitaMassima = massima
  if (st.vita === undefined) st.vita = massima
}
