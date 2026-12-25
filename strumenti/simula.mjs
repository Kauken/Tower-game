// Fa giocare al computer la valle dall'inizio all'ultima missione e dice dopo
// quanti minuti arriva ognuna.
//
//   npm run simula                       tre ritmi: svelto, normale, tranquillo
//   npm run simula -- --salva CARTELLA   lascia li' una valle salvata dopo ogni missione
//
// Usa le regole vere del gioco. Un ritmo e' quanti secondi costa un gesto.

import { writeFileSync } from 'node:fs'
import { spawn } from 'node:child_process'
import { valle, natura, edifici, mezzi, missioni, LARGA, indice, colonna, riga, trovaErrori } from '../src/game/config.js'
import * as P from '../src/game/partita.js'
import * as N from '../src/game/trasporti.js'
import * as M from '../src/game/mercato.js'

const errori = trovaErrori()
if (errori.length) {
  console.log(errori.join('\n'))
  process.exit(1)
}
const RITMI = { svelto: 0.14, normale: 0.26, tranquillo: 0.45 }
const dopo = (che) => process.argv.includes(che) && process.argv[process.argv.indexOf(che) + 1]
const MAX = 60 * 60 * 8
const min = (s) => (s / 60).toFixed(1).padStart(6)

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
  console.log('minuti'.padEnd(28) + Object.keys(r).map((n) => n.padStart(11)).join(''))
  missioni.elenco.forEach((m, k) => {
    if (!k || missioni.elenco[k - 1].fase !== m.fase) console.log('-- ' + missioni.fasi[m.fase - 1].nome)
    console.log(('   ' + m.nome).padEnd(28) + Object.values(r).map((x) => (x.quando[k] ? min(x.quando[k]) : 'mai').padStart(11)).join('') + (process.argv.includes('--soldi') ? String(r.normale.soldi[k]).padStart(10) + ' monete' : ''))
  })
  for (const [nome, k] of [['pause (mani ferme) %', 'pause'], ['macchine alla fine', 'case'], ['nastri alla fine', 'nastri']]) console.log(nome.padEnd(28) + Object.values(r).map((x) => String(x[k]).padStart(11)).join(''))
  for (const [n, x] of Object.entries(r)) if (x.bloccato) console.log(n + ' si e\' bloccato: ' + x.bloccato)
  process.exit(0)
}

// ------------------------------------------------------------- un giocatore
const g = RITMI[dopo('--ritmo')]
const cartella = dopo('--salva')
const p = P.creaPartita()
const quando = []
const soldi = []
const pause = missioni.fasi.map(() => [0, 0])
let ultima = 0
const aspetta = (s, vuoto) => {
  const f = p.fase - 1
  const n = Math.max(1, Math.round(s / 0.2))
  for (let t = 0; t < n; t++) P.passo(p, s / n)
  pause[f][vuoto ? 0 : 1] += s
  for (const e of p.eventi) if (e.tipo === 'missione' && !e.missione.ordine) {
    quando.push(p.tempo)
    soldi.push(Math.round(p.monete))
    ultima = p.tempo
    if (cartella) writeFileSync(cartella + '/' + String(quando.length).padStart(2, '0') + '_' + e.missione.id + '.json', P.impacchetta(p))
  }
  p.eventi.length = 0
}
const casa = p.case[0]
const mezzo = [colonna(casa) + 1.5, riga(casa) + 1.5]
const fa = (gesto, i, mano, costo = 1) => P.applica(p, gesto, i, mano) && (aspetta(g * costo), true)
const tipo = (id) => p.case.filter((i) => p.celle[i].id === id && !p.celle[i].fisso)
const chiFa = (id) => (natura.semi[id] ? 'trattore' : id === 'legno' ? 'taglialegna' : Object.keys(edifici).find((k) => edifici[k].fuori?.[id]))

function costruisci(id, vicino) {
  if (P.divieto(p, id)) return -1
  let posto = -1
  if (edifici[id].vena) {
    let d0 = 1e9
    for (let i = 0; i < p.celle.length; i++) if (!P.nonCiSta(p, id, colonna(i), riga(i))) {
      const d = Math.hypot(colonna(i) - vicino[0], riga(i) - vicino[1])
      if (d < d0) [d0, posto] = [d, i]
    }
  } else posto = P.postoVicino(p, id, vicino[0], vicino[1], -1, 16)
  if (posto < 0 || !P.costruisci(p, id, posto)) return -1
  if (edifici[id].semi) p.celle[posto].seme = 'grano'
  aspetta(g * 16)
  return posto
}
const centroDi = (i) => [colonna(i) + 1.5, riga(i) + 1.5]
const chiuse = {}
const collega = (da, a) => {
  if (p.nastri.some((n) => n.da === da && n.a === a)) return true
  // una strada che non c'era non si ricerca finche' la mappa non cambia
  const chiave = da + '-' + a
  if (chiuse[chiave] === p.disegno) return false
  const no = N.posaNastro(p, da, a)
  if (no) chiuse[chiave] = p.disegno
  aspetta(g * 8)
  return !no
}
const versoScorte = (i) => {
  const c = centroDi(i)
  const v = p.case.filter((x) => p.celle[x].id === 'magazzino').sort((a, b) => Math.hypot(centroDi(a)[0] - c[0], centroDi(a)[1] - c[1]) - Math.hypot(centroDi(b)[0] - c[0], centroDi(b)[1] - c[1]))
  return v.some((x) => collega(i, x))
}

const dalleScorte = (i) => {
  const c = centroDi(i)
  const v = p.case.filter((x) => p.celle[x].id === 'magazzino').sort((a, b) => Math.hypot(centroDi(a)[0] - c[0], centroDi(a)[1] - c[1]) - Math.hypot(centroDi(b)[0] - c[0], centroDi(b)[1] - c[1]))
  return v.some((x) => collega(x, i))
}

// --- le mani: raccogli, semina, taglia, servi le macchine
const RIGHE = [17, 18, 19, 20, 21]
const orto = (n) => {
  const v = []
  for (const r of RIGHE) for (let c = 7; c < 17; c++) if (v.length < n && ['campo', undefined].includes(P.cosaIn(p, indice(c, r))?.t) && (p.celle[indice(c, r)] || P.libera(p, indice(c, r)))) v.push(indice(c, r))
  return v
}
function coltiva(id, n) {
  let fatto = false
  for (const i of orto(n)) {
    const o = p.celle[i]
    if (P.maturo(o) || P.assetato(o)) fatto = fa('cura', i, {}) || fatto
    if (!p.celle[i] && !P.ha(p, 'seminatrice')) fatto = fa('zappa', i, {}) || fatto
    if (!p.celle[i]?.seme) fatto = fa('semina', i, { tipo: 'seme', id }) || fatto
    if (P.assetato(p.celle[i])) fa('cura', i, {})
  }
  return fatto
}
function taglia() {
  const i = p.celle.findIndex((o, i) => o?.t === 'albero' && o.cresce >= 1 && P.aperta(p, i))
  if (i < 0) return false
  while (P.applica(p, 'colpisci', i, {}) && p.celle[i]) aspetta(natura.mani.colpo_ogni_s)
  if (P.ha(p, 'alberello')) fa('semina', i, { tipo: 'seme', id: 'alberello' }, 2)
  aspetta(g * 2)
  return true
}
const aMano = (id) => {
  if (P.quanti(p, id) >= Math.min(P.tetto(p) * 0.8, 60)) return false
  return natura.semi[id] ? coltiva(id, p.fase === 1 ? 20 : 30) : id === 'legno' ? taglia() : false
}
function servi() {
  let fatto = false
  for (const i of p.case) {
    const o = p.celle[i]
    const d = edifici[o.id]
    if (!d.fuori && !d.passo_s) continue
    const pieno = Object.values(o.fuori).some((n) => n >= P.forza(o)) && !p.nastri.some((n) => n.da === i)
    const vuoto = Object.keys(d.dentro || {}).some((x) => P.entra(p, i, x) >= 2 * d.dentro[x] && P.quanti(p, x) >= d.dentro[x])
    if (pieno || vuoto) fatto = fa('servi', i, {}, 2) || fatto
  }
  return fatto
}
const spingi = () => {
  const v = p.case.filter((i) => (p.celle[i].gira > 0 || edifici[p.celle[i].id].passo_s) && !(p.celle[i].spinta > 1))
  return v.slice(0, 4).filter((i) => fa('servi', i, {}, 1.5)).length > 0
}

// --- la fabbrica: una linea per ogni cosa, coi nastri
const linee = {}
let doppie = 0
function linea(id, verso) {
  const k = chiFa(id)
  if (!k || !P.ha(p, k)) return false
  const chiave = id + (verso ?? '#' + doppie)
  let v = linee[chiave]
  if (!v || !p.celle[v]) {
    const giusto = (i) => (k !== 'trattore' || p.celle[i].seme === id)
    // una macchina gia' fatta e ancora senza nastro in uscita va bene
    v = tipo(k).find((i) => giusto(i) && !p.nastri.some((n) => n.da === i) && !Object.values(linee).includes(i))
    if (v === undefined) {
      v = costruisci(k, verso === undefined ? mezzo : centroDi(verso))
      if (v < 0) return false
      if (k === 'trattore') p.celle[v].seme = id
    }
    linee[chiave] = v
  }
  const fuori = verso === undefined ? versoScorte(v) : collega(v, verso)
  if (!fuori) return false
  // se una linea diretta non passa, si prende dalle scorte del magazzino piu' vicino
  return Object.keys(edifici[k].dentro || {}).every((x) => linea(x, v) || (dalleScorte(v) && linea(x)))
}
let raddoppio = 0
function investi() {
  const m = M.missioneDi(p)
  const chiesti = Object.keys(m.vuole || {}).filter((id) => M.manca(p, id))
  // dove portano le linee che non ci stanno piu'
  if (P.ha(p, 'magazzino')) for (const l of valle.lotti) if (l.prezzo && l.fase <= p.fase && !p.lotti.includes(l.id) && (m.lotto === l.id || p.monete > l.prezzo * 1.5)) {
    P.compraLotto(p, l.id)
    aspetta(g * 10)
    costruisci('magazzino', [(l.da[0] + l.a[0]) / 2 + 0.5, (l.da[1] + l.a[1]) / 2 + 0.5])
    return true
  }
  if (m.compra && !M.nonSiCompra(p, m.compra)) return M.compraMezzo(p, m.compra), aspetta(g * 10), true
  if (p.fase < 3) {
    for (const id of ['segheria', 'mulino', 'forno']) if (P.ha(p, id) && !tipo(id).length && !P.divieto(p, id)) return costruisci(id, [15.5, 24]) >= 0
    if (P.ha(p, 'irrigatore') && tipo('irrigatore').length < 1 && !P.divieto(p, 'irrigatore') && p.monete > 100) return costruisci('irrigatore', [10.5, 19.5]) >= 0
    return false
  }
  const n0 = p.case.length + p.nastri.length
  for (const id of chiesti.length ? chiesti : ['mobile', 'torta', 'ingranaggio', 'lingotto', 'pane', 'asse']) if (!linea(id) && chiesti.length) break
  if (p.case.length + p.nastri.length !== n0) return true
  // una missione che non finisce mai vuole una linea in piu'
  if (p.tempo - Math.max(ultima, raddoppio) > 420 && p.monete > 3e5) {
    raddoppio = p.tempo
    doppie++
  }
  // poi si migliora quello che c'e', partendo dal meno caro
  if (P.ha(p, 'livelli')) {
    const v = p.case.filter((i) => P.siMigliora(p.celle[i]) && p.celle[i].liv < P.livelloMassimo(p)).sort((a, b) => P.prezzoLivello(p, a) - P.prezzoLivello(p, b))[0]
    const soglia = m.compra ? 0.35 : 0.9
    if (v !== undefined && P.prezzoLivello(p, v) < p.monete * soglia) return P.migliora(p, v), aspetta(g * 6), true
  }
  const auto = p.mezzi.at(-1).id
  if (!M.nonSiCompra(p, auto) && M.prezzoMezzo(p, auto) < p.monete * 0.4) return M.compraMezzo(p, auto), aspetta(g * 6), true
  return false
}

while (quando.length < missioni.elenco.length && p.tempo < MAX && p.tempo - ultima < 2400) {
  const m = M.missioneDi(p)
  let fatto = investi()
  const mio = p.mezzi.find((x) => !mezzi[x.id].da_solo)
  if (mio?.stato === 'fermo') {
    const { n, finisce } = M.caricoPronto(p, mio)
    if (n >= mezzi[mio.id].porta || finisce) fatto = M.manda(p) && (aspetta(g * 4), true)
  }
  fatto = servi() || fatto
  if (p.fase < 3 || !p.nastri.length) {
    const serve = new Set()
    const base = (id) => (natura.semi[id] || id === 'legno' ? serve.add(id) : Object.keys(edifici[chiFa(id)].dentro).forEach(base))
    for (const id of Object.keys(m.vuole || { [p.fase === 1 ? 'grano' : 'pane']: 1, asse: 1 })) if (natura.semi[id] || id === 'legno' || P.ha(p, chiFa(id))) base(id)
    for (const id of serve) fatto = aMano(id) || fatto
    // finito il necessario non si sta fermi: si fa altro da vendere
    if (!fatto) fatto = aMano('grano') || aMano('legno') || spingi()
  } else fatto = spingi() || fatto
  if (!fatto) aspetta(0.5, true)
}
const tot = (k) => pause.reduce((a, x) => a + x[k], 0)
console.log(JSON.stringify({
  quando, soldi, pause: pause.map(([v, l]) => (v + l ? Math.round((100 * v) / (v + l)) : '-')).join('/'), case: p.case.length, nastri: p.nastri.length,
  bloccato: quando.length < missioni.elenco.length && (M.missioneDi(p).id + ' ' + JSON.stringify(p.fatto) + ' monete ' + Math.round(p.monete) + ' roba ' + JSON.stringify(p.roba) + ' ' + p.case.map((i) => p.celle[i].id + p.celle[i].liv + ':' + (P.fermo(p, i)?.testo || 'ok')).join(', '))
}))
