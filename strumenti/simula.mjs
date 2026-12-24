// Fa giocare al computer la valle dall'inizio alla fine delle ere costruite e
// dice dopo quanti minuti arriva ogni traguardo.
//
//   npm run simula              tre ritmi: svelto, normale, tranquillo
//   npm run simula -- --salva CARTELLA   lascia li' una valle salvata dopo ogni traguardo
//
// Usa le regole vere del gioco. Un ritmo e' quanti secondi costa un gesto.

import { writeFileSync } from 'node:fs'
import { createServer } from 'vite'

const vite = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error' })
const K = await vite.ssrLoadModule('/src/game/config.js')
const P = await vite.ssrLoadModule('/src/game/partita.js')
const errori = K.trovaErrori()
if (errori.length) {
  console.log('CONFIGURAZIONE INCOERENTE\n- ' + errori.join('\n- '))
  process.exit(1)
}
const salva = process.argv.includes('--salva') && process.argv[process.argv.indexOf('--salva') + 1]
const { natura, edifici, ricette, roba } = K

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
      const r = P.ha(p, id) && ricette[id] ? ricette[id] : Object.entries(edifici).find(([k, e]) => conta(k) && e.ricetta?.fuori[id])?.[1].ricetta
      if (r) for (const [k, q] of Object.entries(r.dentro)) chiedi(k, Math.ceil(manca / r.fuori[id]) * q)
    }
    for (const t of P.attivi(p)) for (const [id, n] of Object.entries(t.vuole)) chiedi(id, n - P.consegnato(p, t, id))
    const vuoi = daCostruire()
    if (vuoi) for (const [id, n] of Object.entries(edifici[vuoi].costo)) chiedi(id, n)
    return s
  }
  const daCostruire = () => {
    const tanti = { banco: 1, pollaio: 1, dispensa: 2, ruota: 2, segheria: 1, macina: 1, forno: 1, irrigatore: 3, alveare: 1 }
    return Object.keys(tanti).find((id) => P.ha(p, id) && conta(id) < tanti[id] && (id !== 'ruota' || conta('ruota') < 1 || P.forza(p).data - P.forza(p).usata < 2))
  }
  const colpi = natura.attrezzi.colpo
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
  while (p.era < 3 && p.tempo < 7200) {
    const prima = p.tempo
    for (const t of P.attivi(p)) if (Object.entries(t.vuole).some(([id, n]) => P.consegnato(p, t, id) < n && P.quanti(p, id) >= Math.min(n - P.consegnato(p, t, id), 8))) {
      P.consegna(p, t.id)
      passa(ritmo * 4, 'consegnare')
    }
    const b = daCostruire()
    if (b && !P.divieto(p, b)) {
      const i = p.celle.findIndex((_, k) => P.siMette(p, b, k) && (!edifici[b].vicino || [1, -1, K.LARGA, -K.LARGA].filter((d) => p.celle[k + d]?.t === 'campo').length > 0) && (!edifici[b].annaffia || [1, -1, K.LARGA, -K.LARGA].some((d) => p.celle[k + d]?.t === 'campo')))
      if (i >= 0 && P.costruisci(p, b, i)) passa(ritmo * 6, 'costruire')
    }
    const s = serve()
    const manca = (id) => (s[id] || 0) > P.quanti(p, id) && P.spazio(p, id) > 0
    for (const i of celle((o) => o.t === 'campo' && o.seme && (o.cresce >= 1 || P.assetato(o)))) if (P.applica(p, 'cura', i, {})) passa(ritmo / (P.ha(p, 'cesto2') ? 2 : 1), 'campi')
    if (P.ha(p, 'zappa')) {
      const campi = celle((o) => o.t === 'campo')
      if (campi.length < 14 + p.era * 6) {
        const i = p.celle.findIndex((o, k) => P.gestoPer(p, k, { tipo: 'zappa' }) === 'zappa' && P.colonna(k) > 3 && P.riga(k) > 12)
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
    }
    if (p.tempo - ultimoGiro > 12) {
      ultimoGiro = p.tempo
      for (const i of celle((o) => o.t === 'edificio' && edifici[o.id].ricetta)) if (P.applica(p, 'servi', i, {})) passa(ritmo * 2.5, 'macchine')
    }
    if (conta('banco')) for (const id of ['corda', 'asse', 'ingranaggio']) for (let k = 0; k < 6 && P.ha(p, id) && manca(id) && P.bastano(p, ricette[id].dentro); k++) {
      P.fabbrica(p, id)
      passa(ricette[id].s, 'banco')
    }
    if (manca('fibra')) for (const i of celle((o) => o.t === 'erba' && o.alta).slice(0, 8)) {
      P.applica(p, 'falcia', i, {})
      passa(ritmo / (P.ha(p, 'falce2') ? 2 : 1), 'falciare')
    }
    if (manca('legno')) raccogli((o) => o.t === 'albero' && o.cresce >= 1)
    if (manca('pietra')) raccogli((o) => o.t === 'masso') || raccogli((o) => o.t === 'vena' && o.id === 'vena_pietra')
    if (manca('argilla')) raccogli((o) => o.t === 'vena' && o.id === 'vena_argilla')
    if (P.quanti(p, 'ghianda')) {
      const i = p.celle.findIndex((o, k) => P.gestoPer(p, k, { tipo: 'ghianda' }) === 'pianta' && P.riga(k) > 12 && (P.colonna(k) < 3 || P.riga(k) > 26))
      if (i >= 0 && P.applica(p, 'pianta', i, {})) passa(ritmo, 'piantare')
    }
    if (p.tempo - prima < 0.3) passa(0.5, 'aspettare')
    if (p.tempo - (arrivi.at(-1)?.[1] || 0) > 1500 && fermo++ > 0) {
      console.log('BLOCCATO su', P.attivi(p).map((t) => t.id), 'paniere', p.roba, 'serve', s)
      break
    }
  }
  return { p, arrivi, gesti }
}

for (const [nome, ritmo] of salva ? [['normale', 0.3]] : [['svelto', 0.16], ['normale', 0.3], ['tranquillo', 0.5]]) {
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
