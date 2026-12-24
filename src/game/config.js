// Tutta la configurazione passa da qui. Se e' incoerente il gioco si ferma
// all'avvio con un errore in italiano: meglio di un villaggio vuoto e muto.

import partita from '../../config/partita.json'
import scuole from '../../config/scuole.json'
import armi from '../../config/armi.json'
import edifici from '../../config/edifici.json'
import benedizioni from '../../config/benedizioni.json'
import reliquie from '../../config/reliquie.json'
import sinergie from '../../config/sinergie.json'
import nemici from '../../config/nemici.json'
import ondate from '../../config/ondate.json'
import guardiani from '../../config/guardiani.json'
import progressi from '../../config/progressi.json'
import grafica from '../../config/grafica.json'
import tracciati from '../ui/tracciati.json'

export {
  partita, scuole, armi, edifici, benedizioni, reliquie, sinergie,
  nemici, ondate, guardiani, progressi, grafica, tracciati
}

export const NOMI_SCUOLE = Object.keys(scuole)

const TIPI_ATTACCO = ['proiettile', 'orbita', 'nova', 'catena', 'pozza', 'colpo']
const TIPI_EDIFICIO = [...TIPI_ATTACCO, 'muro', 'trappola', 'rendita']
const STATI = ['brucia', 'gelo', 'veleno', 'scossa', 'marchio']

// Gli effetti speciali che il motore conosce davvero. Un nome scritto male in
// configurazione sarebbe una reliquia che non fa niente, senza che si veda.
export const SPECIALI = [
  'oro_a_danno', 'case_sparano', 'vampiro', 'resuscita', 'muri_spinosi', 'doppio_colpo',
  'esecuzione', 'magia_doppia', 'danno_per_casa', 'danno_per_muro', 'prisma', 'esplosione_morte',
  'rabbia', 'primo_colpo', 'cenere', 'muri_gelano', 'nuvola', 'contagio_morte', 'campana',
  'vapore', 'fulmine_brucia', 'gas', 'rogo', 'ferro_brucia', 'superconduttore', 'veleno_su_gelo',
  'alba', 'frantuma', 'contagio', 'ira', 'parafulmine', 'veleno_ripara', 'ferro_avvelena',
  'brucia_cumula', 'veleno_doppie_pile'
]

export function trovaErrori() {
  const errori = []
  const no = (dove, cosa) => errori.push(dove + ': ' + cosa)

  const controllaEffetti = (dove, voce) => {
    for (const nome of Object.keys(voce.mod || {})) {
      if (!(nome in partita.statistiche_base)) no(dove, 'la statistica "' + nome + '" non esiste')
    }
    for (const nome of Object.keys(voce.speciali || {})) {
      if (!SPECIALI.includes(nome)) no(dove, 'l\'effetto speciale "' + nome + '" non esiste')
    }
  }
  const controllaScuola = (dove, s) => {
    if (s && !scuole[s]) no(dove, 'la scuola "' + s + '" non esiste')
  }
  const controllaIcona = (dove, voce) => {
    if (!tracciati[voce.icona]) no(dove, 'manca il disegno dell\'icona "' + voce.icona + '"')
  }
  const controllaAttacco = (dove, a) => {
    if (a.stato && !STATI.includes(a.stato.tipo)) no(dove, 'lo stato "' + a.stato.tipo + '" non esiste')
    if (TIPI_ATTACCO.includes(a.tipo) && !(a.danno > 0 && a.ricarica > 0)) no(dove, 'danno e ricarica devono essere maggiori di zero')
  }

  for (const [id, s] of Object.entries(scuole)) controllaIcona('scuole/' + id, s)

  for (const [id, a] of Object.entries(armi)) {
    const dove = 'armi/' + id
    controllaScuola(dove, a.scuola)
    controllaIcona(dove, a)
    controllaAttacco(dove, a)
    if (!TIPI_ATTACCO.includes(a.tipo)) no(dove, 'il tipo "' + a.tipo + '" non esiste')
    if (a.livelli.length !== partita.torre.livello_massimo_arma - 1) no(dove, 'servono ' + (partita.torre.livello_massimo_arma - 1) + ' livelli')
    if (!benedizioni[a.evoluzione.benedizione]) no(dove, 'l\'evoluzione chiede una benedizione che non esiste')
    else if (benedizioni[a.evoluzione.benedizione].scuola !== a.scuola) no(dove, 'l\'evoluzione chiede una benedizione di un\'altra scuola: potrebbe essere irraggiungibile')
  }
  for (const [id, e] of Object.entries(edifici)) {
    const dove = 'edifici/' + id
    controllaScuola(dove, e.scuola)
    controllaIcona(dove, e)
    controllaAttacco(dove, e)
    if (!TIPI_EDIFICIO.includes(e.tipo)) no(dove, 'il tipo "' + e.tipo + '" non esiste')
    if (!(e.costo > 0 && e.vita > 0)) no(dove, 'costo e vita devono essere maggiori di zero')
  }
  for (const [id, b] of Object.entries(benedizioni)) {
    controllaScuola('benedizioni/' + id, b.scuola)
    controllaIcona('benedizioni/' + id, b)
    controllaEffetti('benedizioni/' + id, b)
  }
  for (const [id, r] of Object.entries(reliquie)) {
    for (const s of r.scuole || []) controllaScuola('reliquie/' + id, s)
    controllaIcona('reliquie/' + id, r)
    controllaEffetti('reliquie/' + id, r)
    if (!partita.mercante.prezzo_rarita[r.rarita]) no('reliquie/' + id, 'la rarità ' + r.rarita + ' non ha un prezzo')
  }

  // Ogni coppia di scuole deve avere la sua sinergia: e' la promessa del gioco.
  const viste = new Set()
  for (const [id, s] of Object.entries(sinergie.coppie)) {
    s.scuole.forEach((x) => controllaScuola('sinergie/' + id, x))
    controllaIcona('sinergie/' + id, s)
    controllaEffetti('sinergie/' + id, s)
    const chiave = [...s.scuole].sort().join('+')
    if (viste.has(chiave)) no('sinergie/' + id, 'la coppia ' + chiave + ' è già usata')
    viste.add(chiave)
  }
  for (let i = 0; i < NOMI_SCUOLE.length; i++) {
    if (!sinergie.maestrie[NOMI_SCUOLE[i]]) no('sinergie', 'manca la maestria di ' + NOMI_SCUOLE[i])
    else {
      controllaIcona('maestrie/' + NOMI_SCUOLE[i], sinergie.maestrie[NOMI_SCUOLE[i]])
      controllaEffetti('maestrie/' + NOMI_SCUOLE[i], sinergie.maestrie[NOMI_SCUOLE[i]])
    }
    for (let j = i + 1; j < NOMI_SCUOLE.length; j++) {
      const chiave = [NOMI_SCUOLE[i], NOMI_SCUOLE[j]].sort().join('+')
      if (!viste.has(chiave)) no('sinergie', 'manca la sinergia fra ' + chiave)
    }
  }

  for (const [id, n] of Object.entries(nemici)) {
    if (!(n.vita > 0 && n.velocita > 0 && n.raggio > 0)) no('nemici/' + id, 'vita, velocità e raggio devono essere maggiori di zero')
    for (const s of Object.keys(n.resistenze || {})) controllaScuola('nemici/' + id, s)
    if (n.evoca && !nemici[n.evoca.nemico]) no('nemici/' + id, 'evoca un nemico che non esiste')
  }
  if (ondate.ondate.length !== partita.ondate_totali) no('ondate', 'ne servono ' + partita.ondate_totali + ', ce ne sono ' + ondate.ondate.length)
  ondate.ondate.forEach((o, i) => {
    for (const id of Object.keys(o.gruppi)) if (!nemici[id]) no('ondate/' + (i + 1), 'il nemico "' + id + '" non esiste')
    if (o.boss && !(nemici[o.boss] && nemici[o.boss].boss)) no('ondate/' + (i + 1), 'il boss "' + o.boss + '" non esiste')
    if (Boolean(o.boss) !== partita.tappe.boss.includes(i + 1)) no('ondate/' + (i + 1), 'le tappe dicono una cosa sul boss e l\'ondata un\'altra')
  })

  if (!(partita.campo.sotto >= 1)) no('partita/campo', 'manca "sotto": in quanti pezzi si divide ogni posto')
  for (const a of ondate.atti) if (!(a.vita > 0 && a.danno > 0)) no('ondate/atti', '"' + a.nome + '" deve avere vita e danno maggiori di zero')

  for (const [id, g] of Object.entries(guardiani)) {
    controllaScuola('guardiani/' + id, g.scuola)
    controllaEffetti('guardiani/' + id, g)
    controllaIcona('guardiani/' + id, g)
    controllaIcona('guardiani/' + id + '/magia', g.magia)
    if (!armi[g.arma]) no('guardiani/' + id, 'l\'arma "' + g.arma + '" non esiste')
    else if (armi[g.arma].scuola !== g.scuola) no('guardiani/' + id, 'l\'arma iniziale è di un\'altra scuola')
  }
  for (const [id, b] of Object.entries(progressi.bauli)) {
    controllaIcona('bauli/' + id, b)
    for (const r of b.reliquie) if (!reliquie[r]) no('bauli/' + id, 'la reliquia "' + r + '" non esiste')
  }
  for (const [id, f] of Object.entries(progressi.fondamenta)) {
    controllaIcona('fondamenta/' + id, f)
    controllaEffetti('fondamenta/' + id, f)
  }
  return errori
}
