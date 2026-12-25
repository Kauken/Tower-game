// Che cosa conviene fare adesso. Una riga di consiglio, un tasto che lampeggia
// (dove) e un dito che mostra il gesto (dito). Serve soprattutto nei primi due
// capitoli: dopo parlano i fumetti.

import { natura, edifici, bottega, mezzi, persone, LARGA, ALTA, indice, colonna, riga } from './config.js'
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
  const vicino = (q) => Math.hypot(q.x - g.mezzo().x, q.y - g.mezzo().y)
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
    const presto = g.p.missione < 8
    const uova = P.spazio(g.p, 'uovo') > 0 && (edificio('nido', (o) => o.fuori.uovo > (presto ? 0 : 2)) || edificio('pollaio', (o) => o.fuori.uovo > (presto ? 2 : 7)))
    if (uova) return { testo: 'Le uova sono pronte: passaci sopra il dito', dito: uova }
    const b = g.p.bestie.find((x) => x.s === 'gallina' && x.sazio <= 0 && !x.via && !g.p.celle[x.casa]?.dentro.becchime)
    if (b && q('becchime') > 0 && !g.p.grani.length) {
      if (edifici[g.p.celle[b.casa]?.id]?.mangiatoia) return { testo: 'La mangiatoia è vuota: passaci il dito', dito: P.centroDi(g.p, b.casa) }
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
  // Niente in attesa e monete che avanzano: dove conviene metterle.
  const investi = () => {
    const p = g.p
    const facile = (n) => n > 0 && n <= p.monete * 0.35
    if (P.ha(p, 'persone') && facile(G.prezzo(p))) {
      const manca = Object.keys(persone.mestieri).find((m) => !p.persone.some((w) => w.mestiere === m))
      if (manca) return { testo: 'Ti manca chi lavora qui: ' + persone.mestieri[manca].nome.toLowerCase(), dove: 'persone' }
    }
    const poi = mezzi[p.mezzo.liv + 1]
    if (P.ha(p, 'mezzi') && poi && facile(poi.prezzo)) return { testo: 'Puoi comprare un mezzo più grande: ' + poi.nome.toLowerCase(), dove: 'mezzo' }
    if (P.ha(p, 'livelli')) {
      const i = p.case.find((k) => facile(P.prezzoLivello(p.celle[k])))
      if (i !== undefined) return { testo: 'Puoi migliorare: ' + edifici[p.celle[i].id].nome.toLowerCase() + '. Tienici premuto il dito', dito: P.centroDi(p, i) }
    }
    if (p.persone.some((w) => facile(G.prezzoAttrezzi(w)))) return { testo: 'Compra attrezzi migliori a chi lavora con te', dove: 'persone' }
    if (P.ha(p, 'opere') && facile(M.prezzoOpera(p))) return { testo: 'Aiuta i lavori del paese: ti dà una stella', dove: 'paese' }
    if (P.ha(p, 'campo') && facile(P.prezzoDi(p, 'campo'))) return { testo: 'Hai monete da parte: allarga i campi', dove: 'costruisci' }
    return null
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
    terreno: () => {
      const l = g.p.monete >= P.prezzoLotto(g.p) && g.cartelli().sort((a, b) => vicino(a) - vicino(b))[0]
      return l && { testo: 'Tocca il cartello di un terreno vicino', dito: { x: l.x / 48, y: l.y / 48 } }
    },
    grano: () => (q('s_grano') || q('grano') || zolla((z) => z.seme === 'grano') || M.quantiInArrivo(g.p, 's_grano') ? null : soldi('Compra i semi di grano', bottega.s_grano.prezzo, 'bottega')),
    becchime: () => costruisci('tramoggia'),
    bisacce: () => soldi('Hai le monete: tocca qui in alto e compra le bisacce', mezzi[1].prezzo, 'mezzo'),
    carote: () => (q('s_carota') || q('carota') || zolla((z) => z.seme === 'carota') || M.quantiInArrivo(g.p, 's_carota') ? null : soldi('Compra i semi di carota', bottega.s_carota.prezzo, 'bottega')),
    persona: () => soldi('Apri Persone: qualcuno cerca lavoro', G.prezzo(g.p), 'persone'),
    lana: () => costruisci('pascolo') || (A.quante(g.p, 'pecora') + M.inArrivo(g.p, 'pecora') || !P.quantiEdifici(g.p, 'pascolo') ? null : soldi('Compra una pecora alla bottega', M.prezzoBestia(g.p, 'pecora'), 'bottega')),
    farina: () => costruisci('mulino'),
    semi: () => costruisci('setaccio'),
    latte: () => (A.quante(g.p, 'mucca') + M.inArrivo(g.p, 'mucca') ? null : A.casaPer(g.p, 'mucca') < 0 ? costruisci('pascolo') : soldi('Compra una mucca alla bottega', M.prezzoBestia(g.p, 'mucca'), 'bottega')),
    aiuto: () => soldi('Puoi assumere un\'altra persona', G.prezzo(g.p), 'persone'),
    stalla: () => costruisci('stalla'),
    concime: () => {
      let n = 0
      for (const i of g.p.case) for (const z of g.p.celle[i].zolle || []) if ([z.seme, z.poi, z.prima].includes('zucca')) n++
      if (n >= 8) return null
      if (!q('s_zucca')) return M.quantiInArrivo(g.p, 's_zucca') ? null : soldi('Compra i semi di zucca', bottega.s_zucca.prezzo, 'bottega')
      return inMano('s_zucca') ? { testo: 'Striscia sui campi: al prossimo raccolto saranno zucche', dito: striscia(zolla((z) => ![z.seme, z.poi].includes('zucca'))) } : { testo: 'Prendi i semi di zucca dalla Sacca', dove: 'sacca' }
    },
    carro: () => mezzi[g.p.mezzo.liv + 1] && soldi('Hai le monete: tocca qui in alto e compra ' + mezzi[g.p.mezzo.liv + 1].nome.toLowerCase(), mezzi[g.p.mezzo.liv + 1].prezzo, 'mezzo')
  }
  guida.cerca = () => {
    const m = M.missioneDi(g.p)
    guida.dito = null
    let c = PASSI[m.id]?.()
    // poi la roba in attesa di mani, se non c'e' gia' chi la fa
    const fa = (m) => g.p.persone.some((w) => w.mestiere === m)
    if (!c && !fa('campi')) c = campi()
    if (!c && fa('campi')) {
      const f = g.p.case.map((i) => g.p.celle[i].zolle && P.fermo(g.p, i)).find((x) => x && P.ha(g.p, x.id) && !M.quantiInArrivo(g.p, x.id))
      if (f) c = { testo: f.testo + '. Li trovi alla bottega', dove: 'bottega' }
    }
    if (!c && !fa('animali')) c = galline() || bestie()
    if (!c && !fa('trasporti')) c = cassetta()
    if (!c && !fa('campi')) c = more()
    if (!c) c = investi()
    g.suggerimento = c || null
    if (!c?.dito || g.occupate() || (g.p.missione > 12 && g.ozio < 6)) return
    const i = indice(Math.max(0, Math.min(LARGA - 1, Math.floor(c.dito.x))), Math.max(0, Math.min(ALTA - 1, Math.floor(c.dito.y))))
    if (i >= 0) guida.dito = c.dito
  }
  return guida
}
