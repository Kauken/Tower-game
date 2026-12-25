// Le regole della valle. Qui non si disegna e non si tocca lo schermo: lo
// stesso codice gira nel simulatore (strumenti/simula.mjs).
//
// La valle e' un elenco di celle: null oppure albero, campo, vena, edificio.
// Un edificio sta nella cella in alto a sinistra e segna le altre 'parte'.
// I nastri stanno in trasporti.js, il mercato e i mezzi in mercato.js.

import { valle, natura, roba, edifici, missioni, LARGA, ALTA, indice, colonna, riga } from './config.js'
import * as N from './trasporti.js'
import * as M from './mercato.js'

export const VERSIONE = 3
const suolo = Array.from({ length: LARGA * ALTA }, (_, i) => valle.legenda[valle.mappa[riga(i)][colonna(i)]])
const VIE = ['strada', 'binari', 'pista']
export const via = (i) => (VIE.includes(suolo[i]) ? suolo[i] : null)
export const lottoDi = (i) => valle.lotti.find((l) => colonna(i) >= l.da[0] && colonna(i) <= l.a[0] && riga(i) >= l.da[1] && riga(i) <= l.a[1])
const LOTTI = suolo.map((_, i) => lottoDi(i))
export const aperta = (p, i) => !LOTTI[i] || p.lotti.includes(LOTTI[i].id)
export const ha = (p, id) => p.sblocchi.includes(id)
export const quanti = (p, id) => p.roba[id] || 0
export const forza = (o) => natura.livelli.forza[(o.liv || 1) - 1]
export const racconta = (p, tipo, altro) => p.eventi.push({ tipo, ...altro })
const nome = (id) => roba[id].nome.toLowerCase()
const no = (p, testo, i) => (racconta(p, 'nota', { testo, i }), false)

export function creaPartita() {
  const p = {
    versione: VERSIONE, fase: 1, monete: 0, tempo: 0, roba: {}, visti: [], sblocchi: [...missioni.inizio], missione: 0, fatto: {}, ordine: null, consegnati: 0,
    lotti: valle.lotti.filter((l) => !l.prezzo && l.fase === 1).map((l) => l.id), celle: [], nastri: [], prossimo: 1, vendi: {}, mezzi: [], eventi: []
  }
  suolo.forEach((s, i) => {
    p.celle[i] ??= null
    if (s === 'tondo' || s === 'pino') p.celle[i] = { t: 'albero', specie: s, vita: natura.albero.colpi, cresce: 1 }
    else if (s === 'vena') p.celle[i] = { t: 'vena', vita: natura.vena.colpi }
    else if (s === 'casa') occupa(p, i, { t: 'casa', lato: 3 })
    else if (s === 'mercato') occupa(p, i, { t: 'edificio', id: 'magazzino', lato: 3, fisso: true, liv: 1, dentro: {}, fuori: {}, speso: 0 })
  })
  M.arriva(p, 'carretto')
  riordina(p)
  return p
}
function occupa(p, i, cosa) {
  for (let r = 0; r < cosa.lato; r++) for (let c = 0; c < cosa.lato; c++) p.celle[i + r * LARGA + c] = { t: 'parte', di: i }
  p.celle[i] = cosa
}
// Elenchi pronti, rifatti solo quando cambia qualcosa sulla mappa.
export function riordina(p) {
  p.case = []
  p.bagna = new Set()
  p.celle.forEach((o, i) => o?.t === 'edificio' && p.case.push(i))
  for (const i of p.case) if (p.celle[i].id === 'irrigatore') for (const j of quadrato(i, 1, edifici.irrigatore.raggio)) p.bagna.add(j)
  N.segna(p)
  p.disegno = (p.disegno || 0) + 1
}
// Tutte le celle entro `r` da un edificio largo `lato`, senza le sue.
export function quadrato(i, lato, r) {
  const v = []
  const c0 = colonna(i)
  const r0 = riga(i)
  for (let y = r0 - r; y < r0 + lato + r; y++) for (let x = c0 - r; x < c0 + lato + r; x++) {
    if (x < 0 || y < 0 || x >= LARGA || y >= ALTA || (x >= c0 && x < c0 + lato && y >= r0 && y < r0 + lato)) continue
    v.push(indice(x, y))
  }
  return v
}
// La strada del trattore: un giro stretto, poi uno piu' largo, e da capo.
export function giroDi(i, lato, raggio) {
  const v = []
  for (let k = 1; k <= raggio; k++) {
    const [a, b] = [colonna(i) - k, riga(i) - k]
    const n = lato + 2 * k - 1
    for (let q = 0; q < n; q++) v.push([a + q, b])
    for (let q = 0; q < n; q++) v.push([a + n, b + q])
    for (let q = 0; q < n; q++) v.push([a + n - q, b + n])
    for (let q = 0; q < n; q++) v.push([a, b + n - q])
  }
  return v.filter(([x, y]) => x >= 0 && y >= 0 && x < LARGA && y < ALTA).map(([x, y]) => indice(x, y)).filter((j) => !via(j))
}
export const ancora = (p, i) => (p.celle[i]?.t === 'parte' ? p.celle[i].di : i)
export const cosaIn = (p, i) => p.celle[ancora(p, i)]
export const libera = (p, i) => !p.celle[i] && !via(i) && aperta(p, i) && !p.coperte[i]

// ------------------------------------------------------------ le scorte
export const tetto = (p) => natura.scorte.per_fase[p.fase - 1]
export const spazio = (p, id) => tetto(p) - quanti(p, id) - (p.inArrivo?.[id] || 0)
export function metti(p, id, n, i, muto) {
  const q = Math.min(n, Math.max(0, spazio(p, id)))
  if (q <= 0) return 0
  p.roba[id] = quanti(p, id) + q
  if (!p.visti.includes(id)) p.visti.push(id)
  if (!muto) racconta(p, 'preso', { id, n: q, i })
  return q
}

// ------------------------------------------------------------- il dito
// Che gesto comincia toccando questa cella, con questa cosa in mano.
export function gestoPer(p, i, mano) {
  if (!aperta(p, i)) return null
  const o = cosaIn(p, i)
  if (!o) {
    if (!libera(p, i)) return null
    if (mano.tipo === 'zappa') return 'zappa'
    if (mano.tipo === 'seme' && (mano.id === 'alberello' || ha(p, 'seminatrice'))) return 'semina'
    return null
  }
  if (o.t === 'campo') return o.seme ? 'cura' : mano.tipo === 'seme' && mano.id !== 'alberello' ? 'semina' : 'vuoto'
  if (o.t === 'albero' || o.t === 'vena') return 'colpisci'
  if (o.t === 'edificio') return o.id === 'magazzino' || o.id === 'irrigatore' ? 'apri' : 'servi'
  return null
}
export const maturo = (o) => o?.t === 'campo' && !!o.seme && o.cresce >= 1
export const assetato = (o) => o?.t === 'campo' && !!o.seme && !o.acqua
const semina = (p, i, id) => {
  p.celle[i] = { t: 'campo', seme: id, cresce: 0, acqua: p.bagna.has(i) }
}
// Fa davvero la cosa. Risponde vero se e' successo qualcosa.
export function applica(p, gesto, i, mano) {
  if (!aperta(p, i)) return false
  const o = cosaIn(p, i)
  if (gesto === 'zappa') {
    if (o || !libera(p, i)) return false
    p.celle[i] = { t: 'campo', seme: null, cresce: 0 }
    racconta(p, 'zappato', { i })
    return true
  }
  if (gesto === 'semina') {
    if (mano.tipo !== 'seme') return false
    if (mano.id === 'alberello') {
      if (o || !libera(p, i)) return false
      p.celle[i] = { t: 'albero', specie: 'tondo', vita: natura.albero.colpi, cresce: 0 }
    } else {
      if (o ? o.t !== 'campo' || o.seme : !ha(p, 'seminatrice') || !libera(p, i)) return false
      semina(p, i, mano.id)
    }
    racconta(p, 'seminato', { i, id: mano.id })
    return true
  }
  if (gesto === 'cura') {
    if (maturo(o)) {
      const id = o.seme
      if (!metti(p, id, natura.semi[id].resa, i)) return no(p, 'Il magazzino è pieno di ' + nome(id) + ': manda un carico', i)
      p.celle[i] = { t: 'campo', seme: null, cresce: 0 }
      racconta(p, 'raccolto', { i, id })
      return true
    }
    if (!assetato(o)) return false
    o.acqua = true
    racconta(p, 'bagnato', { i })
    return true
  }
  if (gesto === 'colpisci') {
    if (o?.t === 'albero') {
      if (o.cresce < 1) return false
      if (spazio(p, 'legno') <= 0) return no(p, 'Il magazzino è pieno di legno: manda un carico', i)
      o.vita--
      racconta(p, 'colpo', { i, su: 'albero' })
      if (o.vita <= 0) {
        p.celle[i] = null
        racconta(p, 'caduto', { i, specie: o.specie })
        metti(p, 'legno', natura.albero.legno, i)
      }
      return true
    }
    if (o?.t === 'vena') {
      if (spazio(p, 'rame') <= 0) return no(p, 'Il magazzino è pieno di rame: manda un carico', i)
      o.vita--
      racconta(p, 'colpo', { i, su: 'vena' })
      if (o.vita <= 0) {
        o.vita = natura.vena.colpi
        metti(p, 'rame', natura.vena.resa, i)
      }
      return true
    }
    return false
  }
  return gesto === 'servi' && o?.t === 'edificio' ? servi(p, ancora(p, i)) : false
}
// Passare il dito su una macchina: prende il fatto, mette quello che manca,
// e se non c'e' altro da fare le da' una spinta.
function servi(p, i) {
  const o = p.celle[i]
  const d = edifici[o.id]
  let fatto = false
  for (const id in o.fuori) if (o.fuori[id] > 0 && !p.nastri.some((n) => n.da === i)) {
    const n = metti(p, id, o.fuori[id], i)
    o.fuori[id] -= n
    if (n) fatto = true
  }
  for (const id in d.dentro) {
    const n = Math.min(quanti(p, id), entra(p, i, id))
    if (n <= 0) continue
    p.roba[id] -= n
    o.dentro[id] = (o.dentro[id] || 0) + n
    fatto = true
    racconta(p, 'versato', { i, id, n })
  }
  if (d.passo_s ? !o.pieno : lavora(o)) {
    if (!(o.spinta > natura.mani.spinta_s / 2)) {
      o.spinta = natura.mani.spinta_s
      racconta(p, 'spinta', { i })
    }
    return true
  }
  if (!fatto) {
    const f = fermo(p, i)
    racconta(p, 'fermo', { i, testo: f?.testo })
  }
  return fatto
}

// ------------------------------------------------------------ gli edifici
export const cicli = (o, d, quale, id) => d[quale][id] * forza(o) * natura.scorte['cicli_' + quale]
export const entra = (p, i, id) => {
  const o = p.celle[i]
  return Math.floor(cicli(o, edifici[o.id], 'dentro', id) - (o.dentro[id] || 0) - (o.inArrivo?.[id] || 0))
}
export const lavora = (o) => o.t !== undefined && o.gira > 0
export const quantiEdifici = (p, id) => p.case.filter((i) => p.celle[i].id === id && !p.celle[i].fisso).length
export const prezzoDi = (p, id) => Math.round((edifici[id].prezzo * Math.pow(natura.copie.rincaro, quantiEdifici(p, id))) / 5) * 5
export const siMigliora = (o) => !!(edifici[o.id].fuori || edifici[o.id].passo_s)
export const prezzoLivello = (p, i) => {
  const o = p.celle[i]
  return siMigliora(o) && o.liv < natura.livelli.forza.length ? edifici[o.id].prezzo * natura.livelli.prezzo[o.liv] : 0
}
export const livelloMassimo = (p) => natura.livelli.massimo_per_fase[p.fase - 1]

// Perche' qui non ci sta? Null se ci sta.
export function nonCiSta(p, id, c, r, tranne = -1) {
  const d = edifici[id]
  const l = d.lato
  if (c < 0 || r < 0 || c + l > LARGA || r + l > ALTA) return 'Qui finisce la valle'
  for (let y = r; y < r + l; y++) for (let x = c; x < c + l; x++) {
    const i = indice(x, y)
    if (!aperta(p, i)) return 'Questo terreno non è ancora tuo'
    if (via(i)) return 'Qui passano i mezzi'
    const a = ancora(p, i)
    if (a === tranne) continue
    if (p.coperte[i]) return 'Qui passa un nastro'
    const o = p.celle[a]
    if (o?.t === 'vena') return 'Qui c\'è la roccia'
    if (o?.lato) return 'Qui c\'è già qualcosa'
  }
  // un passo di respiro intorno: ci passano i nastri
  if (l > 1) for (const i of quadrato(indice(c, r), l, 1)) {
    const a = ancora(p, i)
    if (a !== tranne && p.celle[a]?.lato > 1) return 'Lascia un passo libero, per i nastri'
  }
  if (d.vena && !quadrato(indice(c, r), l, 1).some((i) => p.celle[i]?.t === 'vena')) return 'La trivella va accanto al rame'
  return null
}
// Il posto buono piu' vicino al punto toccato (c, r sono il centro).
export function postoVicino(p, id, c, r, tranne = -1, lontano = 2.6) {
  const l = edifici[id].lato
  let scelto = -1
  let d0 = lontano
  for (let y = Math.floor(r - l / 2 - lontano); y <= r - l / 2 + lontano + 1; y++) for (let x = Math.floor(c - l / 2 - lontano); x <= c - l / 2 + lontano + 1; x++) {
    const d = Math.hypot(x + l / 2 - c, y + l / 2 - r)
    if (d >= d0 || nonCiSta(p, id, x, y, tranne)) continue
    d0 = d
    scelto = indice(x, y)
  }
  return scelto
}
export const divieto = (p, id) => (!ha(p, id) ? 'Non sai ancora costruirlo' : p.monete < prezzoDi(p, id) ? 'Servono ' + prezzoDi(p, id) + ' monete, ne hai ' + Math.floor(p.monete) : null)
// Quello che c'era sotto non va perso: l'albero da' legno, il campo il raccolto.
export function sgombra(p, i) {
  const o = p.celle[i]
  if (o?.t === 'albero' && o.cresce >= 1) metti(p, 'legno', natura.albero.legno, i, true)
  if (maturo(o)) metti(p, o.seme, natura.semi[o.seme].resa, i, true)
  if (o?.t === 'albero' || o?.t === 'campo') p.celle[i] = null
}
const posa = (p, i, o) => {
  for (let y = 0; y < o.lato; y++) for (let x = 0; x < o.lato; x++) sgombra(p, i + y * LARGA + x)
  occupa(p, i, o)
  riordina(p)
}
export function costruisci(p, id, i) {
  if (divieto(p, id) || nonCiSta(p, id, colonna(i), riga(i))) return false
  const n = prezzoDi(p, id)
  const d = edifici[id]
  p.monete -= n
  const o = { t: 'edificio', id, lato: d.lato, liv: 1, dentro: {}, fuori: {}, speso: n }
  if (d.fuori) Object.assign(o, { gira: 0, fermo: 0 })
  if (d.passo_s) Object.assign(o, { passo: 0, avanti: 0, seme: d.semi ? d.semi.find((s) => s === 'grano' && ha(p, s)) || d.semi[0] : 'alberello' })
  posa(p, i, o)
  racconta(p, 'costruito', { i, id })
  return true
}
function togli(p, i) {
  const o = p.celle[i]
  for (let y = 0; y < o.lato; y++) for (let x = 0; x < o.lato; x++) p.celle[i + y * LARGA + x] = null
  return o
}
// Smontare ridà tutto: i soldi, le migliorie e quello che c'era dentro.
export function smonta(p, i) {
  const o = p.celle[i]
  if (o?.t !== 'edificio' || o.fisso) return false
  N.togliNastri(p, (n) => n.da === i || n.a === i)
  togli(p, i)
  p.monete += o.speso
  for (const m of [o.dentro, o.fuori]) for (const id in m) p.roba[id] = quanti(p, id) + m[id]
  riordina(p)
  racconta(p, 'smontato', { i, n: o.speso })
  return true
}
// Spostando una macchina i suoi nastri si rifanno da soli.
export function sposta(p, i, dove) {
  const o = p.celle[i]
  if (o?.t !== 'edificio' || nonCiSta(p, o.id, colonna(dove), riga(dove), i)) return false
  const fili = p.nastri.filter((n) => n.da === i || n.a === i).map((n) => [n.da === i ? dove : n.da, n.a === i ? dove : n.a])
  N.togliNastri(p, (n) => n.da === i || n.a === i)
  togli(p, i)
  posa(p, dove, o)
  const persi = fili.filter(([da, a]) => N.posaNastro(p, da, a)).length
  racconta(p, 'costruito', { i: dove, id: o.id })
  if (persi) racconta(p, 'nota', { testo: persi > 1 ? persi + ' nastri non trovano più la strada: ricollegali' : 'Un nastro non trova più la strada: ricollegalo' })
  return true
}
export function migliora(p, i) {
  const o = p.celle[i]
  const n = prezzoLivello(p, i)
  if (!n || !ha(p, 'livelli')) return false
  if (o.liv >= livelloMassimo(p)) return no(p, 'Il prossimo livello arriva con la prossima fase', i)
  if (p.monete < n) return no(p, 'Servono ' + n + ' monete', i)
  p.monete -= n
  o.speso += n
  o.liv++
  racconta(p, 'migliorato', { i, liv: o.liv })
  return true
}
export function compraLotto(p, id) {
  const l = valle.lotti.find((x) => x.id === id)
  if (!l || p.lotti.includes(id)) return false
  if (l.fase > p.fase) return no(p, 'Questo terreno sarà in vendita più avanti')
  if (p.monete < l.prezzo) return no(p, 'Servono ' + l.prezzo + ' monete, ne hai ' + Math.floor(p.monete))
  p.monete -= l.prezzo
  p.lotti.push(id)
  p.disegno++
  racconta(p, 'lotto', { id })
  M.controlla(p)
  return true
}
// Che cosa manca a una macchina ferma: per il fumetto e per la scheda.
export function fermo(p, i) {
  const o = p.celle[i]
  const d = edifici[o.id]
  // appena svuotata a mano resta `pieno` fino al passo dopo: guarda se c'e' davvero roba
  const colma = o.pieno && Object.keys(o.fuori).find((k) => o.fuori[k] > 0)
  if (colma) return { id: colma, pieno: true, muto: p.nastri.some((n) => n.da === i), testo: p.nastri.some((n) => n.da === i) ? 'Corre più della macchina dopo: migliora quella, o aggiungine un\'altra' : 'È piena: passaci sopra il dito per svuotarla' }
  if (!d.fuori || lavora(o)) return null
  for (const id in d.dentro) if ((o.dentro[id] || 0) < d.dentro[id] * forza(o)) return { id, testo: 'Manca: ' + nome(id) }
  return null
}

// --------------------------------------------------------------- il tempo
export function passo(p, dt) {
  p.tempo += dt
  const { celle } = p
  for (let i = 0; i < celle.length; i++) {
    const o = celle[i]
    if (!o) continue
    if (o.t === 'campo') {
      if (!o.seme || o.cresce >= 1) continue
      if (!o.acqua) {
        if (!p.bagna.has(i)) continue
        o.acqua = true
        if (p.tempo - (p.goccia || 0) > 0.4) racconta(p, 'spruzzo', { i, muto: !!(p.goccia = p.tempo) })
      }
      o.cresce = Math.min(1, o.cresce + dt / natura.semi[o.seme].cresce_s)
    } else if (o.t === 'albero' && o.cresce < 1) o.cresce = Math.min(1, o.cresce + dt / natura.albero.cresce_s)
  }
  for (const i of p.case) {
    const o = celle[i]
    const d = edifici[o.id]
    if (o.spinta > 0) o.spinta -= dt
    const t = dt * (o.spinta > 0 ? natura.mani.spinta_forza : 1)
    if (d.fuori) macchina(p, i, o, d, t)
    else if (d.passo_s) guida(p, i, o, d, t)
  }
  N.muovi(p, dt)
  M.muovi(p, dt)
}
function macchina(p, i, o, d, dt) {
  if (o.gira > 0) {
    o.gira -= dt
    o.fermo = 0
    if (o.gira > 0) return
    for (const id in d.fuori) o.fuori[id] = (o.fuori[id] || 0) + d.fuori[id] * o.lotto
    racconta(p, 'prodotto', { i })
  }
  o.pieno = false
  for (const id in d.fuori) if ((o.fuori[id] || 0) + d.fuori[id] * forza(o) > cicli(o, d, 'fuori', id)) o.pieno = true
  for (const id in d.dentro) if ((o.dentro[id] || 0) < d.dentro[id] * forza(o)) {
    o.fermo += dt
    return
  }
  if (o.pieno) return void (o.fermo += dt)
  o.lotto = forza(o)
  for (const id in d.dentro) o.dentro[id] -= d.dentro[id] * o.lotto
  o.gira = d.ogni_s + Math.min(0, o.gira || 0)
}
// Trattore e boscaiolo: girano intorno alla rimessa e fanno quello che trovano.
function guida(p, i, o, d, dt) {
  const giro = (GIRI[i + o.id] ||= giroDi(i, d.lato, d.raggio))
  o.passo %= giro.length
  o.avanti += dt / d.passo_s
  if (o.avanti < 1) return
  const j = giro[(o.passo + 1) % giro.length]
  const id = o.id === 'trattore' ? o.seme : 'legno'
  const c = p.celle[j]
  const pronto = o.id === 'trattore' ? maturo(c) : c?.t === 'albero' && c.cresce >= 1
  o.pieno = false
  if (pronto) {
    const frutto = o.id === 'trattore' ? c.seme : 'legno'
    const n = (o.id === 'trattore' ? natura.semi[frutto].resa : natura.albero.legno) * forza(o)
    if ((o.fuori[frutto] || 0) + n > natura.scorte.cicli_fuori * 10 * forza(o)) {
      o.pieno = true
      o.avanti = 1
      o.fermo = (o.fermo || 0) + dt
      return
    }
    o.fuori[frutto] = (o.fuori[frutto] || 0) + n
    p.celle[j] = null
    racconta(p, 'mietuto', { i: j, id: frutto })
  }
  o.fermo = 0
  o.avanti -= 1
  o.passo = (o.passo + 1) % giro.length
  const q = p.celle[j]
  if (o.id === 'trattore') {
    if (libera(p, j) || (q?.t === 'campo' && !q.seme)) {
      semina(p, j, id)
      p.celle[j].acqua = true
    } else if (assetato(q)) q.acqua = true
  } else if (libera(p, j) && (colonna(j) + 2 * riga(j) + colonna(i)) % 3 === 0) p.celle[j] = { t: 'albero', specie: 'pino', vita: natura.albero.colpi, cresce: 0 }
}
const GIRI = {}
export const giroDelTrattore = (p, i) => (GIRI[i + p.celle[i].id] ||= giroDi(i, p.celle[i].lato, edifici[p.celle[i].id].raggio))

// ------------------------------------------------------------- salvataggio
const FUORI = ['eventi', 'case', 'bagna', 'coperte', 'inArrivo', 'disegno', 'conto']
export const impacchetta = (p) => JSON.stringify({ ...p, salvatoIl: Date.now() }, (k, v) => (FUORI.includes(k) ? undefined : v))
export function riapri(testo) {
  const p = JSON.parse(testo)
  if (p.versione !== VERSIONE || p.celle.length !== LARGA * ALTA) throw new Error('salvataggio di un\'altra versione')
  p.eventi = []
  // Una cosa tolta dalla configurazione sparisce, il resto della valle resta.
  p.celle.forEach((o, i) => {
    if ((o?.t === 'edificio' && !edifici[o.id]) || (o?.t === 'campo' && o.seme && !natura.semi[o.seme])) p.celle[i] = null
  })
  p.celle.forEach((o, i) => {
    if (o?.t === 'parte' && !p.celle[o.di]?.lato) p.celle[i] = null
  })
  p.nastri = p.nastri.filter((n) => p.celle[n.da]?.t === 'edificio' && p.celle[n.a]?.t === 'edificio')
  p.nastri = p.nastri.filter((n) => !n.entra || p.nastri.some((x) => x.id === n.entra))
  for (const m of missioni.elenco.slice(0, p.missione)) for (const x of m.sblocca) if (!ha(p, x)) p.sblocchi.push(x)
  riordina(p)
  N.riconta(p)
  // Mentre non c'eri la valle ha continuato a lavorare, fino a un tetto.
  const fuori = Math.min(valle.tetto_fuori_s, Math.max(0, (Date.now() - p.salvatoIl) / 1000))
  const prima = p.monete
  const inizio = p.consegnati
  for (let t = 0; t < fuori; t += 0.5) {
    passo(p, 0.5)
    p.eventi.length = 0
  }
  return { p, via: fuori, monete: p.monete - prima, pezzi: p.consegnati - inizio }
}
