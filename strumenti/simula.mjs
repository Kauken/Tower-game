// Fa giocare al computer la valle dall'inizio all'ultimo risveglio e
// dice dopo quanti minuti arriva ogni traguardo.
//
//   npm run simula              tre ritmi: svelto, normale, tranquillo
//   npm run simula -- --salva CARTELLA   lascia li' una valle salvata dopo ogni traguardo
//
// Usa le regole vere del gioco. Un ritmo e' quanti secondi costa un gesto.

import { writeFileSync } from 'node:fs'
import { spawn } from 'node:child_process'
import { createServer } from 'vite'

const RITMI = { svelto: 0.16, normale: 0.3, tranquillo: 0.5 }
const dopo = (che) => process.argv.includes(che) && process.argv[process.argv.indexOf(che) + 1]
// Tre giocatori, tre processi insieme: ci si mette il tempo di uno.
if (!dopo('--ritmo') && !dopo('--salva')) {
  const testi = await Promise.all(Object.keys(RITMI).map((n) => new Promise((ok) => {
    let testo = ''
    const f = spawn(process.execPath, [process.argv[1], '--ritmo', n])
    f.stdout.on('data', (d) => (testo += d))
    f.stderr.on('data', (d) => (testo += d))
    f.on('close', () => ok(testo))
  })))
  console.log([...new Set(testi)].join(''))
  process.exit(0)
}

const vite = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error' })
const K = await vite.ssrLoadModule('/src/game/config.js')
const P = await vite.ssrLoadModule('/src/game/partita.js')
const M = await vite.ssrLoadModule('/src/game/trasporti.js')
const errori = K.trovaErrori()
if (errori.length) {
  console.log('CONFIGURAZIONE INCOERENTE\n- ' + errori.join('\n- '))
  process.exit(1)
}
const salva = dopo('--salva')
const { natura, edifici, ricette, roba } = K

const VICINI = [1, -1, K.LARGA, -K.LARGA]
function gioca(ritmo) {
  const p = P.creaPartita()
  const arrivi = []
  const gesti = {}
  let ultimoGiro = 0
  const passa = (s, che) => {
    gesti[che] = (gesti[che] || 0) + s
    for (let t = 0; t < s; t += 0.1) P.passo(p, 0.1)
    for (const e of p.eventi) if (e.traguardo) {
      arrivi.push([e.traguardo, p.tempo])
      if (salva) writeFileSync(salva + '/' + String(arrivi.length).padStart(2, '0') + '-' + e.traguardo.id + '.json', P.impacchetta(p))
    }
    p.eventi.length = 0
  }
  const celle = (f) => p.celle.map((o, i) => [o, i]).filter(([o, i]) => o && P.aperta(p, i) && f(o, i)).map(([, i]) => i)
  const conta = (id) => celle((o) => o.t === 'edificio' && o.id === id).length
  // Quanto serve ancora, contando gli ingredienti a cascata.
  const serve = () => {
    const s = {}
    const chiedi = (id, n) => {
      const manca = n - Math.max(0, P.quanti(p, id) - (s[id] || 0))
      s[id] = (s[id] || 0) + n
      if (manca <= 0) return
      const r = P.ha(p, id) && ricette[id] ? ricette[id] : Object.entries(edifici).find(([k, e]) => (conta(k) || P.ha(p, k)) && e.ricetta?.fuori[id])?.[1].ricetta
      if (r) for (const [k, q] of Object.entries(r.dentro)) chiedi(k, Math.ceil(manca / r.fuori[id]) * q)
    }
    for (const t of P.attivi(p)) for (const [id, n] of Object.entries(t.vuole)) chiedi(id, n - P.consegnato(p, t, id))
    const vuoi = daCostruire()
    if (p.era > 2) chiedi('legno', 24)
    if (vuoi) for (const [id, n] of Object.entries(edifici[vuoi].costo)) chiedi(id, n)
    return s
  }
  const campoAccanto = (k) => VICINI.some((d) => p.celle[k + d]?.t === 'campo' && Math.abs(P.colonna(k + d) - P.colonna(k)) <= 2)
  const daCostruire = () => {
    const f = P.forza(p)
    const poca = f.data - f.usata < 2
    const tanti = {
      banco: 1, pollaio: p.era > 2 ? 2 : 1, dispensa: p.era > 2 ? 4 : 2, ruota: poca && !(P.ha(p, 'caldaia')) ? 9 : 1, caldaia: poca ? 9 : 0, segheria: 1, macina: 1, forno: 1, irrigatore: p.era > 2 ? 5 : 3, alveare: p.era > 2 ? 2 : 1,
      trivella: P.ha(p, 'nastro') ? 3 : 2, fonderia: P.ha(p, 'cucina') ? 2 : 1, officina: 1, telaio: 1, cucina: 1, rimessa: 1, cristalleria: 1, distilleria: 1, custode: 2, attracco: 1
    }
    return Object.keys(tanti).find((id) => P.ha(p, id) && conta(id) < tanti[id])
  }
  const raccogli = (quali) => {
    const i = celle(quali)[0]
    if (i === undefined) return false
    let k = 0
    do {
      P.applica(p, 'colpisci', i, {})
      passa(natura.colpo_ogni_s, 'colpire')
    } while (p.celle[i] && k++ < 8 && p.celle[i].vita !== (natura.vene[p.celle[i].id]?.colpi))
    passa(ritmo, 'spostarsi')
    return true
  }
  let fermo = 0
  // I nastri: ogni macchina con la dispensa piu' vicina, andata e ritorno.
  const collega = () => {
    const disp = celle((o) => edifici[o.id]?.posti)
    for (const i of celle((o) => o.t === 'edificio' && P.ricettaDi(o) && !edifici[o.id].posti)) for (const verso of [0, 1]) {
      const v = disp.map((d) => (verso ? [i, d] : [d, i])).filter(([a, b]) => !M.nonSiCollega(p, a, b))
      if (!v.length || p.nastri.some((n) => (verso ? n.da === i : n.a === i))) continue
      const strade = v.map(([a, b]) => [a, b, M.percorso(p, a, b)]).filter((x) => x[2] && x[2].length <= natura.nastro.lungo_massimo).sort((a, b) => a[2].length - b[2].length)
      if (strade[0] && P.quanti(p, 'nastro') >= M.costoNastro(strade[0][2])) {
        M.posaNastro(p, strade[0][0], strade[0][1])
        passa(ritmo * 6, 'nastri')
        return
      }
    }
  }
  const mezzi = () => {
    for (const i of celle((o) => o.id === 'rimessa' && !o.giro)) {
      // Il giro: a serpente sui campi piu' fitti, una riga ogni tre.
      const righe = []
      for (let r = 0; r < K.ALTA; r++) for (let c = 0; c < K.LARGA - 6; c++) {
        const giro = []
        for (let k = 0; k < 12; k++) {
          const j = P.indice(c + (k < 6 ? k : 11 - k), r + (k < 6 ? 0 : 1))
          if (c + 5 < K.LARGA && r + 1 < K.ALTA && M.percorribile(p, j)) giro.push(j)
        }
        if (giro.length === 12) righe.push([giro.filter((j) => p.celle[j]?.t === 'campo').length, giro])
      }
      righe.sort((a, b) => b[0] - a[0])
      if (righe[0]) {
        M.daiGiro(p, i, righe[0][1])
        passa(4, 'mezzi')
      }
    }
    for (const i of celle((o) => o.id === 'attracco')) for (const j of celle((o) => M.tappabile(o) && P.ricettaDi(o))) {
      if ((p.celle[i].tappe || []).length >= natura.dirigibile.tappe_massime || (p.celle[i].tappe || []).includes(j) || p.nastri.some((n) => n.a === j)) continue
      M.cambiaTappa(p, i, j)
      passa(ritmo * 3, 'mezzi')
    }
  }
  while (p.fatti.length < K.traguardi.elenco.length && p.tempo < 21600) {
    const prima = p.tempo
    for (const t of P.attivi(p)) if (Object.entries(t.vuole).some(([id, n]) => P.consegnato(p, t, id) < n && P.quanti(p, id) >= Math.min(n - P.consegnato(p, t, id), 8))) {
      P.consegna(p, t.id)
      passa(ritmo * 4, 'consegnare')
    }
    const b = daCostruire()
    if (b && !P.divieto(p, b)) {
      const i = p.celle.findIndex((_, k) => P.siMette(p, b, k) && (!edifici[b].vicino || campoAccanto(k)) && (!edifici[b].annaffia || campoAccanto(k)))
      if (i >= 0 && P.costruisci(p, b, i)) passa(ritmo * 6, 'costruire')
    }
    const s = serve()
    // C'e' da tagliare o da scavare? Allora i campi che non servono aspettano.
    const lavoro = () => ['legno', 'pietra', 'argilla'].some(manca)
    const manca = (id) => (s[id] || 0) > P.quanti(p, id) && P.spazio(p, id) > 0
    for (const i of celle((o) => o.t === 'campo' && o.seme && (o.cresce >= 1 || P.assetato(o)) && (!lavoro() || manca(o.seme) || o.seme === 'lavanda')).slice(0, 24)) if (P.applica(p, 'cura', i, {})) passa(ritmo / (P.ha(p, 'cesto2') ? 2 : 1), 'campi')
    if (P.ha(p, 'zappa')) {
      const campi = celle((o) => o.t === 'campo')
      if (campi.length < 12 + Math.min(4, p.era) * 5) {
        const i = p.celle.findIndex((o, k) => P.gestoPer(p, k, { tipo: 'zappa' }) === 'zappa' && P.colonna(k) > 3 && P.riga(k) > 20 && P.riga(k) < 32)
        if (i >= 0) {
          P.applica(p, 'zappa', i, {})
          passa(ritmo, 'campi')
        }
      }
      const semi = Object.keys(natura.semi).filter((x) => P.ha(p, x))
      const voluti = semi.filter(manca)
      const vuoti = campi.filter((i) => !p.celle[i].seme)
      vuoti.forEach((i, k) => {
        // Accanto all'alveare sempre il fiore che gli serve, come farebbe chiunque.
        const casa = celle((o) => edifici[o.id]?.vicino).find((j) => Math.hypot(P.colonna(j) - P.colonna(i), P.riga(j) - P.riga(i)) <= edifici[p.celle[j].id].vicino.raggio)
        const id = casa !== undefined ? edifici[p.celle[casa].id].vicino.seme : (voluti.length ? voluti : semi)[k % (voluti.length || semi.length)]
        P.applica(p, 'semina', i, { id })
        passa(ritmo, 'campi')
      })
      // Con la sacca i campi non restano mai vuoti: si cambia pianta passandoci sopra col seme nuovo.
      if (P.ha(p, 'sacca') && voluti.length) campi.filter((i) => p.celle[i].seme && !voluti.includes(p.celle[i].seme) && p.celle[i].seme !== 'lavanda').slice(0, 3).forEach((i, k) => {
        P.applica(p, 'spiana', i, {})
        P.applica(p, 'zappa', i, {})
        P.applica(p, 'semina', i, { id: voluti[k % voluti.length] })
        passa(ritmo * 3, 'campi')
      })
    }
    if (p.tempo - ultimoGiro > 12) {
      ultimoGiro = p.tempo
      for (const i of celle((o) => o.id === 'officina')) {
        const v = Object.keys(ricette).filter((id) => P.ha(p, id) && manca(id)).sort((a, b) => ricette[b].s - ricette[a].s)
        if (v[0] || !p.celle[i].fa) P.scegliLavoro(p, i, v[0] || 'ingranaggio')
      }
      const servite = new Set(celle((o) => o.id === 'attracco').flatMap((i) => p.celle[i].tappe || []))
      for (const i of celle((o) => o.t === 'edificio' && P.ricettaDi(o))) {
        const o = p.celle[i]
        const esce = Object.keys(P.ricettaDi(o).fuori)[0]
        o.ferma = P.quanti(p, esce) > 40 && !manca(esce)
        if (o.ferma) continue
        if (o.stato !== 'vuota') if (servite.has(i) || (p.nastri.some((n) => n.da === i) && (p.nastri.some((n) => n.a === i) || !Object.keys(P.ricettaDi(p.celle[i]).dentro).length))) continue
        if (P.applica(p, 'servi', i, {})) passa(ritmo * 2.5, 'macchine')
      }
      if (P.quanti(p, 'nastro')) collega()
      mezzi()
    }
    if (conta('banco')) if (P.ha(p, 'nastro') && P.quanti(p, 'nastro') < 12 && P.bastano(p, ricette.nastro.dentro)) {
      P.fabbrica(p, 'nastro')
      passa(ricette.nastro.s, 'banco')
    }
    if (conta('banco')) for (const id of ['corda', 'asse', 'ingranaggio', 'pistone']) for (let k = 0; k < 6 && P.ha(p, id) && manca(id) && P.bastano(p, ricette[id].dentro); k++) {
      P.fabbrica(p, id)
      passa(ricette[id].s, 'banco')
    }
    if (manca('fibra')) for (const i of celle((o) => o.t === 'erba' && o.alta).slice(0, 8)) {
      P.applica(p, 'falcia', i, {})
      passa(ritmo / (P.ha(p, 'falce2') ? 2 : 1), 'falciare')
    }
    for (let k = 0; k < 3 && manca('legno'); k++) raccogli((o) => o.t === 'albero' && o.cresce >= 1)
    for (let k = 0; k < 3 && manca('pietra'); k++) raccogli((o) => o.t === 'masso') || raccogli((o) => o.t === 'vena' && o.id === 'vena_pietra')
    for (let k = 0; k < 4 && manca('argilla'); k++) raccogli((o) => o.t === 'vena' && o.id === 'vena_argilla')
    if (p.era > 3 && manca('cristallo')) for (const i of celle((o) => o.t === 'cristallo' && o.carica >= 1)) {
      P.applica(p, 'cogli', i, {})
      passa(ritmo * 1.5, 'cristalli')
    }
    if (P.quanti(p, 'ghianda')) {
      const i = p.celle.findIndex((o, k) => P.gestoPer(p, k, { tipo: 'ghianda' }) === 'pianta' && P.riga(k) > 20 && (P.colonna(k) < 4 || P.riga(k) > 34 || P.colonna(k) > 12))
      if (i >= 0 && P.applica(p, 'pianta', i, {})) passa(ritmo, 'piantare')
    }
    if (p.tempo - prima < 0.3) passa(0.5, 'aspettare')
    if (p.tempo - (arrivi.at(-1)?.[1] || 0) > 1500 && fermo++ > 0) {
      console.log('BLOCCATO su', P.attivi(p).map((t) => t.id), 'paniere', JSON.stringify(p.roba), 'serve', JSON.stringify(s), 'alberi', celle((o) => o.t === 'albero').length)
      break
    }
  }
  return { p, arrivi, gesti }
}

for (const [nome, ritmo] of [dopo('--ritmo') || 'normale'].map((n) => [n, RITMI[n]])) {
  const { p, arrivi, gesti } = gioca(ritmo)
  console.log('\n' + nome.toUpperCase() + '  (un gesto ogni ' + ritmo + ' s), fine a ' + (p.tempo / 60).toFixed(1) + ' minuti')
  let prima = 0
  for (const [t, s] of arrivi) {
    console.log('  ' + t.nome.padEnd(24) + (s / 60).toFixed(1).padStart(6) + ' min   +' + ((s - prima) / 60).toFixed(1))
    prima = s
  }
  const tot = Object.values(gesti).reduce((a, b) => a + b, 0)
  console.log('  tempo speso: ' + Object.entries(gesti).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + Math.round((100 * v) / tot) + '%').join(', '))
}
await vite.close()
process.exit(0)
