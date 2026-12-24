// Il borgo: dove stanno le case, dove si puo' costruire, e **da dove passa
// l'orda**.
//
// Non ci sono corsie. Ogni nemico segue un campo di distanze ricalcolato quando
// il borgo cambia: un muro in mezzo alla strada costa come un pezzo di strada
// piu' lungo, quindi l'orda ci gira attorno se conviene e lo rompe se no. E' da
// qui che nasce la decisione di dove mettere i muri.

import { partita as regole, edifici } from './config.js'
import { caso, mescola } from './caso.js'

const C = regole.campo
export const COLONNE = C.colonne
export const RIGHE = C.righe
export const CELLA = C.cella
export const LARGHEZZA = COLONNE * CELLA
export const ALTEZZA = RIGHE * CELLA
export const TORRE_C = Math.floor(COLONNE / 2)
export const TORRE_R = Math.floor(RIGHE / 2)
export const TORRE_X = (TORRE_C + 0.5) * CELLA
export const TORRE_Y = (TORRE_R + 0.5) * CELLA

const SOTTO = C.sotto
const SC = COLONNE * SOTTO
const SR = RIGHE * SOTTO
export const PASSO = CELLA / SOTTO
const TOTALE = SC * SR

export const indiceCella = (c, r) => r * COLONNE + c
export const centroX = (c) => (c + 0.5) * CELLA
export const centroY = (r) => (r + 0.5) * CELLA

const interna = (c, r) => c >= C.bordo && r >= C.bordo && c < COLONNE - C.bordo && r < RIGHE - C.bordo

export function generaVillaggio(p) {
  for (let tentativo = 0; tentativo < 60; tentativo++) {
    const v = prova(p)
    if (v) return v
  }
  throw new Error('Non riesco a disegnare un villaggio: troppe case o troppi ostacoli in config/partita.json')
}

function prova(p) {
  const celle = new Array(COLONNE * RIGHE).fill(null)
  celle[indiceCella(TORRE_C, TORRE_R)] = 'torre'
  const posti = []
  for (let r = 0; r < RIGHE; r++) {
    for (let c = 0; c < COLONNE; c++) {
      if (interna(c, r) && Math.max(Math.abs(c - TORRE_C), Math.abs(r - TORRE_R)) >= C.distanza_minima_case_torre) posti.push([c, r])
    }
  }
  mescola(p, posti)
  const vicini = (c, r, tipo) => {
    let quanti = 0
    for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) {
      if ((x || y) && celle[indiceCella(c + x, r + y)] === tipo) quanti++
    }
    return quanti
  }
  const caseMesse = []
  const ostacoli = []
  // Le case si dividono fra sopra e sotto la torre, o l'orda avrebbe un lato vuoto.
  for (const [c, r] of posti) {
    if (caseMesse.length >= C.case) break
    const sopra = r < TORRE_R
    if (caseMesse.filter((x) => x[1] < TORRE_R === sopra).length >= C.case / 2 + 1) continue
    if (vicini(c, r, 'casa') > 1) continue
    celle[indiceCella(c, r)] = 'casa'
    caseMesse.push([c, r])
  }
  for (const [c, r] of posti) {
    if (ostacoli.length >= C.ostacoli) break
    if (celle[indiceCella(c, r)] || vicini(c, r, 'ostacolo') || vicini(c, r, 'casa') > 2) continue
    celle[indiceCella(c, r)] = 'ostacolo'
    ostacoli.push({ c, r, variante: Math.floor(caso(p) * 4) })
  }
  if (caseMesse.length < C.case) return null
  // Da ogni punto del bordo si deve poter arrivare alla torre senza rompere niente.
  const visti = new Set([indiceCella(TORRE_C, TORRE_R)])
  const coda = [[TORRE_C, TORRE_R]]
  while (coda.length) {
    const [c, r] = coda.pop()
    for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const a = c + x
      const b = r + y
      if (a < 0 || b < 0 || a >= COLONNE || b >= RIGHE) continue
      const i = indiceCella(a, b)
      if (visti.has(i) || celle[i]) continue
      visti.add(i)
      coda.push([a, b])
    }
  }
  for (let i = 0; i < celle.length; i++) if (!celle[i] && !visti.has(i)) return null
  return { celle, ostacoli, case: caseMesse.map(([c, r]) => ({ c, r, variante: Math.floor(caso(p) * 4) })) }
}

// ------------------------------------------------------------------ le strade

export function creaStrade() {
  const nuovo = () => new Int16Array(TOTALE)
  const torre = []
  const rumori = []
  for (let v = 0; v < C.varianti_strada; v++) {
    torre.push(nuovo())
    rumori.push(new Float32Array(TOTALE))
  }
  return {
    torre, rumori, case: nuovo(), edifici: nuovo(), ciSonoCase: false, ciSonoEdifici: false,
    costo: new Float64Array(TOTALE),
    // Float64 e non Float32: con l'arrotondamento il confronto "gia' visitato"
    // falliva a caso e mezza orda perdeva la strada, passando dentro ai muri.
    distanza: new Float64Array(TOTALE),
    struttura: new Array(TOTALE).fill(null)
  }
}

export function rimescolaStrade(p) {
  for (const rumore of p.strade.rumori) for (let i = 0; i < TOTALE; i++) rumore[i] = caso(p) * C.rumore_strada
}

export const sottoIndice = (x, y) => {
  let c = Math.floor(x / PASSO)
  let r = Math.floor(y / PASSO)
  c = c < 0 ? 0 : c >= SC ? SC - 1 : c
  r = r < 0 ? 0 : r >= SR ? SR - 1 : r
  return r * SC + c
}
export const sottoX = (i) => ((i % SC) + 0.5) * PASSO
export const sottoY = (i) => (Math.floor(i / SC) + 0.5) * PASSO

export const ferma = (s) => s.viva && !(s.tipo !== 'casa' && edifici[s.tipo].passabile)

function sottoCelle(c, r, fa) {
  for (let y = 0; y < SOTTO; y++) for (let x = 0; x < SOTTO; x++) fa((r * SOTTO + y) * SC + c * SOTTO + x)
}

export function ricalcolaStrade(p) {
  const s = p.strade
  s.costo.fill(1)
  s.struttura.fill(null)
  for (const o of p.villaggio.ostacoli) sottoCelle(o.c, o.r, (i) => { s.costo[i] = Infinity })
  for (const st of p.strutture) {
    if (!ferma(st)) continue
    const extra = Math.min(C.costo_struttura_massimo, C.costo_struttura_base + st.vita * C.costo_struttura_per_vita)
    sottoCelle(st.c, st.r, (i) => {
      s.costo[i] = 1 + extra
      s.struttura[i] = st
    })
  }
  const sorgenti = []
  sottoCelle(TORRE_C, TORRE_R, (i) => sorgenti.push(i))
  for (let v = 0; v < s.torre.length; v++) propaga(s, sorgenti, s.rumori[v], s.torre[v])

  const daCase = []
  const daEdifici = []
  for (const st of p.strutture) {
    if (!ferma(st)) continue
    if (st.tipo === 'casa') sottoCelle(st.c, st.r, (i) => daCase.push(i))
    else if (st.tipo !== 'muro') sottoCelle(st.c, st.r, (i) => daEdifici.push(i))
  }
  s.ciSonoCase = daCase.length > 0
  s.ciSonoEdifici = daEdifici.length > 0
  if (s.ciSonoCase) propaga(s, daCase, s.rumori[0], s.case)
  if (s.ciSonoEdifici) propaga(s, daEdifici, s.rumori[0], s.edifici)
}

const DX = [1, -1, 0, 0, 1, 1, -1, -1]
const DY = [0, 0, 1, -1, 1, -1, 1, -1]

// Il controllo del guasto di sopra: quanti pezzi di terreno non sanno dove
// andare? La simulazione si ferma se non e' zero.
export function terrenoPerso(p) {
  let persi = 0
  for (const campo of p.strade.torre) for (let i = 0; i < TOTALE; i++) if (campo[i] < 0 && p.strade.costo[i] !== Infinity) persi++
  return persi
}

// Dijkstra all'indietro dalla meta: per ogni pezzetto di terreno dice qual e'
// il prossimo. Gira solo quando il borgo cambia, non a ogni fotogramma.
function propaga(s, sorgenti, rumore, verso) {
  const d = s.distanza
  d.fill(Infinity)
  verso.fill(-1)
  const mucchio = []
  const spingi = (i, v) => {
    let k = mucchio.length
    mucchio.push([v, i])
    while (k > 0) {
      const su = (k - 1) >> 1
      if (mucchio[su][0] <= mucchio[k][0]) break
      const t = mucchio[su]
      mucchio[su] = mucchio[k]
      mucchio[k] = t
      k = su
    }
  }
  const togli = () => {
    const cima = mucchio[0]
    const fine = mucchio.pop()
    if (mucchio.length) {
      mucchio[0] = fine
      let k = 0
      for (;;) {
        const a = 2 * k + 1
        const b = a + 1
        let m = k
        if (a < mucchio.length && mucchio[a][0] < mucchio[m][0]) m = a
        if (b < mucchio.length && mucchio[b][0] < mucchio[m][0]) m = b
        if (m === k) break
        const t = mucchio[m]
        mucchio[m] = mucchio[k]
        mucchio[k] = t
        k = m
      }
    }
    return cima
  }
  for (const i of sorgenti) {
    d[i] = 0
    verso[i] = i
    spingi(i, 0)
  }
  while (mucchio.length) {
    const [v, i] = togli()
    if (v > d[i]) continue
    const c = i % SC
    const r = (i / SC) | 0
    // il costo si paga per entrare in `i` venendo dal vicino
    const entra = s.costo[i] + rumore[i]
    for (let k = 0; k < 8; k++) {
      const a = c + DX[k]
      const b = r + DY[k]
      if (a < 0 || b < 0 || a >= SC || b >= SR) continue
      const j = b * SC + a
      if (s.costo[j] === Infinity) continue
      if (k > 3 && (s.costo[r * SC + a] > 1 || s.costo[b * SC + c] > 1)) continue
      const nuovo = v + entra * (k > 3 ? 1.414 : 1)
      if (nuovo < d[j]) {
        d[j] = nuovo
        verso[j] = i
        spingi(j, nuovo)
      }
    }
  }
}
