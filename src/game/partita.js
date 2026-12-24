// Una partita, dall'inizio alla fine. E' l'unico posto che ne cambia la fase:
//
//   quiete   costruisci, ripari, guardi cosa arriva. Il tempo e' fermo.
//   ondata   l'orda entra nel borgo.
//   fine     la torre e' caduta, oppure e' arrivata l'alba.
//
// Le `scelte` sono la coda di quello che il giocatore deve decidere: finche' ce
// n'e' una, il gioco e' in pausa.

import { partita as regole, edifici, guardiani, progressi } from './config.js'
import { semeNuovo } from './caso.js'
import {
  generaVillaggio, creaStrade, rimescolaStrade, ricalcolaStrade, indiceCella, centroX, centroY, COLONNE, RIGHE, TORRE_X, TORRE_Y
} from './villaggio.js'
import { ricalcola } from './statistiche.js'
import { aggiornaBonus, curaTorre, scoppio, blocca, crescitaEco, colpisci, vicinoA } from './danni.js'
import { sinergie } from './config.js'
import { preparaOndata, aggiornaArrivi, aggiornaNemici, rifaiVivi, scegliLati } from './nemici.js'
import { aggiornaTorre, aggiornaStrutture, aggiornaProiettili, aggiornaPozze, cadeMagia } from './attacchi.js'
import { apriMercante, apriBivio, attraversa, pescaCarte, pescaReliquie, daiCarta, daiReliquia } from './offerte.js'

const F = sinergie.forze
const niente = () => {}
export const EFFETTI_MUTI = {
  numero: niente, saetta: niente, nube: niente, nova: niente, tiro: niente, lancio: niente, castigo: niente, magia: niente,
  morte: niente, crollo: niente, torreColpita: niente, dardoNemico: niente, costruito: niente, raccolto: niente
}

const CAMPI_SALVATI = [
  'seme', 'caso', 'guardiano', 'grado', 'scuoleAperte', 'bauliAperti', 'fondamenta', 'ondata', 'oro', 'oroFrazione', 'vita', 'vitaExtra', 'vitaQuota',
  'livello', 'esperienza', 'dadi', 'dadiDati', 'benedizioni', 'reliquie', 'villaggio', 'scelte', 'ampolle', 'uccisi', 'danniFatti',
  'sinergieViste', 'resuscitata', 'sfidaAccettata', 'lati', 'durata', 'riepilogo'
]

function base() {
  const p = {
    ondata: 0, oro: 0, oroFrazione: 0, oroOndata: 0, vita: regole.torre.vita, vitaMassima: 0, vitaExtra: 0, vitaQuota: 1,
    livello: 1, esperienza: 0, dadi: regole.scelte.dadi_iniziali, dadiDati: 0,
    armi: [], benedizioni: {}, reliquie: [], strutture: [], ampolle: [], forzieri: [], scelte: [], eventi: [], lati: [],
    uccisi: 0, danniFatti: {}, sinergieViste: [], sinergie: [], resuscitata: false, sfida: false, sfidaAccettata: false, durata: 0, riepilogo: null,
    fase: 'quiete', vinta: false, tempo: 0, tempoOndata: 0, prossimaSaetta: 0, magiaT: 0, magieInArrivo: [], furia: 0,
    campanaT: 0, albaT: 0, nuvolaT: 0, bonus: 1, bonusT: 0, boss: null, inArrivo: [], prossimo: 0, totaleOndata: 0, stradeSporche: true,
    vivi: [], fx: EFFETTI_MUTI, strade: creaStrade()
  }
  p.nemici = Array.from({ length: regole.limiti.nemici }, () => ({ attivo: false, orbite: new Array(8).fill(0), x: 0, y: 0, vx: 0, vy: 0 }))
  p.proiettili = Array.from({ length: regole.limiti.proiettili }, () => ({ attivo: false, colpiti: [] }))
  p.pozze = Array.from({ length: regole.limiti.pozze }, () => ({ attivo: false }))
  return p
}

const nuovaStruttura = (tipo, c, r, variante = 0) => ({ tipo, c, r, livello: 1, viva: true, vita: undefined, vitaMassima: 0, t: 0, scossa: 0, scatto: -9, variante, speso: 0 })

export function creaPartita({ guardiano, grado = 0, scuole, bauli = [], fondamenta = {}, seme = semeNuovo() }) {
  const p = base()
  Object.assign(p, { guardiano, grado, scuoleAperte: scuole, bauliAperti: bauli, fondamenta, seme, caso: seme })
  p.villaggio = generaVillaggio(p)
  for (const k of p.villaggio.case) p.strutture.push(nuovaStruttura('casa', k.c, k.r, k.variante))
  p.oro = regole.economia.oro_iniziale + (fondamenta.scorte || 0) * progressi.fondamenta.scorte.oro_iniziale
  p.armi.push({ id: guardiani[guardiano].arma, livello: 1, evoluta: false, t: 0, angolo: 0, coda: 0, codaT: 0 })
  ricalcola(p)
  p.vita = p.vitaMassima
  p.lati = scegliLati(p, 1)
  rimescolaStrade(p)
  ricalcolaStrade(p)
  return p
}

export function impacchetta(p) {
  const dati = {}
  for (const k of CAMPI_SALVATI) dati[k] = p[k]
  dati.armi = p.armi.map((a) => ({ id: a.id, livello: a.livello, evoluta: a.evoluta }))
  dati.strutture = p.strutture.map((s) => ({ tipo: s.tipo, c: s.c, r: s.r, livello: s.livello, viva: s.viva, vita: s.vita, variante: s.variante, speso: s.speso }))
  return JSON.stringify(dati)
}

export function riapri(testo) {
  const dati = JSON.parse(testo)
  const p = base()
  for (const k of CAMPI_SALVATI) if (dati[k] !== undefined) p[k] = dati[k]
  p.armi = dati.armi.map((a) => ({ ...a, t: 0, angolo: 0, coda: 0, codaT: 0 }))
  p.strutture = dati.strutture.map((s) => ({ ...nuovaStruttura(s.tipo, s.c, s.r), ...s }))
  const vita = dati.vita
  p.sinergie = null
  ricalcola(p)
  p.vita = Math.min(vita, p.vitaMassima)
  rimescolaStrade(p)
  ricalcolaStrade(p)
  return p
}

export const sogliaEsperienza = (p) =>
  Math.round(regole.esperienza.prima_soglia + regole.esperienza.crescita_lineare * Math.pow(p.livello - 1, regole.esperienza.crescita_esponente))

// ------------------------------------------------------------------- un passo

export function avviaOndata(p) {
  if (p.fase !== 'quiete' || p.scelte.length) return false
  p.ondata++
  p.fase = 'ondata'
  p.sfida = p.sfidaAccettata
  p.sfidaAccettata = false
  p.tempoOndata = 0
  p.oroOndata = 0
  p.magiaT = 0
  p.boss = null
  p.campanaT = F.campana_ogni_s / 2
  p.albaT = F.alba_ogni_s / 2
  p.riepilogo = null
  rimescolaStrade(p)
  ricalcolaStrade(p)
  preparaOndata(p)
  p.eventi.push({ tipo: 'ondata', n: p.ondata })
  return true
}

export function passo(p, dt) {
  if (p.scelte.length || p.fase === 'fine') return
  p.tempo += dt
  if (p.fase !== 'ondata') return
  p.durata += dt
  if (p.stradeSporche) {
    p.stradeSporche = false
    ricalcolaStrade(p)
    ricalcola(p) // un edificio perso puo' spegnere una sinergia
  }
  p.bonusT -= dt
  if (p.bonusT <= 0) {
    p.bonusT = 0.25
    aggiornaBonus(p)
  }
  aggiornaArrivi(p, dt)
  rifaiVivi(p)
  aggiornaNemici(p, dt)
  aggiornaTorre(p, dt)
  aggiornaStrutture(p, dt)
  aggiornaProiettili(p, dt)
  aggiornaPozze(p, dt)
  aggiornaPoteri(p, dt)
  aggiornaForzieri(p, dt)

  if (p.vita <= 0) {
    p.fase = 'fine'
    p.vinta = false
    p.eventi.push({ tipo: 'fine' })
    return
  }
  while (p.esperienza >= sogliaEsperienza(p)) {
    p.esperienza -= sogliaEsperienza(p)
    p.livello++
    p.scelte.push({ tipo: 'livello', titolo: 'Livello ' + p.livello, carte: null })
  }
  if (p.scelte.length) return preparaScelta(p)
  if (p.prossimo >= p.inArrivo.length && !p.forzieri.length) {
    rifaiVivi(p)
    if (!p.vivi.length) chiudiOndata(p)
  }
}

// Le carte si pescano quando tocca a loro, non quando sali di livello: con due
// livelli insieme la seconda mano deve sapere cosa hai preso nella prima.
function preparaScelta(p) {
  const s = p.scelte[0]
  if (!s) return
  if (s.tipo === 'livello' && !s.carte) s.carte = pescaCarte(p, s.soloArmi)
  if (s.tipo === 'reliquia' && !s.reliquie) s.reliquie = pescaReliquie(p, s.quante, s.minima, s.massima)
  if (s.tipo === 'mercante' && !s.merce) Object.assign(s, apriMercante(p))
  if (s.tipo === 'bivio' && !s.porte) Object.assign(s, apriBivio(p))
  if (s.tipo === 'reliquia' && !s.reliquie.length) {
    p.scelte.shift()
    p.oro += regole.forziere.oro
    preparaScelta(p)
  }
}

function aggiornaPoteri(p, dt) {
  const sp = p.sp
  if (p.S.rigenera) curaTorre(p, p.S.rigenera * dt)
  if (p.magiaT > 0) p.magiaT -= dt
  if (p.furia > 0) p.furia -= dt
  for (let i = p.magieInArrivo.length - 1; i >= 0; i--) {
    const m = p.magieInArrivo[i]
    m.s -= dt
    if (m.s <= 0) {
      p.magieInArrivo.splice(i, 1)
      cadeMagia(p, m.x, m.y)
    }
  }
  if (sp.campana && (p.campanaT -= dt) <= 0) {
    p.campanaT = F.campana_ogni_s
    p.fx.nova(TORRE_X, TORRE_Y, 330, 'sacro')
    for (const n of p.vivi) if (n.attivo) blocca(n, F.campana_s)
  }
  if (sp.alba && (p.albaT -= dt) <= 0) {
    p.albaT = F.alba_ogni_s
    p.fx.nova(TORRE_X, TORRE_Y, 330, 'gelo')
    for (const n of p.vivi) if (n.attivo) blocca(n, regole.stati.congelato_s)
  }
  if (sp.nuvola && (p.nuvolaT -= dt) <= 0) {
    p.nuvolaT = F.nuvola_ogni_s
    const vivi = p.vivi.filter((n) => n.attivo)
    if (vivi.length) {
      const n = vivi[Math.floor(Math.random() * vivi.length)]
      p.fx.saetta(n.x, n.y - 160, n.x, n.y)
      colpisci(p, n, F.nuvola_danno * crescitaEco(p), 'fulmine', 'eco', 'nuvola')
    }
  }
}

function aggiornaForzieri(p, dt) {
  for (let i = p.forzieri.length - 1; i >= 0; i--) {
    const f = p.forzieri[i]
    f.s -= dt
    if (f.s > 0) continue
    p.forzieri.splice(i, 1)
    const R = regole.forziere
    const tiro = Math.random()
    p.fx.raccolto(f.x, f.y, 'forziere')
    if (tiro < R.reliquia) p.scelte.push({ tipo: 'reliquia', titolo: 'Il forziere del campione', quante: 2, minima: 1, massima: 2 })
    else if (tiro < R.reliquia + R.potenziamento) p.scelte.push({ tipo: 'livello', titolo: 'Il forziere del campione', carte: null })
    else {
      const oro = R.oro + R.oro_per_ondata * p.ondata
      p.oro += oro
      p.eventi.push({ tipo: 'oro', quanto: oro })
    }
  }
}

function chiudiOndata(p) {
  const E = regole.economia
  let tasse = 0
  let salve = 0
  let mercati = 0
  for (const s of p.strutture) {
    if (!s.viva) continue
    if (s.tipo === 'casa') {
      salve++
      tasse += regole.casa.tassa * p.S.tasse
    } else if (s.e.rendita) mercati += s.e.rendita
    s.vita = Math.min(s.vitaMassima, s.vita + s.vitaMassima * regole.strutture.recupero_fine_ondata)
  }
  tasse = Math.round(tasse)
  const premio = E.premio_ondata + E.premio_ondata_crescita * p.ondata
  p.riepilogo = { ondata: p.ondata, bottino: p.oroOndata, tasse, salve, case: regole.campo.case, mercati, premio }
  p.oro += tasse + mercati + premio
  curaTorre(p, p.vitaMassima * regole.torre.cura_fine_ondata)
  for (const b of p.proiettili) b.attivo = false
  for (const z of p.pozze) z.attivo = false
  p.furia = 0
  p.magiaT = 0
  p.boss = null
  p.magieInArrivo.length = 0

  if (p.ondata >= regole.ondate_totali) {
    p.fase = 'fine'
    p.vinta = true
    p.eventi.push({ tipo: 'fine' })
    return
  }
  p.fase = 'quiete'
  if (p.sfida) p.scelte.push({ tipo: 'reliquia', titolo: 'Sfida vinta', quante: 3, minima: 2, massima: 3 })
  p.sfida = false
  const T = regole.tappe
  if (T.boss.includes(p.ondata)) p.scelte.push({ tipo: 'reliquia', titolo: 'Il tesoro del boss', quante: 3, minima: 2, massima: 3 })
  if (T.bivio.includes(p.ondata)) p.scelte.push({ tipo: 'bivio' })
  if (T.mercante.includes(p.ondata)) p.scelte.push({ tipo: 'mercante' })
  p.lati = scegliLati(p, p.ondata + 1)
  rimescolaStrade(p)
  ricalcolaStrade(p)
  preparaScelta(p)
  p.eventi.push({ tipo: 'respinta', n: p.ondata })
}

// -------------------------------------------------------- comandi del giocatore

function chiudiScelta(p, scelta) {
  const i = p.scelte.indexOf(scelta)
  if (i >= 0) p.scelte.splice(i, 1)
  preparaScelta(p)
}

export function scegli(p, k) {
  const s = p.scelte[0]
  if (!s) return
  if (s.tipo === 'livello') daiCarta(p, s.carte[k])
  else if (s.tipo === 'reliquia') daiReliquia(p, s.reliquie[k])
  else if (s.tipo === 'bivio') attraversa(p, s.porte[k])
  chiudiScelta(p, s)
}

export function saltaScelta(p) {
  const s = p.scelte[0]
  if (!s) return
  if (s.tipo === 'livello' || s.tipo === 'reliquia') p.oro += regole.economia.salta_carta
  chiudiScelta(p, s)
}

export function rilancia(p) {
  const s = p.scelte[0]
  if (!s || p.dadi < 1) return false
  if (s.tipo === 'livello') s.carte = pescaCarte(p, s.soloArmi)
  else if (s.tipo === 'reliquia') s.reliquie = pescaReliquie(p, s.reliquie.length, s.minima || 1, s.massima || 3)
  else return false
  p.dadi--
  return true
}

export function compra(p, cosa, k) {
  const s = p.scelte[0]
  if (!s || s.tipo !== 'mercante') return false
  const voce = cosa === 'reliquia' ? s.merce[k] : cosa === 'arma' ? s.arma : cosa === 'cura' ? s.cura : null
  if (cosa === 'rimescola') {
    if (p.oro < s.rimescola) return false
    p.oro -= s.rimescola
    const prossimo = s.rimescola + regole.mercante.rimescola_aumento
    const cura = s.cura
    Object.assign(s, apriMercante(p), { rimescola: prossimo, cura })
    return true
  }
  if (!voce || voce.preso || p.oro < voce.prezzo) return false
  p.oro -= voce.prezzo
  voce.preso = true
  if (cosa === 'reliquia') daiReliquia(p, voce.id)
  else if (cosa === 'arma') daiCarta(p, voce.carta)
  else curaTorre(p, p.vitaMassima * regole.mercante.cura_quota)
  return true
}

export const strutturaIn = (p, c, r) => p.strutture.find((s) => s.c === c && s.r === r) || null

// Perche' qui non si puo' costruire? null vuol dire che si puo'.
export function divieto(p, tipo, c, r) {
  const b = regole.campo.bordo
  if (c < b || r < b || c >= COLONNE - b || r >= RIGHE - b) return 'Troppo vicino al bosco'
  if (p.villaggio.celle[indiceCella(c, r)] === 'torre') return 'Qui c\'è la torre'
  if (p.villaggio.celle[indiceCella(c, r)] === 'ostacolo') return 'Il posto è occupato'
  if (strutturaIn(p, c, r)) return 'Il posto è occupato'
  const def = edifici[tipo]
  if (def.massimo && p.strutture.filter((s) => s.tipo === tipo).length >= def.massimo) return 'Ne puoi avere al massimo ' + def.massimo
  if (p.oro < def.costo) return 'Non hai abbastanza oro'
  return null
}

export function costruisci(p, tipo, c, r) {
  if (p.fase !== 'quiete' || divieto(p, tipo, c, r)) return false
  p.oro -= edifici[tipo].costo
  const s = nuovaStruttura(tipo, c, r)
  s.speso = edifici[tipo].costo
  p.strutture.push(s)
  aggiornaBorgo(p)
  p.fx.costruito(centroX(c), centroY(r))
  return true
}

function aggiornaBorgo(p) {
  ricalcola(p)
  ricalcolaStrade(p)
}

export const costoMiglioria = (s) => Math.round(edifici[s.tipo].costo * edifici[s.tipo].miglioria.costo_per * s.livello)
export const costoRicostruzione = (s) => (s.tipo === 'casa' ? regole.casa.ricostruire : Math.round(s.speso * regole.strutture.quota_ricostruzione))
export const resoDemolizione = (s) => Math.round(s.speso * regole.strutture.quota_demolizione * (s.viva ? 1 : 0.3))

export function migliora(p, s) {
  if (p.fase !== 'quiete' || s.tipo === 'casa' || !s.viva || s.livello >= regole.strutture.livello_massimo) return false
  const costo = costoMiglioria(s)
  if (p.oro < costo) return false
  p.oro -= costo
  s.speso += costo
  s.livello++
  s.vita = undefined
  s.vitaMassima = 0
  aggiornaBorgo(p)
  p.fx.costruito(centroX(s.c), centroY(s.r))
  return true
}

export function ricostruisci(p, s) {
  if (p.fase !== 'quiete' || s.viva) return false
  const costo = costoRicostruzione(s)
  if (p.oro < costo) return false
  p.oro -= costo
  s.viva = true
  s.vita = undefined
  s.vitaMassima = 0
  aggiornaBorgo(p)
  p.fx.costruito(centroX(s.c), centroY(s.r))
  return true
}

export function demolisci(p, s) {
  if (p.fase !== 'quiete' || s.tipo === 'casa') return false
  p.oro += resoDemolizione(s)
  p.strutture.splice(p.strutture.indexOf(s), 1)
  aggiornaBorgo(p)
  return true
}

export const macerie = (p) => p.strutture.filter((s) => !s.viva)

export function ricostruisciTutto(p) {
  // prima le case: pagano le tasse
  const elenco = macerie(p).sort((a, b) => (a.tipo === 'casa' ? 0 : 1) - (b.tipo === 'casa' ? 0 : 1))
  let fatte = 0
  for (const s of elenco) if (ricostruisci(p, s)) fatte++
  return fatte
}

export function usaAmpolla(p, a) {
  const i = p.ampolle.indexOf(a)
  if (i < 0 || p.fase !== 'ondata') return false
  const def = regole.ampolle.tipi[a.tipo]
  p.ampolle.splice(i, 1)
  p.fx.raccolto(a.x, a.y, a.tipo)
  if (a.tipo === 'fuoco') {
    const area = def.area * p.S.area
    p.fx.magia(a.x, a.y, area, 'fuoco')
    scoppio(p, a.x, a.y, area, def.danno * Math.pow(def.per_ondata, p.ondata - 1), 'fuoco', 'ampolle')
  } else if (a.tipo === 'gelo') {
    p.fx.nova(TORRE_X, TORRE_Y, 330, 'gelo')
    for (const n of p.vivi) if (n.attivo) blocca(n, def.durata_s)
  } else if (a.tipo === 'furia') p.furia = def.durata_s
  else if (a.tipo === 'cura') curaTorre(p, p.vitaMassima * def.quota)
  else if (a.tipo === 'oro') p.oro += def.oro + p.ondata
  return true
}

export function runeGuadagnate(p) {
  const R = regole.rune
  const finite = p.vinta ? p.ondata : Math.max(0, p.ondata - (p.fase === 'quiete' ? 0 : 1))
  let r = finite * R.per_ondata + regole.tappe.boss.filter((b) => b <= finite).length * R.per_boss
  if (p.vinta) r += R.vittoria
  return Math.round(r * regole.difficolta.gradi[p.grado].rune)
}

export { vicinoA }
