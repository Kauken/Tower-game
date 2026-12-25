// Il direttore: tiene il ciclo, ascolta il dito, trasforma gli eventi della
// valle in effetti e suoni, e avvisa l'interfaccia quando qualcosa cambia.

import aspetto from '../../config/aspetto.json'
import { valle, roba, natura, edifici, mezzi, LARGA, ALTA, CELLA as C, indice, colonna, riga } from './config.js'
import * as P from './partita.js'
import * as N from './trasporti.js'
import * as M from './mercato.js'
import { creaScena, W, H } from './disegno.js'
import { creaEffetti } from './effetti.js'
import { creaSuono } from './suono.js'
import { figura } from './sprite.js'
import { copiaSchermo } from './pixel.js'
import * as memoria from './salvataggio.js'

const PASSO = 0.05
const MANO = { tipo: 'mano' }
const FOGLIE = ['#4c8f4e', '#79b969', '#66ab82']
const V = valle.vista

export function creaGioco() {
  const suono = creaSuono(memoria.leggiSuoni())
  const effetti = creaEffetti()
  const g = {
    p: null, mano: MANO, cam: { x: 0, y: 0, z: 1 }, vw: 0, vh: 0, dpr: 1, t: 0, avvisi: [], carta: null, pannello: null, suono, novita: [],
    figure: {}, sotto: 110, sopra: 130, scheda: -1, lotto: null, trascina: null, filo: null, ultime: [], semi: false, lontano: false
  }
  let scena = null
  let tela = null
  let ctx = null
  let ascolta = () => {}
  let anima = 0
  let ultimo = 0
  let resto = 0
  let salva = 0
  let batti = 0
  let passata = null
  let scorre = null
  let spinta = { x: 0, y: 0 }
  let viaggio = null
  let attrezzo = null
  let pizzico = null
  let premuto = null
  const dita = new Map()

  const carica = () => {
    const testo = memoria.leggiValle()
    if (testo) try {
      const r = P.riapri(testo)
      if (r.via > 300 && r.monete > 0) g.carta = { ritorno: true, via: r.via, monete: Math.round(r.monete), pezzi: r.pezzi }
      return r.p
    } catch (e) {
      memoria.mettiDaParte(testo)
    }
    return P.creaPartita()
  }
  g.p = carica()
  const cambia = () => ascolta()
  g.collega = (f) => {
    ascolta = f
  }
  g.avvisa = (testo, icona) => {
    const uguale = g.avvisi.find((a) => a.testo === testo)
    if (uguale) uguale.fino = g.t + 2.6
    else g.avvisi = [{ id: Math.random(), testo, icona, fino: g.t + 3.2 }]
    cambia()
  }
  const salvaOra = () => memoria.scriviValle(P.impacchetta(g.p))

  // ------------------------------------------------------------- la vista
  const largoMinimo = () => Math.max(g.vw / W, (g.vh - g.sotto - g.sopra) / H)
  const zoomPronto = () => Math.max(largoMinimo(), g.vw / (V.celle_in_larghezza * C))
  const tieni = () => {
    const c = g.cam
    c.z = Math.min(Math.max(V.zoom_massimo, zoomPronto()), Math.max(largoMinimo(), c.z))
    c.x = Math.max(0, Math.min(W - g.vw / c.z, c.x))
    c.y = Math.max(-g.sopra / c.z, Math.min(H - (g.vh - g.sotto) / c.z, c.y))
    g.lontano = c.z < (largoMinimo() + zoomPronto()) / 2
  }
  g.guarda = (c, r, s = 0.8, z = zoomPronto()) => {
    viaggio = { t: 0, s, da: { ...g.cam }, z, cx: c * C, cy: r * C }
  }
  const mezzo = () => mondo(g.vw / 2, (g.sopra + g.vh - g.sotto) / 2)
  // Tutta la valle, o di nuovo vicino: con un dito solo.
  g.veduta = () => {
    suono.fai('tocco')
    const m = mezzo()
    g.guarda(m.x / C, m.y / C, 0.4, g.lontano ? zoomPronto() : largoMinimo())
  }
  const muoviVista = (dt) => {
    if (viaggio) {
      viaggio.t += dt / viaggio.s
      const k = Math.min(1, viaggio.t)
      const e = k * k * (3 - 2 * k)
      g.cam.z = viaggio.da.z + (viaggio.z - viaggio.da.z) * e
      const mx = viaggio.cx - g.vw / 2 / viaggio.z
      const my = viaggio.cy - (g.vh - g.sotto + g.sopra) / 2 / viaggio.z
      g.cam.x = viaggio.da.x + (mx - viaggio.da.x) * e
      g.cam.y = viaggio.da.y + (my - viaggio.da.y) * e
      tieni()
      if (k >= 1) viaggio = null
    } else if (!dita.size && (Math.abs(spinta.x) > 4 || Math.abs(spinta.y) > 4)) {
      g.cam.x -= (spinta.x * dt) / g.cam.z
      g.cam.y -= (spinta.y * dt) / g.cam.z
      const f = Math.exp(-dt * 4.5)
      spinta.x *= f
      spinta.y *= f
      tieni()
    }
  }
  const mondo = (x, y) => ({ x: g.cam.x + x / g.cam.z, y: g.cam.y + y / g.cam.z })
  const schermo = (x, y) => ({ x: (x - g.cam.x) * g.cam.z, y: (y - g.cam.y) * g.cam.z })
  const centro = (i) => {
    const l = g.p.celle[i]?.lato || 1
    return { x: (colonna(i) + l / 2) * C, y: (riga(i) + l / 2) * C }
  }
  const cellaA = (q) => {
    const c = Math.floor(q.x / C)
    const r = Math.floor(q.y / C)
    return c < 0 || r < 0 || c >= LARGA || r >= ALTA ? -1 : indice(c, r)
  }

  // ---------------------------------------------------------------- il dito
  // Passa il dito su un punto: la cella sotto, e quelle vicine se l'attrezzo e' largo.
  const tocca = (q) => {
    const sotto = cellaA(q)
    if (sotto < 0) return
    const largo = passata.gesto === 'cura' || passata.gesto === 'semina' ? natura.mani.raggio[P.ha(g.p, 'seminatrice') && g.mano.id !== 'alberello' ? 1 : 0] : 0
    const n = Math.ceil(largo)
    const c0 = colonna(sotto)
    const r0 = riga(sotto)
    for (let r = r0 - n; r <= r0 + n; r++) for (let c = c0 - n; c <= c0 + n; c++) {
      if (c < 0 || r < 0 || c >= LARGA || r >= ALTA) continue
      const i = indice(c, r)
      if (i !== sotto) {
        if (Math.hypot((c + 0.5) * C - q.x, (r + 0.5) * C - q.y) > largo * C) continue
        // di fianco non si apre terra nuova: solo dove passa il dito
        if (passata.gesto === 'semina' && !g.p.celle[i]) continue
      }
      if (passata.gesto === 'servi') {
        const a = P.ancora(g.p, i)
        if (g.p.celle[a]?.t !== 'edificio' || passata.serviti.has(a)) continue
        passata.serviti.add(a)
      } else if (passata.gesto === 'colpisci') {
        if (g.t < passata.prossimo) continue
        if (P.applica(g.p, 'colpisci', i, g.mano)) passata.prossimo = g.t + natura.mani.colpo_ogni_s
        else if (['albero', 'vena'].includes(g.p.celle[i]?.t)) passata.prossimo = g.t + 1.2
        continue
      }
      P.applica(g.p, passata.gesto, i, g.mano)
    }
    ascoltaEventi()
  }
  const lungo = (q0, q1, f) => {
    const passi = Math.max(1, Math.ceil(Math.hypot(q1.x - q0.x, q1.y - q0.y) / (C * 0.3)))
    for (let k = 1; k <= passi; k++) f({ x: q0.x + ((q1.x - q0.x) * k) / passi, y: q0.y + ((q1.y - q0.y) * k) / passi })
  }
  // Lavorando vicino al bordo la vista scorre da sola: non serve il secondo dito.
  const scorriAlBordo = (dt) => {
    const d = [...dita.values()][0]
    if (!d?.mosso || dita.size !== 1 || !(passata || d.filo || d.posa) || passata?.gesto === 'servi' || passata?.gesto === 'colpisci') return
    const B = V.bordo_px
    const v = (a, min, max) => (a < min + B ? (a - min - B) / B : a > max - B ? (a - max + B) / B : 0)
    const lim = (k) => Math.max(-1, Math.min(1, k)) * V.bordo_velocita * dt
    // chi comincia gia' sul bordo non fa scappare la vista: prima ne deve uscire
    const fx = v(d.x, 0, g.vw)
    const fy = v(d.y, g.sopra, g.vh - g.sotto)
    if (!fx) d.liberoX = true
    if (!fy) d.liberoY = true
    const dx = d.liberoX ? lim(fx) : 0
    const dy = d.liberoY ? lim(fy) : 0
    if (!dx && !dy) return
    g.cam.x += dx / g.cam.z
    g.cam.y += dy / g.cam.z
    tieni()
    segui(d)
  }
  const segui = (d) => {
    const q = mondo(d.x, d.y)
    if (d.filo) tira(q)
    else if (d.posa) porta(q)
    else if (passata) {
      lungo({ x: passata.x, y: passata.y }, q, tocca)
      passata.x = q.x
      passata.y = q.y
    }
  }

  // --- costruire: la costruzione sta un po' sopra al dito, cosi' si vede
  const cosaPosa = () => (g.mano.tipo === 'edificio' ? g.mano.id : g.p.celle[g.mano.i].id)
  const porta = (q, alza = true) => {
    const id = cosaPosa()
    const l = edifici[id].lato
    const x = q.x / C
    const y = q.y / C - (alza ? l / 2 + 0.6 : 0)
    const tranne = g.mano.tipo === 'sposta' ? g.mano.i : -1
    const vicino = P.postoVicino(g.p, id, x, y, tranne, 1.3)
    if (vicino >= 0) return void (g.trascina = { id, i: vicino, no: null })
    const c = Math.max(0, Math.min(LARGA - l, Math.round(x - l / 2)))
    const r = Math.max(0, Math.min(ALTA - l, Math.round(y - l / 2)))
    g.trascina = { id, i: indice(c, r), no: P.nonCiSta(g.p, id, c, r, tranne) }
  }
  const posaQui = () => {
    const { id, i, no } = g.trascina
    if (no) {
      suono.fai('no')
      return g.avvisa(no)
    }
    if (g.mano.tipo === 'sposta') {
      P.sposta(g.p, g.mano.i, i)
      g.smetti()
    } else {
      P.costruisci(g.p, id, i)
      // di solito se ne vuole uno: solo gli irrigatori si posano in fila
      if (edifici[id].lato > 1 || P.divieto(g.p, id)) g.smetti()
      else g.trascina = null
    }
    ascoltaEventi()
  }

  // --- i nastri: si tira dalla macchina di partenza a quella d'arrivo
  const iniziaFilo = (da) => {
    g.filo = { da, a: -1, via: null, no: null, buone: g.p.case.filter((i) => !N.nonSiCollega(g.p, da, i)) }
    scena.scuoti(da, 0.4)
    suono.fai('tocco')
  }
  const tira = (q) => {
    const f = g.filo
    const i = cellaA(q)
    let a = i < 0 ? -1 : P.ancora(g.p, i)
    if (a === f.da || !N.nodo(g.p.celle[a])) a = -1
    if (a === f.a) return
    Object.assign(f, { a, via: null, no: null, prezzo: 0 })
    if (a < 0) return
    f.no = N.nonSiCollega(g.p, f.da, a)
    if (f.no) return
    const m = N.percorso(g.p, f.da, a)
    if (!m) return void (f.no = 'Non c\'è un passaggio libero')
    f.via = m.via
    f.prezzo = N.prezzoVia(m.via)
    suono.fai('semina', 4)
  }
  const chiudiFilo = () => {
    const { da, a } = g.filo
    g.filo = null
    const no = N.posaNastro(g.p, da, a)
    if (no) {
      suono.fai('no')
      g.avvisa(no)
    }
    ascoltaEventi()
  }

  const giu = (e) => {
    suono.sveglia()
    tela.setPointerCapture?.(e.pointerId)
    const d = { x: e.offsetX, y: e.offsetY, x0: e.offsetX, y0: e.offsetY, mosso: false, quando: performance.now() }
    dita.set(e.pointerId, d)
    spinta = { x: 0, y: 0 }
    viaggio = null
    if (dita.size === 2) {
      for (const x of dita.values()) x.filo = x.posa = null
      passata = scorre = premuto = null
      g.filo = null
      const [a, b] = [...dita.values()]
      pizzico = { d: Math.hypot(a.x - b.x, a.y - b.y), z: g.cam.z, m: mondo((a.x + b.x) / 2, (a.y + b.y) / 2) }
      return
    }
    if (dita.size > 2) return
    const q = mondo(d.x, d.y)
    const i = cellaA(q)
    const a = i < 0 ? -1 : P.ancora(g.p, i)
    const o = g.p.celle[a]
    if (g.mano.tipo === 'edificio' || g.mano.tipo === 'sposta') {
      d.posa = true
      return porta(q)
    }
    if (g.mano.tipo === 'nastro') {
      if (g.filo) {
        d.filo = true
        d.secondo = true
        tira(q)
      } else if (N.nodo(o)) {
        d.filo = true
        iniziaFilo(a)
      } else scorre = { x: g.cam.x, y: g.cam.y }
      return cambia()
    }
    const gesto = i < 0 ? null : P.gestoPer(g.p, i, g.mano)
    if (o?.t === 'edificio' && P.aperta(g.p, i)) premuto = { i: a, t: g.t, d }
    if (gesto && !['apri', 'vuoto'].includes(gesto) && !suUnMezzo(q)) {
      passata = { gesto, serviti: new Set(), prossimo: 0, n: 0, x: q.x, y: q.y, prima: a }
      tocca(q)
    } else scorre = { x: g.cam.x, y: g.cam.y, gesto }
  }
  const muovi = (e) => {
    const d = dita.get(e.pointerId)
    if (!d) return
    const prima = { x: d.x, y: d.y }
    d.x = e.offsetX
    d.y = e.offsetY
    if (Math.hypot(d.x - d.x0, d.y - d.y0) > V.trascina_px) {
      d.mosso = true
      premuto = null
    }
    if (pizzico && dita.size >= 2) {
      const [a, b] = [...dita.values()]
      g.cam.z = (pizzico.z * Math.hypot(a.x - b.x, a.y - b.y)) / pizzico.d
      tieni()
      g.cam.x = pizzico.m.x - (a.x + b.x) / 2 / g.cam.z
      g.cam.y = pizzico.m.y - (a.y + b.y) / 2 / g.cam.z
      tieni()
    } else if (d.filo || d.posa || passata) segui(d)
    else if (scorre && d.mosso) {
      g.cam.x = scorre.x - (d.x - d.x0) / g.cam.z
      g.cam.y = scorre.y - (d.y - d.y0) / g.cam.z
      const ora = performance.now()
      const dt = Math.max(8, ora - d.quando) / 1000
      spinta = { x: spinta.x * 0.4 + ((d.x - prima.x) / dt) * 0.6, y: spinta.y * 0.4 + ((d.y - prima.y) / dt) * 0.6 }
      d.quando = ora
      tieni()
    }
  }
  const su = (e) => {
    const d = dita.get(e.pointerId)
    dita.delete(e.pointerId)
    if (dita.size < 2) pizzico = null
    premuto = null
    if (!d) return
    if (d.posa && g.trascina) posaQui()
    if (d.filo && g.filo) {
      if (g.filo.a >= 0) chiudiFilo()
      else if (d.mosso || d.secondo) {
        g.filo = null
        g.avvisa('Lascia il dito sopra la macchina d\'arrivo')
      }
    }
    if (d.fatto || e.type === 'pointercancel') {
      if (!dita.size) passata = scorre = null
      return cambia()
    }
    // un tocco secco su una macchina che non aveva bisogno di niente apre la scheda
    if (passata?.gesto === 'servi' && !d.mosso && !passata.fatto) g.apriScheda(passata.prima)
    if (scorre && !d.mosso && !dita.size) tocco(mondo(d.x, d.y), scorre.gesto)
    if (performance.now() - d.quando > 90) spinta = { x: 0, y: 0 }
    if (!dita.size) passata = scorre = null
    cambia()
  }
  const controllaPremuto = () => {
    if (!premuto || g.t - premuto.t < V.tieni_premuto_s) return
    const { i, d } = premuto
    premuto = null
    if (dita.size !== 1) return
    d.fatto = true
    passata = scorre = null
    g.apriScheda(i)
  }
  g.apriScheda = (i) => {
    suono.fai('tocco')
    g.scheda = i
    g.pannello = 'scheda'
    cambia()
  }
  const suUnMezzo = (q) => g.p.mezzi.find((m) => {
    const d = scena.doveMezzo(g.p, m)
    const s = scena.S.mezzi[m.id]
    return d?.fermo && Math.abs(q.x - d.x) < Math.max(s.w / 2, 50) && q.y < d.y + 20 && q.y > d.y - Math.max(s.h, 90)
  })
  const tocco = (q, gesto) => {
    const m = suUnMezzo(q)
    if (g.mano.tipo === 'nastro') {
      const i = cellaA(q)
      if (g.p.coperte[i]) {
        const n = g.p.coperte[i].at(-1)[0]
        N.togliNastri(g.p, (x) => x === n)
        suono.fai('cade')
        g.avvisa('Nastro tolto: monete e merce ti tornano indietro')
      } else g.avvisa('Tieni il dito su una macchina e tira fino a un\'altra')
      return
    }
    if (m) return mezzi[m.id].da_solo ? g.apri('mezzi') : g.manda()
    const l = scena.cartelli(g.p).find((x) => q.x > x.da[0] * C && q.x < (x.a[0] + 1) * C && q.y > x.da[1] * C && q.y < (x.a[1] + 1) * C)
    if (l) {
      g.lotto = l.id
      return g.apri('lotto')
    }
    const i = cellaA(q)
    if (i < 0) return
    const o = P.cosaIn(g.p, i)
    if (gesto === 'apri') {
      if (o.id === 'magazzino') return g.apri('merci')
      return g.apriScheda(P.ancora(g.p, i))
    }
    if (gesto === 'vuoto') return g.avvisa('Terra pronta: scegli i semi qui in basso')
    if (!P.aperta(g.p, i)) return g.avvisa('Questo terreno sarà in vendita più avanti')
  }
  const rotella = (e) => {
    e.preventDefault()
    const q = mondo(e.offsetX, e.offsetY)
    g.cam.z *= Math.exp(-e.deltaY * 0.0012)
    tieni()
    g.cam.x = q.x - e.offsetX / g.cam.z
    g.cam.y = q.y - e.offsetY / g.cam.z
    tieni()
  }

  // ------------------------------------------------------------ gli eventi
  const alleScorte = () => ({ x: 44, y: g.sopra - 22 })
  const aiSoldi = () => ({ x: g.vw - 60, y: g.sopra - 22 })
  const usa = (nome) => {
    attrezzo = { nome, t: 0 }
  }
  const mercato = () => centro(g.p.case.find((i) => g.p.celle[i].fisso))
  let ultimaSpinta = 0
  function ascoltaEventi() {
    const p = g.p
    if (!p.eventi.length) return
    for (const e of p.eventi.splice(0)) {
      const q = e.i == null ? null : centro(e.i)
      if (e.tipo === 'preso') {
        if (passata) passata.fatto = true
        g.ultime = [e.id, ...g.ultime.filter((x) => x !== e.id)].slice(0, 6)
        const s = q ? schermo(q.x, q.y) : { x: g.vw / 2, y: g.vh / 2 }
        for (let k = 0; k < Math.min(3, e.n); k++) effetti.vola(scena.S.oggetti[e.id], s.x, s.y, alleScorte, k * 0.06, k ? null : () => suono.fai('preso'))
      } else if (e.tipo === 'arrivato') {
        if (!g.ultime.includes(e.id)) g.ultime = [e.id, ...g.ultime].slice(0, 6)
      } else if (e.tipo === 'zappato') {
        usa('zappa')
        suono.fai('zappa')
        scena.nasce(e.i)
        effetti.spruzzo(q.x, q.y + 6, 4, ['#a5764d', '#c4925f'], 'tondo', 80)
      } else if (e.tipo === 'seminato') {
        usa(e.id === 'alberello' ? 'alberello' : e.id)
        if (passata) passata.n++
        suono.fai('semina', passata?.n || 0)
        scena.nasce(e.i)
      } else if (e.tipo === 'bagnato') {
        usa('acqua')
        suono.fai('acqua')
        scena.scuoti(e.i, 0.4)
        effetti.spruzzo(q.x, q.y - 10, 5, ['#4a9fd8', '#c8f2fa'], 'tondo', 80, 340)
      } else if (e.tipo === 'spruzzo') effetti.spruzzo(q.x, q.y - 10, 4, ['#4a9fd8', '#c8f2fa'], 'tondo', 60, 300)
      else if (e.tipo === 'raccolto') {
        usa('cesto')
        if (passata) passata.n++
        suono.fai('raccolto', passata?.n || 0)
        effetti.spruzzo(q.x, q.y, 4, ['#fffaf0', '#ffdb5c'], 'stella', 90)
      } else if (e.tipo === 'mietuto') effetti.spruzzo(q.x, q.y, 3, e.id === 'legno' ? FOGLIE : ['#ffdb5c', '#fffaf0'], e.id === 'legno' ? 'foglia' : 'stella', 80)
      else if (e.tipo === 'colpo') {
        const legno = e.su === 'albero'
        usa(legno ? 'ascia' : 'piccone')
        suono.fai(legno ? 'legno' : 'pietra')
        scena.scuoti(e.i)
        effetti.spruzzo(q.x, q.y - (legno ? 30 : 6), 4, legno ? FOGLIE : ['#b4bdc6', '#e07a34'], legno ? 'foglia' : 'tondo', 80, 120)
      } else if (e.tipo === 'caduto') {
        suono.fai('cade')
        effetti.spruzzo(q.x, q.y - 20, 12, FOGLIE, 'foglia', 120, 120)
      } else if (e.tipo === 'versato') {
        if (passata) passata.fatto = true
        suono.fai('servi')
        scena.scuoti(e.i, 0.5)
        const s = schermo(q.x, q.y)
        effetti.vola(scena.S.oggetti[e.id], alleScorte().x, alleScorte().y, () => s, 0)
      } else if (e.tipo === 'spinta') {
        if (g.t - ultimaSpinta > 0.12) suono.fai('raccolto', 6 + (passata?.serviti.size || 0))
        ultimaSpinta = g.t
        effetti.spruzzo(q.x, q.y - 40, 6, ['#ffdb5c', '#fffaf0'], 'stella', 130)
        if (passata?.serviti.size > 1) passata.fatto = true
      } else if (e.tipo === 'nota') {
        g.avvisa(e.testo)
        suono.fai('no')
      } else if (e.tipo === 'costruito' || e.tipo === 'migliorato') {
        suono.fai('costruito')
        scena.nasce(e.i)
        effetti.spruzzo(q.x, q.y + C, 14, ['#fffaf0', '#e2cc9c', '#ffdb5c'], 'tondo', 150, 180)
      } else if (e.tipo === 'nastro') {
        suono.fai('costruito')
        for (const i of e.via) effetti.spruzzo(centro(i).x, centro(i).y, 2, ['#d5d8e0', '#fffaf0'], 'tondo', 70)
      } else if (e.tipo === 'smontato') {
        suono.fai('cade')
        g.avvisa('Ti tornano ' + e.n + ' monete', 'moneta')
      } else if (e.tipo === 'partito') {
        if (!mezzi[e.id].da_solo) suono.fai('parte')
      } else if (e.tipo === 'venduto') {
        const m = mercato()
        const s = schermo(m.x, m.y)
        const vede = s.x > 0 && s.x < g.vw && s.y > g.sopra && s.y < g.vh - g.sotto
        if (vede) effetti.scrivi(m.x, m.y - C, '+' + e.soldi, '#ffdb5c', true)
        for (let k = 0; k < 4; k++) effetti.vola(scena.S.attrezzi.moneta, vede ? s.x : g.vw / 2, vede ? s.y : g.vh * 0.7, aiSoldi, k * 0.08, k ? null : () => suono.fai('monete'))
      } else if (e.tipo === 'lotto') {
        suono.fai('traguardo')
        g.pannello = null
        const l = valle.lotti.find((x) => x.id === e.id)
        g.guarda((l.da[0] + l.a[0] + 1) / 2, (l.da[1] + l.a[1] + 1) / 2)
        g.avvisa(l.nome + ': adesso è tuo')
      } else if (e.tipo === 'mezzo') suono.fai('costruito')
      else if (e.tipo === 'missione') festeggia(e)
    }
    cambia()
  }
  const festeggia = ({ missione, fase }) => {
    g.pannello = null
    g.novita.push(...missione.sblocca)
    g.carta = { missione, fase }
    if (fase) g.smetti()
    suono.fai(fase ? 'era' : 'traguardo')
    const m = mezzo()
    for (let k = 0; k < 40; k++) effetti.granello(m.x + (Math.random() - 0.5) * 480, m.y - 260 - Math.random() * 140, { vx: (Math.random() - 0.5) * 60, vy: 60 + Math.random() * 60, peso: 16, s: 2.4, r: 3, col: ['#e58a72', '#ffdb5c', '#79b969', '#86b3d3', '#fffaf0'][k % 5], forma: 'foglia', freno: 0.3 })
    salvaOra()
  }

  // ------------------------------------------------- comandi per l'interfaccia
  g.smetti = () => {
    g.mano = MANO
    g.trascina = g.filo = null
    g.semi = false
    cambia()
  }
  g.prendi = (mano) => {
    suono.sveglia()
    suono.fai('tocco')
    const uguale = g.mano.tipo === mano.tipo && g.mano.id === mano.id
    g.novita = g.novita.filter((x) => x !== mano.id && x !== mano.tipo)
    g.pannello = null
    g.trascina = g.filo = null
    g.semi = false
    g.mano = uguale ? MANO : mano
    if (g.mano.tipo === 'edificio' || g.mano.tipo === 'sposta') {
      // la costruzione compare gia' nel posto buono piu' vicino
      const m = mezzo()
      const id = cosaPosa()
      let posto = P.postoVicino(g.p, id, m.x / C, m.y / C, g.mano.tipo === 'sposta' ? g.mano.i : -1, 4)
      if (posto < 0 && edifici[id].vena) {
        posto = P.postoVicino(g.p, id, m.x / C, m.y / C, -1, 40)
        if (posto >= 0) g.guarda(colonna(posto) + 1.5, riga(posto) + 1.5)
      }
      if (posto >= 0) g.trascina = { id, i: posto, no: null }
    }
    cambia()
  }
  g.confermaPosto = () => g.trascina && posaQui()
  g.apriSemi = () => {
    suono.fai('tocco')
    const semi = g.semiMiei()
    if (g.mano.tipo === 'seme') return g.smetti()
    if (semi.length === 1) return g.prendi({ tipo: 'seme', id: semi[0] })
    g.semi = !g.semi
    cambia()
  }
  g.semiMiei = () => [...Object.keys(natura.semi), 'alberello'].filter((id) => P.ha(g.p, id))
  g.apri = (nome) => {
    suono.sveglia()
    suono.fai('tocco')
    if (g.mano.tipo !== 'mano' || g.semi) g.smetti()
    g.pannello = nome
    cambia()
  }
  g.chiudi = () => {
    suono.fai('tocco')
    g.pannello = null
    g.carta = null
    cambia()
  }
  const fai = (f) => (...a) => {
    const ok = f(...a)
    ascoltaEventi()
    cambia()
    return ok
  }
  g.manda = fai(() => M.manda(g.p))
  g.compraMezzo = fai((id) => M.compraMezzo(g.p, id))
  g.compraLotto = fai((id) => P.compraLotto(g.p, id))
  g.migliora = fai((i) => P.migliora(g.p, i))
  g.smonta = fai((i) => {
    if (P.smonta(g.p, i)) g.pannello = null
  })
  g.scegliSeme = fai((i, id) => {
    g.p.celle[i].seme = id
    // i nastri che non sanno cosa farsene del raccolto nuovo si tolgono
    N.togliNastri(g.p, (n) => n.da === i && !N.deposito(g.p.celle[n.a]) && !edifici[g.p.celle[n.a].id].dentro?.[id])
    suono.fai('servi')
  })
  g.staccaNastri = fai((i) => {
    N.togliNastri(g.p, (n) => n.da === i || n.a === i)
    suono.fai('cade')
  })
  g.vendi = fai((id) => {
    g.p.vendi[id] = !M.siVende(g.p, id)
    suono.fai('tocco')
  })
  // Quello che conviene vedere sempre: la roba della missione, poi le ultime prese.
  g.inVista = (n) => {
    const chiesta = Object.keys(M.missioneDi(g.p).vuole || {})
    return [...new Set([...chiesta, ...g.ultime, ...g.p.visti])].filter((id) => g.p.visti.includes(id) && (chiesta.includes(id) || P.quanti(g.p, id) > 0)).slice(0, n)
  }
  g.cambiaSuono = (quale) => {
    suono.scelte[quale] = !suono.scelte[quale]
    memoria.scriviSuoni(suono.scelte)
    cambia()
  }
  g.ricomincia = () => {
    memoria.togliValle()
    g.p = P.creaPartita()
    g.pannello = g.carta = null
    g.novita = []
    g.ultime = []
    g.smetti()
    g.guarda(...V.cella_iniziale)
  }

  // ----------------------------------------------- che cosa conviene fare adesso
  const PROVE = {
    albero: (o) => o?.t === 'albero' && o.cresce >= 1,
    maturo: (o) => P.maturo(o),
    sete: (o) => P.assetato(o),
    vuoto: (o) => o?.t === 'campo' && !o.seme,
    prato: (o, i) => P.libera(g.p, i),
    macchina: (o) => o?.t === 'edificio' && edifici[o.id].dentro && Object.keys(edifici[o.id].dentro).some((id) => P.quanti(g.p, id) >= edifici[o.id].dentro[id]) && !(o.gira > 0),
    piena: (o, i) => o?.t === 'edificio' && Object.values(o.fuori || {}).some((n) => n > 2) && !g.p.nastri.some((n) => n.da === i)
  }
  const C_ = (testo, altro) => ({ testo, ...altro })
  g.consiglio = () => {
    const p = g.p
    const m = M.missioneDi(p)
    const campi = p.celle.filter((o) => o?.t === 'campo')
    const manuale = p.mezzi.find((x) => !mezzi[x.id].da_solo)
    if (m.compra && !M.nonSiCompra(p, m.compra)) return C_('Hai le monete: tocca la missione in alto', { dove: 'missione' })
    if (m.lotto && p.monete >= valle.lotti.find((l) => l.id === m.lotto).prezzo) return C_('Hai le monete: tocca la missione in alto', { dove: 'missione' })
    if (manuale?.stato === 'fermo') {
      const { carico, n } = M.caricoPronto(p, mezzi[manuale.id].porta)
      const basta = m.vuole && Object.keys(m.vuole).every((id) => (carico[id] || 0) >= M.manca(p, id))
      if (basta || n >= mezzi[manuale.id].porta) return C_(p.missione < 3 ? 'Il carico è pronto: tocca Manda' : null, { dove: 'mezzi' })
    }
    if (p.missione < 2) {
      if (campi.some(P.maturo)) return C_('Sono mature! Striscia il dito per raccoglierle', { dito: 'maturo' })
      if (campi.some(P.assetato)) return C_('Hanno sete: striscia il dito sopra', { dito: 'sete' })
      if (campi.length < 5 && g.mano.tipo !== 'seme') return g.mano.tipo === 'zappa' ? C_('Striscia sul prato per aprire la terra', { dito: 'prato' }) : C_('Prendi la zappa', { dove: 'zappa' })
      const seme = p.missione ? 'grano' : 'rapa'
      if (campi.some((o) => !o.seme)) return g.mano.id === seme ? C_('Ora striscia sulla terra per seminare', { dito: 'vuoto' }) : C_(p.missione ? 'Scegli i semi di grano' : 'Ora prendi i semi', { dove: 'semi' })
      return C_('Crescono da sole, ci vuole un attimo')
    }
    if (m.id === 'legna' && P.quanti(p, 'legno') < 12) return C_('Tieni il dito su un albero', { dito: 'albero' })
    for (const id of ['segheria', 'mulino', 'forno']) if (p.fase === 2 && P.ha(p, id) && !P.quantiEdifici(p, id)) return P.divieto(p, id) ? null : C_('Apri Costruisci e metti: ' + edifici[id].nome, { dove: 'costruisci' })
    if (p.fase === 2 && p.missione < 7) {
      const piena = p.case.find((i) => PROVE.piena(p.celle[i], i))
      if (piena >= 0) return C_('È pronto: passaci sopra il dito per prenderlo', { dito: 'piena' })
      const vuota = p.case.find((i) => PROVE.macchina(p.celle[i]))
      if (vuota >= 0) return C_('Passa il dito sulla macchina per riempirla', { dito: 'macchina' })
      if (m.id === 'assi') return C_('Alla segheria serve legno: taglia un albero', { dito: 'albero' })
    }
    if (p.fase >= 3 && !P.quantiEdifici(p, 'trattore') && !P.divieto(p, 'trattore')) return C_('Costruisci il trattore: coltiva da solo', { dove: 'costruisci' })
    if (P.ha(p, 'nastro') && p.nastri.length < 3) return g.mano.tipo === 'nastro' ? null : C_('Collega le macchine con i nastri, fino al mercato', { dove: 'nastro' })
    if (m.lotto) return C_('Le colline sono in alto, a nord')
    return null
  }
  let ditoGuida = null
  const cercaDito = () => {
    const c = g.consiglio()
    g.suggerimento = c?.testo || c?.dove ? c : null
    ditoGuida = null
    if (!c?.dito || dita.size) return
    const m = mezzo()
    let d0 = 1e9
    g.p.celle.forEach((o, i) => {
      if (!PROVE[c.dito](o, i) || !P.aperta(g.p, i)) return
      const q = centro(i)
      const fila = colonna(i) < LARGA - 2 && PROVE[c.dito](g.p.celle[i + 1], i + 1) ? 0 : 120
      // il dito non indica una cella nascosta dietro a qualcosa di alto
      if (!o?.lato) for (const giu of [1, 2]) if (['albero', 'casa', 'edificio'].includes(P.cosaIn(g.p, i + giu * LARGA)?.t)) return
      const d = Math.hypot(q.x - m.x, q.y - m.y) + fila
      if (d < d0) {
        d0 = d
        ditoGuida = { x: q.x, y: q.y, lungo: ['albero', 'macchina', 'piena'].includes(c.dito) ? 0 : fila ? 14 : C }
      }
    })
  }

  // ----------------------------------------------------------------- il ciclo
  let fumata = 0
  const giro = (ora) => {
    anima = requestAnimationFrame(giro)
    const dt = Math.max(0, Math.min(0.1, (ora - ultimo) / 1000 || 0))
    ultimo = ora
    g.t += dt
    resto += dt
    while (resto >= PASSO) {
      P.passo(g.p, PASSO)
      resto -= PASSO
    }
    if (passata?.gesto === 'colpisci') tocca(passata)
    controllaPremuto()
    scorriAlBordo(dt)
    ascoltaEventi()
    muoviVista(dt)
    scena.avanza(dt)
    effetti.avanza(dt)
    fumata += dt
    scena.fuma = fumata > 0.7 ? (i, punti) => punti.forEach(([x, y]) => effetti.fumo(x, y)) : null
    if (fumata > 0.7) fumata = 0
    suono.musica()
    scena.disegna(ctx, g, effetti)
    cartelli()
    disegnaDito(dt)
    effetti.disegnaSopra(ctx, g.cam.z, schermo)
    if ((salva += dt) > valle.salva_ogni_s) {
      salva = 0
      salvaOra()
    }
    if ((batti += dt) > 0.25) {
      batti = 0
      g.avvisi = g.avvisi.filter((a) => a.fino > g.t)
      cercaDito()
      cambia()
    }
  }
  // Etichette scritte grandi uguali a qualsiasi distanza: prezzi e mezzi.
  const etichetta = (x, y, testo, icona, col = '#fffaf0') => {
    ctx.font = '800 15px Nunito'
    const w = ctx.measureText(testo).width + (icona ? 30 : 0) + 20
    ctx.fillStyle = 'rgba(51,65,63,.25)'
    ctx.beginPath()
    ctx.roundRect(x - w / 2, y - 15 + 2, w, 30, 10)
    ctx.fill()
    ctx.fillStyle = col
    ctx.beginPath()
    ctx.roundRect(x - w / 2, y - 15, w, 30, 10)
    ctx.fill()
    if (icona) copiaSchermo(ctx, icona, x - w / 2 + 20, y, 0.5)
    ctx.fillStyle = '#33413f'
    ctx.textAlign = 'left'
    ctx.textBaseline = 'middle'
    ctx.fillText(testo, x - w / 2 + (icona ? 36 : 10), y + 1)
    ctx.textBaseline = 'alphabetic'
  }
  const cartelli = () => {
    for (const l of scena.cartelli(g.p)) {
      const q = schermo(l.x, l.y)
      etichetta(q.x, q.y, g.lontano ? String(l.prezzo) : l.nome + ' · ' + l.prezzo, scena.S.attrezzi.moneta)
    }
    if (g.trascina && !g.trascina.no && edifici[g.trascina.id].vena) return
    if (g.lontano) return
    for (const m of g.p.mezzi) {
      const d = scena.doveMezzo(g.p, m)
      if (!d?.fermo) continue
      const porta = mezzi[m.id].porta
      const n = M.caricoPronto(g.p, porta).n
      if (!n) continue
      const q = schermo(d.x, d.y - scena.S.mezzi[m.id].h * 0.62)
      etichetta(q.x, q.y - 16, n + '/' + porta, null, n >= porta ? '#ffdb5c' : '#fffaf0')
    }
  }
  function disegnaDito(dt) {
    if (attrezzo && (attrezzo.t += dt) > 0.4) attrezzo = null
    const d = [...dita.values()][0]
    if (d && passata && attrezzo) {
      const s = scena.S.attrezzi[attrezzo.nome] || scena.S.oggetti[attrezzo.nome]
      const colpo = Math.max(0, 1 - attrezzo.t / 0.2)
      ctx.save()
      ctx.translate(d.x + 6, d.y - 46)
      ctx.rotate(attrezzo.nome === 'acqua' ? -0.5 : -colpo * 1.1 + 0.2)
      copiaSchermo(ctx, s, 0, 0, 1)
      ctx.restore()
    } else if (!dita.size && ditoGuida && !g.pannello && !g.carta) {
      const k = (g.t * 0.55) % 1
      const passo = k < 0.75 ? k / 0.75 : 1
      const q = schermo(ditoGuida.x + ditoGuida.lungo * 1.4 * passo, ditoGuida.y)
      const giu = ditoGuida.lungo ? 0 : Math.abs(Math.sin(g.t * 6)) * 8
      ctx.globalAlpha = Math.min(1, (1 - k) * 5) * Math.min(1, k * 8)
      ctx.fillStyle = 'rgba(255,255,255,.55)'
      ctx.beginPath()
      ctx.arc(q.x, q.y, 16, 0, 7)
      ctx.fill()
      copiaSchermo(ctx, scena.S.attrezzi.mano, q.x + 6, q.y + 25 - giu, 1)
      ctx.globalAlpha = 1
    }
  }

  g.avvia = (canvas) => {
    tela = canvas
    ctx = tela.getContext('2d')
    g.dpr = Math.min(aspetto.limiti.densita_massima, window.devicePixelRatio || 1)
    const misura = (primo) => {
      const s = tela.getBoundingClientRect()
      if (!s.width) return
      g.vw = s.width
      g.vh = s.height
      tela.width = Math.round(s.width * g.dpr)
      tela.height = Math.round(s.height * g.dpr)
      if (primo === true) {
        g.cam.z = zoomPronto()
        const [c, r] = V.cella_iniziale
        g.cam.x = c * C - g.vw / 2 / g.cam.z
        g.cam.y = r * C - (g.vh - g.sotto + g.sopra) / 2 / g.cam.z
      }
      tieni()
    }
    if (!scena) {
      scena = creaScena()
      const S = scena.S
      for (const [k, s] of Object.entries({ ...S.oggetti, ...S.attrezzi })) g.figure[k] = figura(s)
      for (const [k, s] of Object.entries(S.edifici)) g.figure['edificio_' + k] = figura(s, true)
      for (const [k, s] of Object.entries(S.mezzi)) g.figure['mezzo_' + k] = figura(s, 'centro')
    }
    misura(true)
    const guarda = new ResizeObserver(misura)
    guarda.observe(tela)
    const nascosta = () => {
      if (document.hidden) {
        salvaOra()
        suono.dormi()
      } else suono.sveglia()
    }
    const ascolti = [[tela, 'pointerdown', giu], [tela, 'pointermove', muovi], [tela, 'pointerup', su], [tela, 'pointercancel', su], [tela, 'wheel', rotella], [document, 'visibilitychange', nascosta], [window, 'pagehide', salvaOra]]
    for (const [chi, che, f] of ascolti) chi.addEventListener(che, f, che === 'wheel' ? { passive: false } : undefined)
    ultimo = performance.now()
    anima = requestAnimationFrame(giro)
    cambia()
    return () => {
      cancelAnimationFrame(anima)
      guarda.disconnect()
      for (const [chi, che, f] of ascolti) chi.removeEventListener(che, f)
    }
  }
  return g
}
