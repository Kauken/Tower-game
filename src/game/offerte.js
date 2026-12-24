// Quello che il gioco ti mette davanti: carte, reliquie, mercante, bivi.
// Ogni proposta e' un oggetto semplice con degli `id`: cosi' si puo' salvare.

import { partita as regole, armi, edifici, benedizioni, reliquie, scuole, sinergie, progressi } from './config.js'
import { caso, estraiPesati, mescola } from './caso.js'
import { contaScuole, sinergieAttive, trovaSinergia, ricalcola } from './statistiche.js'

const SC = regole.scelte
const M = regole.mercante
const B = regole.bivio

export const armiMassime = (p) => regole.torre.armi_massime + p.S.arma_extra
const scuolaAperta = (p, s) => !s || p.scuoleAperte.includes(s)
const pesoRarita = (p, r) => SC.peso_rarita[r] * (r > 1 ? 1 + p.S.fortuna * SC.fortuna_su_rarita : 1)

export function edificiAperti(p) {
  return Object.keys(edifici).filter((id) => scuolaAperta(p, edifici[id].scuola))
}

export function carteDisponibili(p, soloArmi) {
  const voci = []
  const affine = (s) => (s ? 1 + SC.affinita_scuola * p.conta[s] : 1)
  for (const a of p.armi) {
    const def = armi[a.id]
    if (a.livello < regole.torre.livello_massimo_arma) voci.push({ valore: { tipo: 'livello', id: a.id }, peso: SC.peso_livello_arma * affine(def.scuola) })
    else if (!a.evoluta && p.benedizioni[def.evoluzione.benedizione]) voci.push({ valore: { tipo: 'evoluzione', id: a.id }, peso: SC.peso_evoluzione })
  }
  if (soloArmi) return voci
  if (p.armi.length < armiMassime(p)) {
    for (const id in armi) {
      if (p.armi.some((a) => a.id === id) || !scuolaAperta(p, armi[id].scuola)) continue
      voci.push({ valore: { tipo: 'arma', id }, peso: SC.peso_nuova_arma * affine(armi[id].scuola) })
    }
  }
  const pieno = Object.keys(p.benedizioni).length >= regole.torre.benedizioni_massime
  for (const id in benedizioni) {
    const b = benedizioni[id]
    const liv = p.benedizioni[id] || 0
    if (liv >= b.livelli || (pieno && !liv) || !scuolaAperta(p, b.scuola)) continue
    voci.push({ valore: { tipo: 'benedizione', id }, peso: SC.peso_benedizione * pesoRarita(p, b.rarita) * affine(b.scuola) })
  }
  return voci
}

export function pescaCarte(p, soloArmi) {
  const carte = estraiPesati(p, carteDisponibili(p, soloArmi), SC.carte)
  if (carte.length < SC.carte) carte.push({ tipo: 'oro' })
  if (carte.length < SC.carte) carte.push({ tipo: 'cura' })
  return carte
}

export function reliquieDisponibili(p, minima = 1, massima = 3) {
  const chiuse = new Set()
  for (const id in progressi.bauli) if (!p.bauliAperti.includes(id)) progressi.bauli[id].reliquie.forEach((r) => chiuse.add(r))
  const voci = []
  for (const id in reliquie) {
    const r = reliquie[id]
    if (chiuse.has(id) || p.reliquie.includes(id) || r.rarita < minima || r.rarita > massima) continue
    if ((r.scuole || []).some((s) => !scuolaAperta(p, s))) continue
    let peso = pesoRarita(p, r.rarita)
    for (const s of r.scuole || []) peso *= 1 + SC.affinita_scuola * p.conta[s]
    voci.push({ valore: id, peso })
  }
  return voci
}

export const pescaReliquie = (p, quante, minima, massima) => {
  const prese = estraiPesati(p, reliquieDisponibili(p, minima, massima), quante)
  return prese.length ? prese : estraiPesati(p, reliquieDisponibili(p), quante)
}

// ---------------------------------------------------------------------- tappe

export function apriMercante(p) {
  const rincaro = (p.ondata - 1) * M.prezzo_per_ondata
  const merce = pescaReliquie(p, M.reliquie, 1, p.ondata < 4 ? 2 : 3).map((id) => ({ id, prezzo: M.prezzo_rarita[reliquie[id].rarita] + rincaro, preso: false }))
  const carta = estraiPesati(p, carteDisponibili(p, false).filter((v) => v.valore.tipo !== 'benedizione'), 1)[0]
  return {
    tipo: 'mercante', merce,
    arma: carta ? { carta, prezzo: M.arma + M.arma_per_ondata * p.ondata, preso: false } : null,
    cura: { prezzo: M.cura + M.cura_per_ondata * p.ondata, preso: false },
    rimescola: M.rimescola
  }
}

export const PORTE = {
  tesoro: { nome: 'La cripta', icona: 'chest', testo: 'Una reliquia comune, scelta fra due.' },
  patto: { nome: 'L\'altare nero', icona: 'horned-skull', testo: 'Una reliquia rara, scelta fra tre. La torre perde un quinto della vita massima, per sempre.' },
  fucina: { nome: 'La fucina', icona: 'anvil', testo: 'Un livello in più a un\'arma che hai già.' },
  sfida: { nome: 'Il corno della sfida', icona: 'crossed-swords', testo: 'La prossima ondata sarà molto più dura. Se la superi, scegli una reliquia rara.' },
  rifugio: { nome: 'Il chiostro', icona: 'campfire', testo: 'Cura gran parte della torre e la rende più solida, per sempre.' },
  miniera: { nome: 'La miniera', icona: 'gold-mine', testo: 'Tanto oro, subito.' }
}

export function apriBivio(p) {
  const possibili = Object.keys(PORTE).filter((id) => {
    if (id === 'fucina') return carteDisponibili(p, true).length > 0
    if (id === 'sfida') return !regole.tappe.boss.includes(p.ondata + 1)
    if (id === 'patto') return p.vitaQuota > 0.5
    return true
  })
  return { tipo: 'bivio', porte: mescola(p, possibili).slice(0, B.porte) }
}

export function attraversa(p, porta) {
  if (porta === 'tesoro') p.scelte.unshift({ tipo: 'reliquia', titolo: 'La cripta', reliquie: pescaReliquie(p, 2, 1, 1) })
  else if (porta === 'patto') {
    p.vitaQuota *= 1 - B.patto_vita
    ricalcola(p)
    p.scelte.unshift({ tipo: 'reliquia', titolo: 'L\'altare nero', reliquie: pescaReliquie(p, 3, 2, 3) })
  } else if (porta === 'fucina') p.scelte.unshift({ tipo: 'livello', titolo: 'La fucina', soloArmi: true, carte: pescaCarte(p, true) })
  else if (porta === 'sfida') p.sfidaAccettata = true
  else if (porta === 'rifugio') {
    p.vitaExtra += B.rifugio_vita
    ricalcola(p)
    p.vita = Math.min(p.vitaMassima, p.vita + p.vitaMassima * B.rifugio_cura)
  } else if (porta === 'miniera') p.oro += B.miniera_oro + B.miniera_per_ondata * p.ondata
}

// --------------------------------------------------------------- dare le cose

export function daiCarta(p, carta) {
  if (carta.tipo === 'arma') p.armi.push({ id: carta.id, livello: 1, evoluta: false, t: 0, angolo: 0, coda: 0, codaT: 0 })
  else if (carta.tipo === 'livello') p.armi.find((a) => a.id === carta.id).livello++
  else if (carta.tipo === 'evoluzione') {
    p.armi.find((a) => a.id === carta.id).evoluta = true
    p.eventi.push({ tipo: 'evoluzione', id: carta.id })
  } else if (carta.tipo === 'benedizione') p.benedizioni[carta.id] = (p.benedizioni[carta.id] || 0) + 1
  else if (carta.tipo === 'oro') p.oro += SC.consolazione_oro
  else if (carta.tipo === 'cura') p.vita = Math.min(p.vitaMassima, p.vita + p.vitaMassima * SC.consolazione_cura)
  ricalcola(p)
}

export function daiReliquia(p, id) {
  p.reliquie.push(id)
  ricalcola(p)
}

// ------------------------------------------------------- raccontarle a schermo

function nuoveSinergie(p, aggiunta) {
  const ora = p.sinergie
  return sinergieAttive(contaScuole(p, aggiunta)).filter((id) => !ora.includes(id)).map((id) => trovaSinergia(id).nome)
}

export function descriviCarta(p, carta) {
  if (carta.tipo === 'oro') return { titolo: 'Borsa d\'oro', sotto: 'Subito', testo: '+' + SC.consolazione_oro + ' oro', icona: 'coins', rarita: 1, scuole: [], attiva: [] }
  if (carta.tipo === 'cura') return { titolo: 'Maestranze', sotto: 'Subito', testo: 'Ripara un quinto della torre', icona: 'hammer-nails', rarita: 1, scuole: [], attiva: [] }
  if (carta.tipo === 'benedizione') {
    const b = benedizioni[carta.id]
    const liv = p.benedizioni[carta.id] || 0
    const evolve = p.armi.find((a) => !a.evoluta && armi[a.id].evoluzione.benedizione === carta.id)
    return {
      titolo: b.nome, sotto: liv ? 'Benedizione, livello ' + (liv + 1) : 'Benedizione nuova', testo: b.testo, icona: b.icona, rarita: b.rarita,
      scuole: b.scuola ? [b.scuola] : [], attiva: liv ? [] : nuoveSinergie(p, b.scuola ? [b.scuola] : []),
      nota: evolve && !liv ? 'Serve per evolvere: ' + armi[evolve.id].nome : null
    }
  }
  const def = armi[carta.id]
  if (carta.tipo === 'evoluzione') {
    return { titolo: def.evoluzione.nome, sotto: 'Evoluzione di ' + def.nome, testo: def.evoluzione.testo, icona: def.icona, rarita: 4, scuole: [def.scuola], attiva: nuoveSinergie(p, [def.scuola]) }
  }
  const chiave = benedizioni[def.evoluzione.benedizione]
  if (carta.tipo === 'arma') {
    return {
      titolo: def.nome, sotto: 'Arma nuova', testo: def.testo, icona: def.icona, rarita: 2, scuole: [def.scuola], attiva: nuoveSinergie(p, [def.scuola]),
      nota: 'Si evolve al livello 5 con ' + chiave.nome
    }
  }
  const a = p.armi.find((x) => x.id === carta.id)
  return {
    titolo: def.nome, sotto: 'Arma, livello ' + (a.livello + 1), testo: def.livelli[a.livello - 1].testo, icona: def.icona, rarita: 1, scuole: [def.scuola], attiva: [],
    nota: p.benedizioni[def.evoluzione.benedizione] ? 'Hai già ' + chiave.nome + ': al livello 5 si evolve' : null
  }
}

export function descriviReliquia(p, id) {
  const r = reliquie[id]
  return {
    titolo: r.nome, sotto: ['', 'Reliquia comune', 'Reliquia rara', 'Reliquia leggendaria'][r.rarita], testo: r.testo, icona: r.icona, rarita: r.rarita,
    scuole: r.scuole || [], attiva: p ? nuoveSinergie(p, r.scuole || []) : []
  }
}

export const attivaConEdificio = (p, id) => {
  const s = edifici[id].scuola
  if (!s || p.strutture.some((x) => x.viva && x.tipo === id)) return []
  return nuoveSinergie(p, [s])
}

export { scuole, sinergie }
export const tiraDado = caso
