// Fa giocare al computer centinaia di partite e dice come sono andate.
//
//   npm run simula                      200 partite, gradi e stili misti
//   npm run simula -- 400               quante partite
//   npm run simula -- 200 --grado 1     una difficolta' precisa
//   npm run simula -- 200 --stile attento
//   npm run simula -- 200 --guardiano strega
//   npm run simula -- 200 --tutto       con tutti gli sblocchi gia' aperti
//
// Usa i moduli veri del gioco, non una copia.

import { createServer } from 'vite'
import { giocaPartita } from './bot.mjs'

const args = process.argv.slice(2)
const opz = (nome, def) => (args.includes('--' + nome) ? args[args.indexOf('--' + nome) + 1] : def)
const quante = Number(args.find((a) => /^\d+$/.test(a) && !args[args.indexOf(a) - 1]?.startsWith('--')) || 200)
const vite = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error' })
const G = {}
for (const [k, f] of Object.entries({ config: 'config', partita: 'partita', offerte: 'offerte', villaggio: 'villaggio', attacchi: 'attacchi' })) G[k] = await vite.ssrLoadModule('/src/game/' + f + '.js')
const errori = G.config.trovaErrori()
if (errori.length) {
  console.log('CONFIGURAZIONE INCOERENTE\n- ' + errori.join('\n- '))
  process.exit(1)
}
const K = G.config
const tutto = args.includes('--tutto')
const scuole = tutto ? K.NOMI_SCUOLE : K.NOMI_SCUOLE.filter((s) => !K.scuole[s].prezzo)
const bauli = tutto ? Object.keys(K.progressi.bauli) : []
const guardiani = Object.keys(K.guardiani).filter((g) => scuole.includes(K.guardiani[g].scuola))
const soloUno = opz('guardiano', null)
if (soloUno) guardiani.splice(0, guardiani.length, soloUno)
const stili = opz('stile', null) ? [opz('stile')] : ['distratto', 'normale', 'attento']

const cont = {}
const conta = (gruppo, chiave, vinta, ondata) => {
  const g = (cont[gruppo] ||= {})
  const v = (g[chiave] ||= { n: 0, vinte: 0, ondate: 0 })
  v.n++
  v.vinte += vinta ? 1 : 0
  v.ondate += ondata
}
const perOndata = {}
const cadute = {}
const quotaDanni = {}
let durata = 0
let bloccate = 0
const inizio = Date.now()
for (let i = 0; i < quante; i++) {
  const stile = stili[i % stili.length]
  const guardiano = guardiani[Math.floor(i / stili.length) % guardiani.length]
  const { p, diario } = giocaPartita(G, { guardiano, grado: Number(opz('grado', 0)), scuole, bauli, fondamenta: {}, stile })
  if (p.bloccata) bloccate++
  durata += p.durata
  conta('stile', stile, p.vinta, p.ondata)
  conta('guardiano', guardiano, p.vinta, p.ondata)
  for (const a of p.armi) conta('arma', a.id + (a.evoluta ? ' (evoluta)' : ''), p.vinta, p.ondata)
  for (const r of p.reliquie) conta('reliquia', r, p.vinta, p.ondata)
  for (const s of p.sinergie) conta('sinergia', s, p.vinta, p.ondata)
  for (const t of new Set(p.strutture.map((s) => s.tipo))) if (t !== 'casa') conta('edificio', t, p.vinta, p.ondata)
  const totale = Object.values(p.danniFatti).reduce((a, b) => a + b, 0)
  for (const [k, v] of Object.entries(p.danniFatti)) (quotaDanni[k] ||= []).push(v / totale)
  if (!p.vinta) cadute[p.ondata] = (cadute[p.ondata] || 0) + 1
  for (const d of diario) {
    const v = (perOndata[d.n] ||= { n: 0, vita: 0, livello: 0, s: 0, oro: 0, case: 0 })
    v.n++
    for (const k of ['vita', 'livello', 's', 'oro', 'case']) v[k] += d[k]
  }
}
const pc = (x) => (100 * x).toFixed(0).padStart(3) + '%'
const medie = Object.values(cont.sinergia || {}).reduce((a, v) => a + v.n, 0) / quante
console.log(`\nSinergie accese a fine partita: ${medie.toFixed(1)} in media`)
console.log(`\n${quante} partite in ${((Date.now() - inizio) / 1000).toFixed(0)}s, durata media ${(durata / quante / 60).toFixed(1)} minuti di combattimento, ${bloccate} bloccate`)
for (const [gruppo, voci] of Object.entries(cont)) {
  console.log('\n' + gruppo.toUpperCase().padEnd(30) + 'partite  vinte  ondata media')
  for (const [k, v] of Object.entries(voci).sort((a, b) => b[1].vinte / b[1].n - a[1].vinte / a[1].n)) {
    console.log(k.padEnd(30) + String(v.n).padStart(6) + '  ' + pc(v.vinte / v.n) + '   ' + (v.ondate / v.n).toFixed(1).padStart(5))
  }
}
console.log('\nONDATA  superata  vita torre  livello  durata  oro  case   cadute qui')
for (const [n, v] of Object.entries(perOndata)) {
  console.log(String(n).padStart(4) + String(v.n).padStart(10) + pc(v.vita / v.n).padStart(12) + (v.livello / v.n).toFixed(1).padStart(9) + (v.s / v.n).toFixed(0).padStart(7) + 's' + (v.oro / v.n).toFixed(0).padStart(5) + (v.case / v.n).toFixed(1).padStart(6) + String(cadute[n] || 0).padStart(9))
}
console.log('\nDA DOVE VIENE IL DANNO (media quando c\'è)')
console.log(Object.entries(quotaDanni).map(([k, v]) => [k, v.reduce((a, b) => a + b, 0) / v.length, v.length]).sort((a, b) => b[1] - a[1]).map(([k, v, n]) => '  ' + k.padEnd(18) + pc(v) + '  in ' + n).join('\n'))
await vite.close()
process.exit(0)
