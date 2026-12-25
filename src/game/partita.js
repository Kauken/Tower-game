// Le regole della valle. Qui non si disegna e non si tocca lo schermo: lo
// stesso codice gira nel simulatore (strumenti/simula.mjs).
//
// La valle e' un elenco di celle: null, un albero, oppure un edificio. Un
// edificio sta nella cella in alto a sinistra e segna le altre 'parte'.
// Le bestie stanno in animali.js, chi lavora in persone.js, la cassetta e il
// paese in mercato.js. Le posizioni di chi si muove sono in celle, coi decimali.

import { valle, natura, roba, animali, edifici, missioni, LARGA, ALTA, indice, colonna, riga } from './config.js'
import * as A from './animali.js'
import * as G from './persone.js'
import * as M from './mercato.js'

export const VERSIONE = 4
const suolo = Array.from({ length: LARGA * ALTA }, (_, i) => valle.legenda[valle.mappa[riga(i)][colonna(i)]])
const FUORI_MAPPA = ['monte', 'strada', 'paese']
export const prato = (i) => !FUORI_MAPPA.includes(suolo[i])
export const lottoDi = (i) => valle.lotti.find((l) => colonna(i) >= l.da[0] && colonna(i) <= l.a[0] && riga(i) >= l.da[1] && riga(i) <= l.a[1])
const LOTTI = suolo.map((_, i) => lottoDi(i)?.id)
export const aperta = (p, i) => p.lotti.includes(LOTTI[i])
export const ha = (p, id) => p.sblocchi.includes(id)
export const quanti = (p, id) => p.roba[id] || 0
export const racconta = (p, tipo, altro) => p.eventi.push({ tipo, ...altro, chi: p.chi })
export const conta = (p, k, n = 1) => (p.conta[k] = (p.conta[k] || 0) + n)
const nome = (id) => roba[id].nome.toLowerCase()
// Chi lavora non si lamenta ad alta voce: le note sono solo per il dito.
export const no = (p, testo, i) => (p.chi || racconta(p, 'nota', { testo, i }), false)

export function creaPartita() {
  const p = {
    versione: VERSIONE, tempo: 0, monete: natura.partenza.monete, roba: { ...natura.partenza.roba }, visti: [], sblocchi: [...missioni.inizio], missione: 0, base: {}, conta: {},
    lotti: [valle.lotto_iniziale], celle: [], bestie: [], grani: [], persone: [], prossimo: 1, tieni: {}, sempre: {}, venduti: {}, ordini: [], stelle: 0, paese: 1, cambio: 0, posta: 0,
    cassetta: {}, arrivi: [], mezzo: { liv: 0, stato: 'paese', k: 0, carico: {}, porta: [], attesa: 0 }, eventi: []
  }
  suolo.forEach((s, i) => {
    p.celle[i] ??= null
    if (['tondo', 'pino', 'rovo'].includes(s)) p.celle[i] = nuovoAlbero(s, 1)
    else if (['casa', 'cassetta', 'nido'].includes(s)) occupa(p, i, nuovoEdificio(s, {}))
  })
  const [x, y] = valle.gallina_iniziale
  p.bestie.push(A.nuova(p, 'gallina', -1, x, y))
  riordina(p)
  return p
}
export const nuovoAlbero = (specie, cresce) => (natura.frutti[specie] ? { t: 'albero', specie, cresce, frutto: cresce } : { t: 'albero', specie, vita: natura.albero.colpi, cresce })
function nuovoEdificio(id, spesi) {
  const d = edifici[id]
  const o = { t: 'edificio', id, w: d.w, h: d.h, liv: 1, dentro: {}, fuori: {}, spesi }
  if (id === 'campo') o.zolle = Array.from({ length: d.w * d.h }, () => ({ zappata: false, seme: null, cresce: 0 }))
  if (id === 'pascolo') o.erba = Array(d.w * d.h).fill(1)
  if (d.ogni_s) Object.assign(o, { gira: 0, fermo: 0 })
  if (d.semi) o.scelta = 'rapa'
  return o
}
const sue = (i, o) => Array.from({ length: o.w * o.h }, (_, k) => i + (k % o.w) + Math.floor(k / o.w) * LARGA)
function occupa(p, i, o) {
  for (const j of sue(i, o)) p.celle[j] = { t: 'parte', di: i }
  p.celle[i] = o
}
// Elenchi pronti, rifatti solo quando cambia qualcosa sulla mappa.
export function riordina(p) {
  p.case = []
  p.bagna = new Set()
  p.celle.forEach((o, i) => o?.t === 'edificio' && p.case.push(i))
  for (const i of p.case) if (p.celle[i].id === 'pozzo') for (const j of intorno(i, 1, 1, edifici.pozzo.raggio)) p.bagna.add(j)
  p.disegno = (p.disegno || 0) + 1
}
// Tutte le celle entro `r` da un rettangolo, senza le sue.
export function intorno(i, w, h, r) {
  const v = []
  const [c0, r0] = [colonna(i), riga(i)]
  for (let y = r0 - r; y < r0 + h + r; y++) for (let x = c0 - r; x < c0 + w + r; x++) {
    if (x < 0 || y < 0 || x >= LARGA || y >= ALTA || (x >= c0 && x < c0 + w && y >= r0 && y < r0 + h)) continue
    v.push(indice(x, y))
  }
  return v
}
export const ancora = (p, i) => (p.celle[i]?.t === 'parte' ? p.celle[i].di : i)
export const cosaIn = (p, i) => p.celle[ancora(p, i)]
export const libera = (p, i) => !p.celle[i] && prato(i) && aperta(p, i)
export const trova = (p, id) => p.case.find((i) => p.celle[i].id === id)
export const centroDi = (p, i) => ({ x: colonna(i) + (p.celle[i]?.w || 1) / 2, y: riga(i) + (p.celle[i]?.h || 1) / 2 })
export function zollaIn(p, i) {
  const a = ancora(p, i)
  const o = p.celle[a]
  return o?.id === 'campo' ? o.zolle[colonna(i) - colonna(a) + (riga(i) - riga(a)) * o.w] : null
}

// ------------------------------------------------------------ le scorte
export const capitolo = (p) => M.missioneDi(p).cap
export const tetto = (p) => natura.scorte.per_capitolo[capitolo(p) - 1]
export const spazio = (p, id) => tetto(p) - quanti(p, id)
export function visto(p, id) {
  if (!p.visti.includes(id)) p.visti.push(id)
}
// Mette nelle scorte quello che hai raccolto o prodotto. Quanto ci e' stato.
export function metti(p, id, n, dove) {
  const q = Math.min(n, Math.max(0, spazio(p, id)))
  if (q <= 0) return 0
  p.roba[id] = quanti(p, id) + q
  visto(p, id)
  conta(p, 'raccolto:' + id, q)
  if (id.startsWith('s_')) conta(p, 'semi', q)
  racconta(p, 'preso', { id, n: q, ...dove })
  return q
}
const pieno = (p, id, i) => no(p, M.siVende(id) ? 'In casa non c\'è più posto per ' + nome(id) + ': serve un giro al mercato' : 'Di ' + nome(id) + ' ne hai già la casa piena', i)

// ------------------------------------------------------------- il dito
export const SI_PIANTA = ['alberello', ...Object.keys(natura.frutti).map((f) => 's_' + f)]
// Che gesto comincia toccando questo punto (in celle), con questa cosa in mano.
export function gestoPer(p, x, y, mano) {
  const i = indice(Math.floor(x), Math.floor(y))
  if (!aperta(p, i)) return null
  const o = cosaIn(p, i)
  const seme = mano.tipo === 'sacca' ? mano.id : null
  // il becchime va sull'erba: su nidi, rovi e campi il dito fa il suo solito lavoro
  if (seme === 'becchime' && !o) return { g: 'spargi' }
  if (!seme) {
    const b = A.bestiaIn(p, x, y)
    if (b?.pronto) return { g: 'mungi', b }
    if (b?.selvatica) return { g: 'saluta', b }
    if (b && p.celle[b.casa]?.id === 'pascolo') return { g: 'guida', b }
  }
  if (SI_PIANTA.includes(seme) && !o) return { g: 'pianta' }
  if (!o) return null
  if (o.t === 'albero') return natura.frutti[o.specie] ? { g: 'cogli' } : ha(p, 'legna') ? { g: 'colpisci' } : { g: 'poi', testo: 'Fra poco: gli alberi serviranno per costruire' }
  if (o.id === 'campo') return { g: 'campo' }
  if (['casa', 'pozzo', 'pascolo'].includes(o.id)) return { g: 'apri' }
  return { g: 'servi' }
}
export const maturo = (z) => !!z?.seme && z.cresce >= 1
export const assetato = (z) => !!z?.seme && !z.acqua && z.cresce < 1

// Una passata sopra una zolla fa quello che serve: zappa, raccoglie, annaffia,
// semina se hai i semi in mano. Una cosa sola per passata.
export function lavoraZolla(p, i, mano) {
  const z = zollaIn(p, i)
  if (!z || !aperta(p, i)) return false
  if (!z.zappata) {
    z.zappata = true
    p.disegno++
    racconta(p, 'zappato', { i })
    return true
  }
  // coi semi di un'altra pianta in mano si decide cosa seminare dopo
  const nuovo = mano?.id?.startsWith('s_') && !SI_PIANTA.includes(mano.id) ? mano.id.slice(2) : null
  const deciso = nuovo && z.seme && nuovo !== (z.poi || z.seme) && p.persone.some((w) => w.mestiere === 'campi')
  if (deciso) {
    z.poi = nuovo
    racconta(p, 'deciso', { i, id: nuovo })
  }
  if (maturo(z)) {
    const id = z.seme
    const n = natura.semi[id].resa * (z.conc ? natura.concime.moltiplica : 1)
    if (!metti(p, id, n, { i })) return pieno(p, id, i)
    Object.assign(z, { seme: null, cresce: 0, acqua: false, conc: false, prima: z.poi || id, poi: null })
    racconta(p, 'raccolto', { i, id })
    return true
  }
  if (mano?.id === 'concime' && z.seme && !z.conc) {
    if (!quanti(p, 'concime')) return no(p, 'Il concime è finito: lo fa la stalla', i)
    p.roba.concime--
    z.conc = true
    racconta(p, 'concimato', { i })
    return true
  }
  if (z.seme) {
    if (!assetato(z)) return deciso
    z.acqua = true
    racconta(p, 'bagnato', { i })
    return true
  }
  if (!nuovo) return false
  const id = mano.id
  if (!quanti(p, id)) return no(p, 'Hai finito i ' + nome(id) + ': li trovi alla bottega', i)
  p.roba[id]--
  Object.assign(z, { seme: id.slice(2), cresce: 0, acqua: p.bagna.has(i), conc: false })
  racconta(p, 'seminato', { i, id })
  return true
}
export function pianta(p, i, id) {
  if (!libera(p, i)) return false
  if (!quanti(p, id)) return no(p, 'Hai finito gli alberelli', i)
  p.roba[id]--
  p.celle[i] = nuovoAlbero(id === 'alberello' ? 'tondo' : id.slice(2), 0)
  racconta(p, 'seminato', { i, id })
  return true
}
export function colpisci(p, i) {
  const o = p.celle[i]
  if (o?.t !== 'albero' || natura.frutti[o.specie] || !aperta(p, i)) return false
  if (o.cresce < 1) return no(p, 'Sta ancora crescendo', i)
  if (spazio(p, 'legna') <= 0) return pieno(p, 'legna', i)
  o.vita--
  racconta(p, 'colpo', { i, su: 'albero' })
  if (o.vita <= 0) {
    p.celle[i] = null
    racconta(p, 'caduto', { i })
    metti(p, 'legna', natura.albero.legna, { i })
    p.roba.alberello = quanti(p, 'alberello') + natura.albero.alberelli
    visto(p, 'alberello')
  }
  return true
}
export const carico = (o) => !!natura.frutti[o?.specie] && o.cresce >= 1 && o.frutto >= 1
export function cogli(p, i) {
  const o = p.celle[i]
  if (!carico(o)) return false
  const f = natura.frutti[o.specie]
  if (!metti(p, f.da, f.quanti, { i })) return pieno(p, f.da, i)
  o.frutto = 0
  racconta(p, 'raccolto', { i, id: f.da })
  return true
}
// Quello che un edificio consuma e fa, per ogni giro.
export function ricetta(o) {
  const d = edifici[o.id]
  if (d.semi) return { dentro: { [o.scelta]: 1 }, fuori: { ['s_' + o.scelta]: d.semi }, ogni_s: d.ogni_s }
  return d.ogni_s ? d : null
}
export const forza = (o) => natura.livelli.forza[o.liv - 1]
export const posti = (o) => Math.floor((edifici[o.id].posti || 0) * natura.livelli.posti[o.liv - 1])
export const lavora = (o) => o.gira > 0
// Quanto di questa merce puo' ancora entrare.
export function entra(o, id) {
  const d = edifici[o.id]
  const q = o.dentro[id] || 0
  if (d.mangiatoia) return ciboDi(o) === id ? Math.max(0, d.mangiatoia * o.liv - q) : 0
  const r = ricetta(o)
  return r?.dentro[id] ? Math.max(0, r.dentro[id] * forza(o) * natura.scorte.cicli_dentro - q) : 0
}
export const ciboDi = (o) => animali[edifici[o.id].bestie[0]].cibo
export const siMangia = (o) => (edifici[o.id].mangiatoia ? [ciboDi(o)] : Object.keys(ricetta(o)?.dentro || {}))
// Passare il dito su un edificio: prende il fatto, mette quello che manca, e se
// non c'e' altro da fare gli da' una spinta.
export function servi(p, i) {
  const o = p.celle[i]
  if (o?.t !== 'edificio') return false
  if (o.id === 'cassetta') return M.riempi(p)
  let fatto = false
  for (const id in o.fuori) if (o.fuori[id] > 0) {
    const n = metti(p, id, o.fuori[id], { i })
    o.fuori[id] -= n
    if (n) fatto = true
    else pieno(p, id, i)
  }
  for (const id of siMangia(o)) {
    const n = Math.min(quanti(p, id), entra(o, id))
    if (n <= 0) continue
    p.roba[id] -= n
    o.dentro[id] = (o.dentro[id] || 0) + n
    fatto = true
    racconta(p, 'versato', { i, id, n })
  }
  if (lavora(o) && !p.chi) {
    if (!(o.spinta > natura.mani.spinta_s / 2)) {
      o.spinta = natura.mani.spinta_s
      racconta(p, 'spinta', { i })
    }
    return true
  }
  return fatto
}

// ------------------------------------------------------------ costruire
export const quantiEdifici = (p, id) => p.case.filter((i) => p.celle[i].id === id).length
export const prezzoDi = (p, id) => Math.round(edifici[id].prezzo * Math.pow(edifici[id].rincaro, quantiEdifici(p, id) - (id === 'nido' ? 1 : 0)))
export const materiali = (id) => ['legna', 'assi'].filter((m) => edifici[id][m]).map((m) => [m, edifici[id][m]])
export const siMigliora = (o) => !!(edifici[o.id].ogni_s || edifici[o.id].mangiatoia)
export const prezzoLivello = (o) => (siMigliora(o) && o.liv < natura.livelli.forza.length ? Math.round(edifici[o.id].prezzo * natura.livelli.prezzo[o.liv]) : 0)
export const divieto = (p, id) => {
  if (!ha(p, id)) return 'Non sai ancora costruirlo'
  if (p.monete < prezzoDi(p, id)) return 'Servono ' + prezzoDi(p, id) + ' monete, ne hai ' + Math.floor(p.monete)
  for (const [m, n] of materiali(id)) if (quanti(p, m) < n) return 'Servono ' + n + ' ' + nome(m) + ', ne hai ' + quanti(p, m) + (m === 'legna' ? ': taglia un albero' : ': si comprano alla bottega')
  return null
}
// Perche' qui non ci sta? Null se ci sta.
export function nonCiSta(p, id, c, r, tranne = -1) {
  const d = edifici[id]
  if (c < 0 || r < 0 || c + d.w > LARGA || r + d.h > ALTA) return 'Qui finisce la valle'
  for (let y = r; y < r + d.h; y++) for (let x = c; x < c + d.w; x++) {
    const i = indice(x, y)
    if (!prato(i)) return 'Qui non si costruisce'
    if (!aperta(p, i)) return 'Questo terreno non è ancora tuo'
    const a = ancora(p, i)
    if (a !== tranne && p.celle[a]?.t === 'edificio') return 'Qui c\'è già qualcosa'
  }
  // fra due edifici grandi si deve poter camminare
  if (d.w > 2) for (const i of intorno(indice(c, r), d.w, d.h, 1)) {
    const a = ancora(p, i)
    if (a !== tranne && p.celle[a]?.w > 2) return 'Lascia un passo libero: qui si cammina'
  }
  return null
}
// Il posto buono piu' vicino al punto toccato (x, y sono il centro).
export function postoVicino(p, id, x, y, tranne = -1, lontano = 2.6) {
  const { w, h } = edifici[id]
  let scelto = -1
  let d0 = lontano
  for (let r = Math.floor(y - h / 2 - lontano); r <= y - h / 2 + lontano + 1; r++) for (let c = Math.floor(x - w / 2 - lontano); c <= x - w / 2 + lontano + 1; c++) {
    const d = Math.hypot(c + w / 2 - x, r + h / 2 - y)
    if (d >= d0 || nonCiSta(p, id, c, r, tranne)) continue
    d0 = d
    scelto = indice(c, r)
  }
  return scelto
}
// Quello che c'era sotto non va perso: l'albero da' la sua legna.
function sgombra(p, i) {
  const o = p.celle[i]
  if (o?.t !== 'albero') return
  if (natura.frutti[o.specie]) {
    p.roba['s_' + o.specie] = quanti(p, 's_' + o.specie) + 1
    visto(p, 's_' + o.specie)
  }
  else {
    if (o.cresce >= 1) p.roba.legna = quanti(p, 'legna') + natura.albero.legna
    p.roba.alberello = quanti(p, 'alberello') + 1
  }
  p.celle[i] = null
}
const posa = (p, i, o) => {
  for (const j of sue(i, o)) sgombra(p, j)
  occupa(p, i, o)
  riordina(p)
}
export function costruisci(p, id, i) {
  const perche = divieto(p, id) || nonCiSta(p, id, colonna(i), riga(i))
  if (perche) return no(p, perche, i)
  const spesi = { monete: prezzoDi(p, id) }
  p.monete -= spesi.monete
  for (const [m, n] of materiali(id)) {
    p.roba[m] -= n
    spesi[m] = n
  }
  const o = nuovoEdificio(id, spesi)
  posa(p, i, o)
  racconta(p, 'costruito', { i, id })
  if (edifici[id].bestie) A.trasloca(p, i)
  return true
}
const togli = (p, i) => {
  const o = p.celle[i]
  for (const j of sue(i, o)) p.celle[j] = null
  return o
}
// Smontare ridà tutto: i soldi, i materiali e quello che c'era dentro.
export function smonta(p, i) {
  const o = p.celle[i]
  if (o?.t !== 'edificio' || edifici[o.id].fisso) return false
  const dentro = p.bestie.filter((b) => b.casa === i)
  const altrove = dentro.length ? A.postiLiberi(p, dentro[0].s, i) : 0
  if (dentro.length > altrove || p.arrivi.some((a) => a.casa === i) || p.mezzo.porta.some((a) => a.casa === i)) return no(p, 'Prima ci vuole un altro posto per le bestie che stanno qui', i)
  p.celle[i].chiuso = true
  for (const b of dentro) A.assegna(p, b, A.casaPer(p, b.s))
  togli(p, i)
  for (const m in o.spesi) m === 'monete' ? (p.monete += o.spesi[m]) : (p.roba[m] = quanti(p, m) + o.spesi[m])
  for (const m of [o.dentro, o.fuori]) for (const id in m) p.roba[id] = quanti(p, id) + m[id]
  for (const z of o.zolle || []) if (z.seme) p.roba['s_' + z.seme] = quanti(p, 's_' + z.seme) + 1
  riordina(p)
  racconta(p, 'smontato', { i, n: o.spesi.monete || 0 })
  return true
}
export function sposta(p, i, dove) {
  const o = p.celle[i]
  if (o?.t !== 'edificio' || edifici[o.id].fisso || nonCiSta(p, o.id, colonna(dove), riga(dove), i)) return false
  togli(p, i)
  posa(p, dove, o)
  for (const b of [...p.bestie, ...p.arrivi, ...p.mezzo.porta]) if (b.casa === i) b.casa = dove
  for (const b of p.bestie) if (b.casa === dove) A.ritorna(p, b)
  G.liberi(p)
  racconta(p, 'costruito', { i: dove, id: o.id })
  return true
}
export function migliora(p, i) {
  const o = p.celle[i]
  const n = prezzoLivello(o)
  if (!n || !ha(p, 'livelli')) return false
  if (p.monete < n) return no(p, 'Servono ' + n + ' monete', i)
  p.monete -= n
  o.spesi.monete += n
  o.liv++
  racconta(p, 'migliorato', { i, liv: o.liv })
  return true
}
export const prezzoLotto = (p) => valle.prezzi_lotti[p.lotti.length - 1]
export const confina = (p, l) => valle.lotti.some((q) => p.lotti.includes(q.id) && Math.abs(q.da[0] - l.da[0]) + Math.abs(q.da[1] - l.da[1]) === l.a[0] - l.da[0] + 1)
export function compraLotto(p, id) {
  const l = valle.lotti.find((x) => x.id === id)
  if (!l || p.lotti.includes(id) || !ha(p, 'terreni')) return false
  if (!confina(p, l)) return no(p, 'Prima compra il terreno qui accanto')
  const n = prezzoLotto(p)
  if (p.monete < n) return no(p, 'Servono ' + n + ' monete, ne hai ' + Math.floor(p.monete))
  p.monete -= n
  p.lotti.push(id)
  p.disegno++
  racconta(p, 'lotto', { id })
  return true
}
// Che cosa manca a un edificio fermo: per il fumetto e per la scheda.
export function fermo(p, i) {
  const o = p.celle[i]
  const d = edifici[o.id]
  const r = ricetta(o)
  if (o.zolle) {
    const z = p.persone.some((w) => w.mestiere === 'campi') && o.zolle.find((q) => q.zappata && !q.seme && q.prima && !quanti(p, 's_' + q.prima))
    return z ? { id: 's_' + z.prima, testo: 'Servono ' + nome('s_' + z.prima) } : null
  }
  if (d.tiene) {
    const n = Object.values(o.fuori).reduce((a, b) => a + b, 0)
    if (n >= d.tiene * o.liv) return { id: Object.keys(o.fuori)[0], pieno: true, testo: 'È pieno: passaci sopra il dito' }
    if (d.mangiatoia && !o.dentro[ciboDi(o)] && p.bestie.some((b) => b.casa === i)) return { id: ciboDi(o), testo: 'La mangiatoia è vuota: serve ' + nome(ciboDi(o)) }
    return null
  }
  if (!r) return null
  if (o.pieno) {
    const id = Object.keys(o.fuori).find((k) => o.fuori[k] > 0)
    if (id) return { id, pieno: true, testo: 'È piena: passaci sopra il dito per svuotarla' }
  }
  if (lavora(o)) return null
  for (const id in r.dentro) if ((o.dentro[id] || 0) < r.dentro[id]) return { id, testo: 'Manca: ' + nome(id) }
  return null
}

// --------------------------------------------------------------- il tempo
export function passo(p, dt) {
  p.tempo += dt
  for (const i of p.case) {
    const o = p.celle[i]
    if (o.zolle) cresci(p, i, o, dt)
    else if (o.erba) for (let k = 0; k < o.erba.length; k++) o.erba[k] = Math.min(1, o.erba[k] + dt / natura.erba.cresce_s)
    else if (o.gira !== undefined) macchina(p, i, o, dt)
  }
  for (let i = 0; i < p.celle.length; i++) {
    const o = p.celle[i]
    if (o?.t !== 'albero') continue
    if (o.cresce < 1) o.cresce = Math.min(1, o.cresce + dt / (natura.frutti[o.specie] || natura.albero).cresce_s)
    else if (o.frutto < 1) o.frutto = Math.min(1, o.frutto + dt / natura.frutti[o.specie].frutto_s)
  }
  A.muovi(p, dt)
  G.muovi(p, dt)
  M.muovi(p, dt)
}
function cresci(p, i, o, dt) {
  o.zolle.forEach((z, k) => {
    if (!z.seme || z.cresce >= 1) return
    if (!z.acqua) {
      if (!p.bagna.has(i + (k % o.w) + Math.floor(k / o.w) * LARGA)) return
      z.acqua = true
    }
    z.cresce = Math.min(1, z.cresce + dt / natura.semi[z.seme].cresce_s)
  })
}
function macchina(p, i, o, dt) {
  const r = ricetta(o)
  if (o.spinta > 0) o.spinta -= dt
  if (o.gira > 0) {
    o.gira -= dt * (o.spinta > 0 ? natura.mani.spinta_forza : 1)
    o.fermo = 0
    if (o.gira > 0) return
    for (const id in o.fa) o.fuori[id] = (o.fuori[id] || 0) + o.fa[id]
    racconta(p, 'prodotto', { i })
  }
  o.pieno = false
  for (const id in r.fuori) if ((o.fuori[id] || 0) + r.fuori[id] * forza(o) > r.fuori[id] * forza(o) * natura.scorte.cicli_fuori) o.pieno = true
  // con poca roba lavora lo stesso, a mezza forza: non resta mai incastrata
  const n = Math.min(forza(o), ...Object.keys(r.dentro).map((id) => Math.floor((o.dentro[id] || 0) / r.dentro[id])))
  if (o.pieno || n < 1) return void (o.fermo += dt)
  for (const id in r.dentro) o.dentro[id] -= r.dentro[id] * n
  o.fa = Object.fromEntries(Object.entries(r.fuori).map(([id, q]) => [id, q * n]))
  o.gira = r.ogni_s
}

// ------------------------------------------------------------- salvataggio
const FUORI = ['eventi', 'case', 'bagna', 'disegno', 'chi', 'conto']
export const impacchetta = (p) => JSON.stringify({ ...p, salvatoIl: Date.now() }, (k, v) => (FUORI.includes(k) ? undefined : v))
export function riapri(testo) {
  const p = JSON.parse(testo)
  if (p.versione !== VERSIONE || p.celle.length !== LARGA * ALTA) throw new Error('salvataggio di un\'altra versione')
  p.eventi = []
  // Una cosa tolta dalla configurazione sparisce, il resto della valle resta.
  p.celle.forEach((o, i) => {
    if (o?.t === 'edificio' && !edifici[o.id]) p.celle[i] = null
  })
  p.celle.forEach((o, i) => {
    if (o?.t === 'parte' && p.celle[o.di]?.t !== 'edificio') p.celle[i] = null
  })
  p.bestie = p.bestie.filter((b) => animali[b.s])
  for (const m of missioni.elenco.slice(0, p.missione)) for (const x of m.sblocca) if (!ha(p, x)) p.sblocchi.push(x)
  riordina(p)
  G.liberi(p)
  // Mentre non c'eri la valle ha continuato a lavorare, fino a un tetto.
  const fuori = Math.min(valle.tetto_fuori_s, Math.max(0, (Date.now() - p.salvatoIl) / 1000))
  const prima = p.monete
  const inizio = p.conta.pezzi || 0
  for (let t = 0; t < fuori; t += 0.5) {
    passo(p, 0.5)
    p.eventi.length = 0
  }
  return { p, via: fuori, monete: p.monete - prima, pezzi: (p.conta.pezzi || 0) - inizio }
}
