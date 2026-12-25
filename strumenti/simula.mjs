// Fa giocare al computer la valle e dice dopo quanti minuti arriva ogni traguardo.
//
//   npm run simula                       tre ritmi: svelto, normale, tranquillo
//   npm run simula -- --salva CARTELLA   lascia li' una valle salvata dopo ogni traguardo
//
// Usa le regole vere del gioco. Un ritmo e' quanti secondi costa un gesto.

import { writeFileSync, mkdirSync } from 'node:fs'
import { spawn } from 'node:child_process'
import { natura, animali, edifici, mezzi, bottega, missioni, valle, roba, LARGA, indice, colonna, riga, trovaErrori } from '../src/game/config.js'
import * as P from '../src/game/partita.js'
import * as A from '../src/game/animali.js'
import * as G from '../src/game/persone.js'
import * as M from '../src/game/mercato.js'

const errori = trovaErrori()
if (errori.length) {
  console.log(errori.join('\n'))
  process.exit(1)
}
const RITMI = { svelto: 0.22, normale: 0.4, tranquillo: 0.7 }
const dopo = (che) => process.argv.includes(che) && process.argv[process.argv.indexOf(che) + 1]
const EXTRA = 6
const MAX = 3600 * 5
const SCADE = Date.now() + 50000
const min = (s) => (s / 60).toFixed(1)

if (!dopo('--ritmo')) {
  const giri = await Promise.all(Object.keys(RITMI).map((n) => new Promise((ok) => {
    let testo = ''
    const salva = dopo('--salva') && n === 'normale' ? ['--salva', dopo('--salva')] : []
    const f = spawn(process.execPath, ['--disable-warning=ExperimentalWarning', process.argv[1], '--ritmo', n, ...salva])
    f.stdout.on('data', (d) => (testo += d))
    f.stderr.on('data', (d) => (testo += d))
    f.on('close', () => ok([n, testo]))
  })))
  const r = {}
  for (const [n, t] of giri) try {
    r[n] = JSON.parse(t)
  } catch (e) {
    console.log(n + ':\n' + t)
    process.exit(1)
  }
  const riga_ = (nome, v) => console.log(nome.padEnd(34) + v.map((x) => String(x).padStart(11)).join(''))
  riga_('minuti', Object.keys(r))
  missioni.elenco.forEach((m, k) => {
    if (!k || missioni.elenco[k - 1].cap !== m.cap) console.log('-- ' + missioni.capitoli[m.cap - 1].nome)
    riga_('   ' + m.nome, [...Object.values(r).map((x) => (x.quando[k] ? min(x.quando[k]) : 'mai')), ...(process.argv.includes('--soldi') ? [r.normale.foto[k]] : [])])
  })
  for (let k = 0; k < EXTRA; k++) riga_('   dopo: ' + (k + 1) + ' livelli del paese', Object.values(r).map((x) => (x.quando[missioni.elenco.length + k] ? min(x.quando[missioni.elenco.length + k]) : 'mai')))
  riga_('mani ferme % per capitolo', Object.values(r).map((x) => x.pause.join('/')))
  riga_('monete al minuto, alla fine', Object.values(r).map((x) => x.rende))
  for (const [n, x] of Object.entries(r)) if (x.bloccato) console.log(n + ' si e\' fermato: ' + x.bloccato)
  process.exit(0)
}

// ------------------------------------------------------------- un giocatore
const g = RITMI[dopo('--ritmo')]
const cartella = dopo('--salva')
if (cartella) mkdirSync(cartella, { recursive: true })
const p = P.creaPartita()
const quando = []
const foto = []
const pause = missioni.capitoli.map(() => [0, 0])
const incassi = []
p.conto = (n) => incassi.push([p.tempo, n])
let fine = false
const traguardi = () => missioni.elenco.length + Math.max(0, p.paese - 12)
function aspetta(s, ferme) {
  const c = pause[P.capitolo(p) - 1]
  c[1] += s
  if (ferme) c[0] += s
  for (let t = 0; t < s; t += 0.05) P.passo(p, 0.05)
  for (const e of p.eventi.splice(0)) {
    if (e.tipo === 'missione' || (e.tipo === 'paese' && p.missione >= missioni.elenco.length)) {
      quando.push(p.tempo)
      foto.push(Math.round(p.monete) + 'm ' + p.bestie.length + 'b ' + P.quantiEdifici(p, 'campo') + 'c ' + p.persone.length + 'p L' + p.paese + ' t' + p.lotti.length)
      if (cartella) writeFileSync(cartella + '/' + String(quando.length).padStart(2, '0') + '_' + (e.missione?.id || 'livello' + p.paese) + '.json', P.impacchetta(p))
    }
  }
  if (quando.length >= missioni.elenco.length + EXTRA) fine = true
}
const gesto = (k = 1) => aspetta(g * k)
const conto = (id) => P.quanti(p, id) + M.quantiInArrivo(p, id)
const colture = () => Object.keys(natura.semi).filter((s) => P.ha(p, 's_' + s))
const rende = (s) => (s === 'fieno' ? 0 : ((roba[s].prezzo * natura.semi[s].resa - bottega['s_' + s].prezzo / bottega['s_' + s].pezzi) / (natura.semi[s].cresce_s + 12)))

function posto(id) {
  const casa = P.trova(p, 'casa')
  let scelto = -1
  let d0 = 1e9
  p.celle.forEach((_, i) => {
    if (P.nonCiSta(p, id, colonna(i), riga(i))) return
    let d = Math.hypot(colonna(i) - colonna(casa) - 4, riga(i) - riga(casa) - 3)
    if (id === 'campo') d += (colonna(i) % 2) * 3 + (riga(i) % 2) * 3
    if (d < d0) [d0, scelto] = [d, i]
  })
  return scelto
}
function costruisci(id) {
  if (P.divieto(p, id)) return false
  const i = posto(id)
  if (i < 0) return terreno()
  gesto(5)
  return P.costruisci(p, id, i)
}
const terreno = () => {
  if (!P.ha(p, 'terreni') || p.lotti.length >= valle.lotti.length || p.monete < P.prezzoLotto(p)) return false
  const l = valle.lotti.filter((x) => !p.lotti.includes(x.id) && P.confina(p, x)).sort((a, b) => b.da[1] - a.da[1])[0]
  gesto(4)
  return P.compraLotto(p, l.id)
}
const bestia = (s) => {
  if (!P.ha(p, s)) return false
  if (A.casaPer(p, s) < 0) {
    const case_ = s === 'gallina' ? ['pollaio', 'nido'] : ['stalla', 'pascolo']
    const id = case_.find((x) => P.ha(p, x))
    return id ? costruisci(id) : false
  }
  if (M.nonSiCompra(p, s)) return false
  gesto(3)
  return M.compraBestia(p, s)
}
const persona = (mestiere) => {
  if (!P.ha(p, 'persone') || p.monete < G.prezzo(p)) return false
  gesto(3)
  return G.assumi(p, mestiere)
}
// Spende: prima quello che chiede il traguardo, poi quello che rende di piu'.
function spendi() {
  const m = M.missioneDi(p)
  const [q] = Object.keys(m.vuole || { x: 1 })
  const [tipo, che] = q.split(':')
  // le provviste
  const semi = colture().sort((a, b) => rende(b) - rende(a))
  const campi = P.quantiEdifici(p, 'campo')
  const coltivo = scelte()
  if (campi) for (const s of new Set(coltivo)) if (conto('s_' + s) < 6 && p.monete >= bottega['s_' + s].prezzo) {
    gesto(1.5)
    M.compra(p, 's_' + s)
  }
  const galline = A.quante(p, 'gallina')
  if (P.ha(p, 'becchime') && conto('becchime') < galline * 1.5 + 2 && p.monete >= bottega.becchime.prezzo && !P.quantiEdifici(p, 'tramoggia')) {
    gesto(1.5)
    M.compra(p, 'becchime')
  }
  if (tipo === 'comprato') return M.compra(p, che)
  if (tipo === 'animali') return bestia(che)
  if (tipo === 'ha') return costruisci(che) || assi(che)
  if (tipo === 'terreni') return terreno()
  if (tipo === 'mezzo') return M.compraMezzo(p)
  if (tipo === 'persone') return persona(p.persone.some((w) => w.mestiere === 'campi') ? (p.persone.some((w) => w.mestiere === 'animali') ? 'trasporti' : 'animali') : 'campi')
  const serve = { 'raccolto:rapa': 'campo', 'raccolto:becchime': 'tramoggia', 'venduto:farina': 'mulino', semi: 'setaccio' }[q]
  if (serve && !P.quantiEdifici(p, serve)) return costruisci(serve) || assi(serve)
  if (q === 'raccolto:lana' && !A.quante(p, 'pecora')) return bestia('pecora')
  if (q === 'raccolto:latte' && !A.quante(p, 'mucca')) return bestia('mucca')
  // si investe tenendo da parte qualcosa
  const cassa = p.monete
  if (P.ha(p, 'mezzi') && mezzi[p.mezzo.liv + 1] && cassa > mezzi[p.mezzo.liv + 1].prezzo * 1.1 && M.posto(p) < 6) return M.compraMezzo(p)
  if (P.ha(p, 'tramoggia') && !P.quantiEdifici(p, 'tramoggia') && !P.divieto(p, 'tramoggia')) return costruisci('tramoggia')
  if (P.ha(p, 'persone') && cassa > G.prezzo(p) * 1.4 && p.persone.length < Math.min(8, Math.ceil(campi / 4 + p.bestie.length / 12))) return persona(['campi', 'animali', 'trasporti', 'campi', 'animali', 'campi', 'trasporti', 'campi'][p.persone.length])
  if (galline < 8 + p.paese && cassa > M.prezzoBestia(p, 'gallina') * 1.3 && bestia('gallina')) return true
  if (campi < 5 + p.persone.filter((w) => w.mestiere === 'campi').length * 4 && P.ha(p, 'campo') && cassa > P.prezzoDi(p, 'campo') * 1.5 + 15 && costruisci('campo')) return true
  for (const s of ['mucca', 'pecora']) if (P.ha(p, s) && A.quante(p, s) < 4 + p.paese * 0.8 && cassa > M.prezzoBestia(p, s) * 1.3 && bestia(s)) return true
  if (P.ha(p, 'persone')) for (const w of p.persone) if (G.prezzoAttrezzi(w) && cassa > G.prezzoAttrezzi(w) * 3) return G.attrezza(p, w.id)
  if (P.ha(p, 'livelli')) for (const i of p.case) {
    const n = P.prezzoLivello(p.celle[i])
    if (n && cassa > n * 2.5) return P.migliora(p, i)
  }
  if (cassa > P.prezzoLotto(p) * 2.5 && p.lotti.length < 9 && terreno()) return true
  return p.missione > 20 && cassa > M.prezzoOpera(p) * 4 && M.opera(p)
}
const assi = (id) => {
  const n = edifici[id].assi || 0
  if (n > conto('assi') && p.monete >= bottega.assi.prezzo && P.ha(p, 'assi')) return M.compra(p, 'assi')
  return false
}
// Che cosa seminare: quello che chiede il traguardo, poi gli ordini, poi quello che rende.
function scelte() {
  const m = M.missioneDi(p)
  const che = Object.keys(m.vuole || {})[0]?.split(':')[1]
  const v = []
  const mie = colture()
  if (mie.includes(che)) v.push(che)
  if ((che === 'farina' || che === 'becchime' || P.quantiEdifici(p, 'mulino') + P.quantiEdifici(p, 'tramoggia') > 0) && P.quanti(p, 'grano') < 24) v.push('grano')
  if (P.quantiEdifici(p, 'stalla') && P.quanti(p, 'fieno') < 40) v.push('fieno')
  for (const s of mie) if (M.mancaOrdini(p, s) > P.quanti(p, s)) v.push(s)
  v.push(mie.filter((s) => s !== 'fieno').sort((a, b) => rende(b) - rende(a))[0])
  return v.filter(Boolean)
}
function mani() {
  if (P.ha(p, 'pollaio') && P.quanti(p, 'legna') < 18 && legna(18)) return true
  const alberi = p.celle.filter((o, i) => o?.t === 'albero' && !natura.frutti[o.specie] && P.aperta(p, i)).length
  if (alberi < 10 && pianta()) return true
  const aiuta = (m) => p.persone.filter((w) => w.mestiere === m).length
  // bestie
  for (const b of p.bestie) if (b.pronto && (!aiuta('animali') || Math.random() < 0.3)) {
    gesto(0.5)
    while (b.pronto && P.spazio(p, animali[b.s].da) >= animali[b.s].quanti) {
      A.raccogli(p, b)
      aspetta(natura.mani.colpo_ogni_s)
    }
    return true
  }
  const affamate = p.bestie.filter((b) => b.s === 'gallina' && b.sazio <= 0 && !(p.celle[b.casa]?.dentro.becchime > 0))
  if (affamate.length > p.grani.length && P.quanti(p, 'becchime') > 0 && !edifici[p.celle[affamate[0].casa]?.id]?.mangiatoia) {
    A.spargi(p, affamate[0].x + 0.4, affamate[0].y) || A.spargi(p, affamate[0].tx, affamate[0].ty)
    gesto(0.6)
    return true
  }
  for (const b of p.bestie) if (b.sazio <= 0 && p.celle[b.casa]?.erba && !b.pronto && b.ferma && !b.morde && !aiuta('animali')) {
    A.guida(p, b, ...A.erbaAlta(p, b))
    gesto(1.5)
    return true
  }
  // la cassetta
  if (M.posto(p) > 0 && M.pronti(p) >= Math.min(p.missione < 5 ? 3 : 5, M.posto(p))) {
    P.servi(p, P.trova(p, 'cassetta'))
    gesto()
    return true
  }
  // edifici: svuota e riempi
  for (const i of p.case) {
    const o = p.celle[i]
    if (o.id === 'cassetta' || o.id === 'campo') continue
    const n = Object.values(o.fuori).reduce((a, b) => a + b, 0)
    const manca = P.siMangia(o).some((id) => P.quanti(p, id) > 3 && P.entra(o, id) >= 4)
    if (Object.keys(o.fuori).some((id) => o.fuori[id] && P.spazio(p, id) > 0) && n >= (o.id === 'nido' ? 1 : 5) || manca) {
      P.servi(p, i)
      gesto()
      return true
    }
    if (o.id === 'setaccio') o.scelta = scelte()[0]
  }
  const frutto = p.celle.findIndex((o, k) => P.carico(o) && P.aperta(p, k) && P.spazio(p, natura.frutti[o.specie].da) > 0)
  if (frutto >= 0) {
    P.cogli(p, frutto)
    gesto(1.2)
    return true
  }
  // i campi: una passata tocca quattro zolle
  const semi = scelte()
  let toccate = 0
  for (const i of p.case) if (p.celle[i].id === 'campo') p.celle[i].zolle.forEach((z, k) => {
    if (toccate >= 6) return
    const j = i + (k % 2) + Math.floor(k / 2) * LARGA
    const s = semi[Math.floor((i % 7) + k / 4) % semi.length] || semi[0]
    const id = !z.zappata || z.seme ? (z.seme && !z.conc && P.quanti(p, 'concime') ? 'concime' : null) : P.quanti(p, 's_' + s) ? 's_' + s : semi.map((x) => 's_' + x).find((x) => P.quanti(p, x) > 0)
    if (P.maturo(z) && P.spazio(p, z.seme) <= 0) return
    if (P.lavoraZolla(p, j, { id })) toccate++
  })
  if (toccate) {
    gesto(0.4 + toccate * 0.3)
    return true
  }
  return legna(P.ha(p, 'pascolo') ? 40 : 30)
}
// La legna: serve per costruire, e quello che avanza si vende.
function legna(basta) {
  if (P.ha(p, 'legna') && P.quanti(p, 'legna') < basta) {
    const i = p.celle.findIndex((o, k) => o?.t === 'albero' && !natura.frutti[o.specie] && o.cresce >= 1 && P.aperta(p, k))
    if (i >= 0) {
      for (let k = 0; k < natura.albero.colpi && p.celle[i]; k++) {
        P.colpisci(p, i)
        aspetta(natura.mani.colpo_ogni_s)
      }
      return true
    }
  }
  return pianta()
}
function pianta() {
  if (P.quanti(p, 'alberello') > 0) {
    const i = p.celle.findIndex((o, k) => P.libera(p, k) && riga(k) % 3 === 0 && colonna(k) % 2 === 0 && (colonna(k) < 8 || colonna(k) > 15 || riga(k) < 27))
    if (i >= 0) {
      P.pianta(p, i, 'alberello')
      gesto()
      return true
    }
  }
  return false
}

let guarda = 0
while (!fine && p.tempo < MAX && Date.now() < SCADE) {
  if (p.missione === 0) {
    const b = p.bestie[0]
    A.spargi(p, Math.min(15.4, b.x - 0.3), b.y)
    aspetta(1 + g * 2)
    continue
  }
  if (p.tempo > guarda) {
    guarda = p.tempo + 2.5 + g * 3
    if (spendi()) {
      aspetta(0.05)
      continue
    }
  }
  if (!mani()) aspetta(0.4, true)
}
const u = incassi.filter(([t]) => t > p.tempo - 600).reduce((a, [, n]) => a + n, 0)
console.log(JSON.stringify({ quando, foto, pause: pause.map(([a, b]) => (b ? Math.round((100 * a) / b) : 0)), rende: Math.round(u / 10), bloccato: fine ? null : M.missioneDi(p).nome + ' ' + M.obiettivo(p).join('/') + ' monete ' + Math.round(p.monete) + ' ' + JSON.stringify(p.roba) + JSON.stringify(p.cassetta) }))
