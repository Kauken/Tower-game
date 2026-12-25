// Che cosa conviene fare adesso. Una riga di consiglio, un tasto che lampeggia
// (dove) e un dito che mostra il gesto (dito). Serve soprattutto nei primi due
// capitoli: dopo parlano i fumetti.

import { natura, edifici, bottega, mezzi, LARGA, ALTA, indice, colonna, riga } from './config.js'
import * as P from './partita.js'
import * as A from './animali.js'
import * as G from './persone.js'
import * as M from './mercato.js'

export function creaGuida(g) {
  const guida = { dito: null }
  const q = (id) => P.quanti(g.p, id)
  const inMano = (id) => g.mano.tipo === 'sacca' && g.mano.id === id
  const edificio = (id, f = () => true) => {
    const i = g.p.case.find((k) => g.p.celle[k].id === id && f(g.p.celle[k]))
    return i === undefined ? null : P.centroDi(g.p, i)
  }
  const cella = (f) => {
    const m = g.mezzo()
    let scelta = null
    let d0 = 1e9
    g.p.celle.forEach((o, i) => {
      if (!P.aperta(g.p, i) || !f(o, i)) return
      const [x, y] = [colonna(i) + 0.5, riga(i) + 0.5]
      const d = Math.hypot(x - m.x / 48, y - m.y / 48)
      if (d < d0) [d0, scelta] = [d, { x, y }]
    })
    return scelta
  }
  const zolla = (f) => cella((o, i) => {
    const z = P.zollaIn(g.p, i)
    return z && f(z, i)
  })
  const striscia = (d) => d && { ...d, dx: 1 }
  // le cose da fare con le mani, in ordine
  const galline = () => {
    const uova = edificio('nido', (o) => o.fuori.uovo > 0) || edificio('pollaio', (o) => o.fuori.uovo > 2)
    if (uova) return { testo: 'Le uova sono pronte: passaci sopra il dito', dito: uova }
    const b = g.p.bestie.find((x) => x.s === 'gallina' && x.sazio <= 0 && !x.via && !g.p.celle[x.casa]?.dentro.becchime)
    if (b && q('becchime') > 0 && !g.p.grani.length) {
      if (edifici[g.p.celle[b.casa]?.id]?.mangiatoia) return { testo: 'La mangiatoia è vuota: passaci il dito', dito: edificio('pollaio') }
      return inMano('becchime') ? { testo: 'Striscia sul prato: la gallina becca', dito: { x: b.x - 0.6, y: b.y + 0.3, dx: 1.2 } } : { testo: 'La gallina ha fame: prendi il becchime', dove: 'sacca' }
    }
    return null
  }
  const more = () => {
    const d = cella((o) => P.carico(o))
    return d && { testo: 'Intanto cogli le more: si vendono anche quelle', dito: d }
  }
  const cassetta = () => (M.pronti(g.p) >= 3 && M.posto(g.p) > 0 ? { testo: 'Tocca la cassetta: la roba parte col pastore', dito: edificio('cassetta') } : null)
  const campi = () => {
    const matura = zolla((z) => P.maturo(z))
    if (matura) return { testo: 'È maturo: striscia per raccogliere', dito: striscia(matura) }
    const dura = zolla((z) => !z.zappata)
    if (dura) return { testo: 'Striscia sul campo per zapparlo', dito: striscia(dura) }
    const sete = zolla((z, i) => P.assetato(z) && !g.p.bagna.has(i))
    if (sete) return { testo: 'Ha sete: striscia per annaffiare', dito: striscia(sete) }
    const vuota = zolla((z) => !z.seme)
    if (!vuota) return null
    const seme = g.nellaSacca().find((x) => x.startsWith('s_') && !P.SI_PIANTA.includes(x) && q(x) > 0)
    if (!seme) return M.quantiInArrivo(g.p, 's_rapa') ? null : { testo: 'Compra i semi alla bottega', dove: 'bottega' }
    return g.mano.tipo === 'sacca' && g.mano.id.startsWith('s_') ? { testo: 'Striscia sulla terra per seminare', dito: striscia(vuota) } : { testo: 'Scegli i semi nella Sacca', dove: 'sacca' }
  }
  const albero = () => ({ testo: 'Tieni il dito su un albero', dito: cella((o) => o?.t === 'albero' && !natura.frutti[o.specie] && o.cresce >= 1) })
  const costruisci = (id) => {
    if (P.quantiEdifici(g.p, id)) return null
    const d = edifici[id]
    if (d.legna > q('legna')) return albero()
    if (d.assi > q('assi')) return M.quantiInArrivo(g.p, 'assi') || g.p.monete < bottega.assi.prezzo ? null : { testo: 'Servono assi: comprale alla bottega', dove: 'bottega' }
    return P.divieto(g.p, id) ? null : { testo: 'Hai tutto: apri Costruisci e metti ' + d.nome.toLowerCase(), dove: 'costruisci' }
  }
  const bestie = () => {
    const b = g.p.bestie.find((x) => x.pronto)
    if (b) return { testo: b.s === 'mucca' ? 'Tieni il dito sulla mucca per mungerla' : 'Tieni il dito sulla pecora per tosarla', dito: { x: b.x, y: b.y - 0.4 } }
    const f = g.p.bestie.find((x) => x.sazio <= 0 && x.ferma && !x.morde && !x.via && g.p.celle[x.casa]?.erba)
    if (!f || g.p.persone.some((w) => w.mestiere === 'animali')) return null
    const [x, y] = A.erbaAlta(g.p, f)
    return { testo: 'Ha fame: tirala dove l\'erba è alta', dito: { x: f.x, y: f.y - 0.4, dx: x - f.x, dy: y - f.y } }
  }
  const soldi = (che, n, dove) => (g.p.monete >= n ? { testo: che, dove } : null)
  const PASSI = {
    gallina: () => (inMano('becchime') ? { testo: 'Striscia sull\'erba vicino alla gallina', dito: { x: g.p.bestie[0].x - 1.6, y: g.p.bestie[0].y + 0.2, dx: 1.4 } } : { testo: 'C\'è una gallina che non è di nessuno. Prendi il becchime', dove: 'sacca' }),
    uova: () => galline() || more() || { testo: 'Un momento: sta covando' },
    mercato: () => (q('uovo') > 0 || M.pronti(g.p) > 5 ? cassetta() || { testo: 'Tocca la cassetta: ci metti le uova', dito: edificio('cassetta') } : galline()) || more() || { testo: 'Il pastore passa, prende e torna coi soldi' },
    mangime: () => (g.p.arrivi.length || g.p.mezzo.porta.length ? { testo: 'Il becchime arriva col pastore' } : soldi('Apri la bottega: compra il becchime', bottega.becchime.prezzo, 'bottega')),
    seconda: () => (A.casaPer(g.p, 'gallina') < 0 ? null : soldi('Compra una gallina alla bottega', M.prezzoBestia(g.p, 'gallina'), 'bottega')),
    ordine: () => (g.novita.includes('ordini') ? { testo: 'Il paese ha bisogno di te: guarda gli ordini', dove: 'paese' } : null),
    legna: () => (q('alberello') > 3 && !cella((o) => o?.t === 'albero' && !natura.frutti[o.specie] && o.cresce >= 1) ? { testo: 'Ripianta gli alberelli: sono nella Sacca', dove: 'sacca' } : albero()),
    pollaio: () => costruisci('pollaio'),
    orto: () => (P.quantiEdifici(g.p, 'campo') ? null : soldi('Apri Costruisci e metti un campo', P.prezzoDi(g.p, 'campo'), 'costruisci')),
    terreno: () => soldi('Tocca il cartello di un terreno vicino', P.prezzoLotto(g.p)),
    grano: () => (q('s_grano') || q('grano') || zolla((z) => z.seme === 'grano') || M.quantiInArrivo(g.p, 's_grano') ? null : soldi('Compra i semi di grano', bottega.s_grano.prezzo, 'bottega')),
    becchime: () => costruisci('tramoggia'),
    bisacce: () => soldi('Hai le monete: tocca la cassetta e compra le bisacce', mezzi[1].prezzo, 'cassetta'),
    carote: () => (q('s_carota') || q('carota') || zolla((z) => z.seme === 'carota') || M.quantiInArrivo(g.p, 's_carota') ? null : soldi('Compra i semi di carota', bottega.s_carota.prezzo, 'bottega')),
    persona: () => soldi('Apri Persone: qualcuno cerca lavoro', G.prezzo(g.p), 'persone'),
    lana: () => costruisci('pascolo') || (A.quante(g.p, 'pecora') + M.inArrivo(g.p, 'pecora') || !P.quantiEdifici(g.p, 'pascolo') ? null : soldi('Compra una pecora alla bottega', M.prezzoBestia(g.p, 'pecora'), 'bottega')),
    farina: () => costruisci('mulino'),
    semi: () => costruisci('setaccio'),
    latte: () => (A.quante(g.p, 'mucca') + M.inArrivo(g.p, 'mucca') ? null : A.casaPer(g.p, 'mucca') < 0 ? costruisci('pascolo') : soldi('Compra una mucca alla bottega', M.prezzoBestia(g.p, 'mucca'), 'bottega')),
    stalla: () => costruisci('stalla')
  }
  guida.cerca = () => {
    const m = M.missioneDi(g.p)
    guida.dito = null
    let c = PASSI[m.id]?.()
    // la roba in attesa di mani: solo finche' il gioco e' giovane
    if (!c && g.p.missione < 13) c = campi() || galline() || cassetta() || more()
    if (!c && ['lana', 'latte'].includes(m.id)) c = bestie()
    g.suggerimento = c || null
    if (!c?.dito || g.occupate()) return
    const i = indice(Math.max(0, Math.min(LARGA - 1, Math.floor(c.dito.x))), Math.max(0, Math.min(ALTA - 1, Math.floor(c.dito.y))))
    if (i >= 0) guida.dito = c.dito
  }
  return guida
}
