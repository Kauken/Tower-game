// Il direttore: tiene il ciclo, ascolta il dito, trasforma gli eventi della
// valle in effetti e suoni, e avvisa l'interfaccia quando qualcosa cambia.

import aspetto from '../../config/aspetto.json'
import { valle, roba, natura, edifici, ricette, LARGA, ALTA, CELLA as C, indice, colonna, riga } from './config.js'
import * as P from './partita.js'
import * as M from './trasporti.js'
import { servonoOra } from './libro.js'
import { creaScena, W, H } from './disegno.js'
import { creaEffetti } from './effetti.js'
import { creaSuono } from './suono.js'
import { figura } from './sprite.js'
import { copiaSchermo } from './pixel.js'
import * as memoria from './salvataggio.js'

// Da dove esce il fumo, rispetto alla cella in alto a sinistra.
const FUMO = { forno: [48, 54], fonderia: [54, 66], officina: [60, 76], cucina: [-6, 80], distilleria: [6, 60] }
const PASSO = 0.05
const MANO = { tipo: 'mano' }
const FOGLIE = { quercia: ['#5b9a45', '#83b452', '#b4d46e'], pino: ['#2f9a7f', '#4fbb92'], ciliegio: ['#c6708f', '#e3a1b2', '#f7d6da'] }

export function creaGioco() {
  const suono = creaSuono(memoria.leggiSuoni())
  const effetti = creaEffetti()
  const g = {
    p: null, ultime: [], ultimoSeme: null, mano: MANO, cam: { x: 0, y: 0, z: 1 }, vw: 0, vh: 0, dpr: 1, t: 0, ora: { tinta: [255, 255, 255], buio: 0 },
    apertura: 0, avvisi: [], carta: null, pannello: null, suono, novita: [], via: 0, figure: {}, sotto: 170, sopra: 120, scheda: -1, traccia: null, lontano: false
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
  const dita = new Map()
  let pizzico = null
  let premuto = null
  const flusso = {}
  let secchio = 0

  const carica = () => {
    const testo = memoria.leggiValle()
    if (testo) try {
      const r = P.riapri(testo)
      g.via = r.via
      if (r.via > 600 && r.arrivati.length) g.carta = { ritorno: r.arrivati, via: r.via }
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
    if (uguale) uguale.fino = g.t + 2.4
    else {
      g.avvisi.push({ id: Math.random(), testo, icona, fino: g.t + 2.8 })
      if (g.avvisi.length > 2) g.avvisi.shift()
    }
    cambia()
  }

  // ------------------------------------------------------------- la vista
  const largoMinimo = () => Math.max(g.vw / W, (g.vh - g.sotto) / H)
  const zoomPronto = () => Math.max(largoMinimo(), g.vw / (valle.vista.celle_in_larghezza * C))
  const tieni = () => {
    const c = g.cam
    c.z = Math.min(Math.max(valle.vista.zoom_massimo, zoomPronto()), Math.max(largoMinimo(), c.z))
    c.x = Math.max(0, Math.min(W - g.vw / c.z, c.x))
    c.y = Math.max(-g.sopra / c.z, Math.min(H - (g.vh - g.sotto) / c.z, c.y))
  }
  g.guarda = (c, r, s = 0.9, z = zoomPronto()) => {
    viaggio = { t: 0, s, da: { ...g.cam }, z, cx: c * C, cy: r * C }
  }
  // Tutta la valle, o di nuovo vicino: con un dito solo.
  g.veduta = () => {
    suono.fai('tocco')
    const m = mondo(g.vw / 2, (g.sopra + g.vh - g.sotto) / 2)
    const vicino = g.cam.z > (largoMinimo() + zoomPronto()) / 2
    if (vicino) viaggio = { t: 0, s: 0.45, da: { ...g.cam }, z: largoMinimo(), cx: m.x, cy: m.y }
    else g.guarda(m.x / C, m.y / C, 0.45)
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
  const centro = (i) => ({ x: (colonna(i) + 0.5) * C, y: (riga(i) + 0.5) * C })
  const cellaA = (q) => {
    const c = Math.floor(q.x / C)
    const r = Math.floor(q.y / C)
    return c < 0 || r < 0 || c >= LARGA || r >= ALTA ? -1 : indice(c, r)
  }

  // ---------------------------------------------------------------- il dito
  const raggioDi = (gesto, i) => {
    const o = P.cosaIn(g.p, i)
    const A = natura.attrezzi
    if (gesto === 'falcia') return A.falce[P.ha(g.p, 'falce2') ? 1 : 0]
    if (gesto === 'cura') return o?.cresce >= 1 ? A.cesto[P.ha(g.p, 'cesto2') ? 1 : 0] : A.acqua[P.ha(g.p, 'acqua2') ? 1 : 0]
    return 0
  }
  const largo = () => (passata.gesto === 'falcia' || passata.gesto === 'cura' ? 1 : 0)
  // Passa il dito su un punto: prova la cella sotto e quelle che l'attrezzo arriva a toccare.
  const tocca = (q) => {
    const sotto = cellaA(q)
    if (sotto < 0) return
    const c0 = colonna(sotto)
    const r0 = riga(sotto)
    const n = largo()
    for (let r = r0 - n; r <= r0 + n; r++) for (let c = c0 - n; c <= c0 + n; c++) {
      if (c < 0 || r < 0 || c >= LARGA || r >= ALTA) continue
      const i = indice(c, r)
      if (i !== sotto && Math.hypot((c + 0.5) * C - q.x, (r + 0.5) * C - q.y) > raggioDi(passata.gesto, i) * C) continue
      if (passata.gesto === 'servi' || passata.gesto === 'colpisci') {
        const a = P.ancora(g.p, i)
        if (passata.gesto === 'servi') {
          if (passata.serviti.has(a)) continue
          passata.serviti.add(a)
        } else {
          if (g.t < passata.prossimo) continue
          if (P.applica(g.p, 'colpisci', i, g.mano)) passata.prossimo = g.t + natura.colpo_ogni_s
          else if (['albero', 'masso', 'vena'].includes(g.p.celle[i]?.t)) passata.prossimo = g.t + 1.2
          continue
        }
      }
      P.applica(g.p, passata.gesto, i, g.mano)
    }
    ascoltaEventi()
  }

  // Lavorando vicino al bordo la vista scorre da sola: non serve il secondo dito.
  const scorriAlBordo = (dt) => {
    const d = [...dita.values()][0]
    if (!d?.mosso || dita.size !== 1 || !(passata || g.traccia) || passata?.gesto === 'servi' || passata?.gesto === 'colpisci') return
    const B = valle.vista.bordo_px
    const v = (a, min, max) => (a < min + B ? (a - min - B) / B : a > max - B ? (a - max + B) / B : 0)
    const lim = (k) => Math.max(-1, Math.min(1, k)) * valle.vista.bordo_velocita * dt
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
    const q = mondo(d.x, d.y)
    if (g.traccia) segna(q)
    else {
      tocca(q)
      passata.x = q.x
      passata.y = q.y
    }
  }
  // Il giro della mietitrice, cella dopo cella sotto il dito.
  const segna = (q) => {
    const i = cellaA(q)
    const v = g.traccia
    if (i < 0 || v.at(-1) === i || !M.percorribile(g.p, i) || g.p.coperte[i] === 1) return
    if (v.at(-2) === i) return void v.pop()
    if (v.length > 3 && v[0] === i) return
    if (v.includes(i) || v.length >= natura.mietitrice.giro_massimo) return
    const via = v.length ? M.aggira(g.p, v.at(-1), i, v, natura.mietitrice.aggira) : [i]
    if (!via || v.length + via.length > natura.mietitrice.giro_massimo) return
    v.push(...via)
    suono.fai('semina', v.length)
  }
  const lungo = (q0, q1, f) => {
    const passi = Math.max(1, Math.ceil(Math.hypot(q1.x - q0.x, q1.y - q0.y) / (C * 0.3)))
    for (let k = 1; k <= passi; k++) f({ x: q0.x + ((q1.x - q0.x) * k) / passi, y: q0.y + ((q1.y - q0.y) * k) / passi })
  }

  const giu = (e) => {
    suono.sveglia()
    tela.setPointerCapture?.(e.pointerId)
    const d = { x: e.offsetX, y: e.offsetY, x0: e.offsetX, y0: e.offsetY, mosso: false, quando: performance.now() }
    dita.set(e.pointerId, d)
    spinta = { x: 0, y: 0 }
    if (viaggio && g.carta) return
    viaggio = null
    if (dita.size === 2) {
      passata = null
      scorre = null
      premuto = null
      g.traccia = null
      const [a, b] = [...dita.values()]
      pizzico = { d: Math.hypot(a.x - b.x, a.y - b.y), z: g.cam.z, m: mondo((a.x + b.x) / 2, (a.y + b.y) / 2) }
      return
    }
    if (dita.size > 2) return
    const q = mondo(d.x, d.y)
    if (g.p.folletto) {
      const f = scena.doveFolletto(g.p.folletto, g.t)
      if (Math.hypot(f.x - q.x, f.y - q.y) < 34) {
        effetti.spruzzo(f.x, f.y, 22, ['#ffd65c', '#fff', '#ffb3cc'], 'stella', 150, 120)
        P.prendiFolletto(g.p)
        ascoltaEventi(f)
        d.fatto = true
        return
      }
    }
    const i = cellaA(q)
    if (g.mano.tipo === 'giro') {
      g.traccia = []
      g.ultimoPunto = q
      segna(q)
      return
    }
    const modo = ['edificio', 'togli', 'sposta', 'nastro', 'rotta'].includes(g.mano.tipo)
    // Finche' non c'e' la zappa si falcia e basta, da qualunque punto si parta:
    // il primissimo gesto non deve spostare la vista.
    const gesto = i < 0 || modo ? null : P.gestoPer(g.p, i, g.mano) || (!P.ha(g.p, 'zappa') && P.aperta(g.p, i) && (g.p.celle[i]?.t || 'erba') === 'erba' ? 'falcia' : null)
    if (!modo && i >= 0 && P.cosaIn(g.p, i)?.t === 'edificio' && P.aperta(g.p, i)) premuto = { i: P.ancora(g.p, i), t: g.t, d }
    if (gesto && gesto !== 'apri') {
      passata = { gesto, serviti: new Set(), prossimo: 0, n: 0, x: q.x, y: q.y }
      tocca(q)
    } else scorre = { x: g.cam.x, y: g.cam.y, apri: gesto === 'apri' ? i : -1 }
  }
  const muovi = (e) => {
    const d = dita.get(e.pointerId)
    if (!d) return
    const prima = { x: d.x, y: d.y }
    d.x = e.offsetX
    d.y = e.offsetY
    if (Math.hypot(d.x - d.x0, d.y - d.y0) > valle.vista.trascina_px) {
      d.mosso = true
      premuto = null
    }
    if (pizzico && dita.size >= 2) {
      const [a, b] = [...dita.values()]
      g.cam.z = (pizzico.z * Math.hypot(a.x - b.x, a.y - b.y)) / pizzico.d
      g.cam.z = Math.min(Math.max(valle.vista.zoom_massimo, zoomPronto()), Math.max(largoMinimo(), g.cam.z))
      g.cam.x = pizzico.m.x - (a.x + b.x) / 2 / g.cam.z
      g.cam.y = pizzico.m.y - (a.y + b.y) / 2 / g.cam.z
      tieni()
    } else if (g.traccia) {
      const q = mondo(d.x, d.y)
      lungo(g.ultimoPunto, q, segna)
      g.ultimoPunto = q
    } else if (passata) {
      const q = mondo(d.x, d.y)
      lungo({ x: passata.x, y: passata.y }, q, tocca)
      passata.x = q.x
      passata.y = q.y
    } else if (scorre && d.mosso) {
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
    if (g.traccia && !dita.size) {
      const v = g.traccia
      g.traccia = null
      if (v.length < 3) g.avvisa('Troppo corto: trascina il dito sui campi')
      else {
        M.daiGiro(g.p, g.mano.i, v)
        suono.fai('costruito')
        g.avvisa(M.giroChiuso(v) ? 'Giro chiuso di ' + v.length + ' celle' : 'Percorso di ' + v.length + ' celle, avanti e indietro')
        g.mano = MANO
      }
      return cambia()
    }
    if (!d || d.fatto) return
    if (passata?.niente >= 0 && !d.mosso) g.apriScheda(passata.niente)
    if (scorre && !d.mosso && !dita.size) tocco(mondo(d.x, d.y), scorre.apri)
    if (performance.now() - d.quando > 90) spinta = { x: 0, y: 0 }
    if (!dita.size) passata = scorre = null
    cambia()
  }
  // Tenere il dito su una costruzione ne apre la scheda.
  const controllaPremuto = () => {
    if (!premuto || g.t - premuto.t < valle.vista.tieni_premuto_s) return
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
  // Un tocco secco: posare, togliere, collegare, aprire.
  const tocco = (q, apri) => {
    const i = cellaA(q)
    if (i < 0) return
    if (g.mano.tipo === 'edificio') {
      const no = P.divieto(g.p, g.mano.id)
      const posto = P.postoVicino(g.p, g.mano.id, q.x / C, q.y / C)
      if (no) g.avvisa(no)
      else if (posto < 0) g.avvisa(!P.aperta(g.p, i) ? 'Qui dormono ancora le nuvole' : edifici[g.mano.id].riva ? 'La ruota va attaccata al ruscello' : 'Qui non ci sta: tocca vicino ai pallini')
      else {
        P.costruisci(g.p, g.mano.id, posto)
        ascoltaEventi()
        if (P.divieto(g.p, g.mano.id)) g.mano = MANO
        return
      }
      suono.fai('no')
    } else if (g.mano.tipo === 'sposta') {
      const o = g.p.celle[g.mano.i]
      const posto = P.postoVicino(g.p, o.id, q.x / C, q.y / C, g.mano.i)
      if (posto < 0) {
        suono.fai('no')
        return g.avvisa('Qui non ci sta: tocca vicino ai pallini')
      }
      const perso = g.p.nastri.some((n) => n.da === g.mano.i || n.a === g.mano.i)
      P.sposta(g.p, g.mano.i, posto)
      if (perso) g.avvisa('I nastri attaccati sono tornati nel paniere', 'nastro')
      g.mano = MANO
      ascoltaEventi()
    } else if (g.mano.tipo === 'nastro') toccoNastro(i)
    else if (g.mano.tipo === 'rotta') {
      const a = P.ancora(g.p, i)
      const o = g.p.celle[a]
      if (a === g.mano.i) g.prendi(g.mano)
      else if (!M.tappabile(o)) g.avvisa('Tocca le macchine da servire, in ordine')
      else {
        const no = M.cambiaTappa(g.p, g.mano.i, a)
        if (no) g.avvisa(no)
        suono.fai(no ? 'no' : 'servi')
      }
      cambia()
    } else if (g.mano.tipo === 'togli') {
      if (P.cosaIn(g.p, i)?.t === 'edificio') P.smonta(g.p, i)
      else g.avvisa('Tocca una costruzione per riprenderla')
      ascoltaEventi()
    } else if (apri >= 0) {
      const o = P.cosaIn(g.p, apri)
      const a = P.ancora(g.p, apri)
      scena.scuoti(a, 0.5)
      suono.fai('tocco')
      if (o.t === 'grande') g.apri('traguardi')
      else if (o.id === 'banco') g.apri('banco')
      else if (o.id) g.apriScheda(a)
    } else if (!P.aperta(g.p, i)) g.avvisa('Qui dormono ancora le nuvole')
  }
  // Primo tocco: da dove parte. Secondo: dove arriva. Toccare un nastro lo toglie.
  const toccoNastro = (i) => {
    const a = P.ancora(g.p, i)
    const o = g.p.celle[a]
    if (g.mano.da === undefined) {
      if (g.p.coperte[i] === 1) {
        M.togliNastri(g.p, (n) => n.via.includes(i))
        suono.fai('cade')
        g.avvisa('Nastro tolto: i pezzi tornano nel paniere', 'nastro')
      } else if (M.nodo(o)) {
        g.mano = { tipo: 'nastro', da: a }
        scena.scuoti(a, 0.5)
        suono.fai('tocco')
      } else g.avvisa('Tocca la macchina da cui parte la roba')
    } else if (a === g.mano.da) g.mano = { tipo: 'nastro' }
    else {
      const no = M.nodo(o) ? M.posaNastro(g.p, g.mano.da, a) : 'Tocca la macchina dove deve arrivare'
      if (no) {
        g.avvisa(no)
        suono.fai('no')
      } else g.mano = { tipo: 'nastro' }
      ascoltaEventi()
    }
    cambia()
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
  const metaPaniere = () => ({ x: g.vw / 2, y: g.sopra - 22 })
  const vola = (id, i, n, da) => {
    const q = da || (i == null ? null : centro(i))
    const s = q ? schermo(q.x, q.y) : { x: g.vw / 2, y: g.vh * 0.6 }
    for (let k = 0; k < Math.min(3, n); k++) effetti.vola(scena.S.oggetti[id], s.x, s.y, metaPaniere, k * 0.06, k ? null : () => suono.fai('preso'))
  }
  const usa = (nome) => {
    attrezzo = { nome, t: 0 }
  }
  let ultimaGoccia = 0
  function ascoltaEventi(da) {
    const p = g.p
    if (!p.eventi.length) return
    const eventi = p.eventi.splice(0)
    for (const e of eventi) {
      const q = e.i == null ? null : centro(e.i)
      if (e.tipo === 'preso' || e.tipo === 'arrivato') {
        const v = (flusso[e.id] ||= new Array(12).fill(0))
        v[secchio] += e.n
        if (!g.ultime.includes(e.id)) g.ultime = [e.id, ...g.ultime].slice(0, 12)
      }
      if (e.tipo === 'preso') vola(e.id, e.i, e.n, da)
      else if (e.tipo === 'falciato' && e.muto) {
        scena.nasce(e.i)
        effetti.spruzzo(q.x, q.y + 6, 4, ['#579645', '#83b452'], 'foglia', 90)
      } else if (e.tipo === 'mietuto') {
        scena.nasce(e.i)
        effetti.spruzzo(q.x, q.y, 4, ['#fff3c4', '#e8b34a', '#83b452'], 'stella', 90)
      } else if (e.tipo === 'colto') {
        scena.scuoti(e.i)
        effetti.spruzzo(q.x, q.y - 16, e.muto ? 5 : 10, ['#a4e6ea', '#f0ffff', '#5fb8d6'], 'stella', 130)
        if (!e.muto) {
          usa('piccone')
          if (passata) passata.n++
          suono.fai('cristallo', passata?.n || 0)
        }
      } else if (e.tipo === 'consegna_volo') effetti.anello(q.x + C / 2, q.y + C / 2, 40, '#7ff0e0')
      else if (e.tipo === 'nastro') {
        suono.fai('costruito')
        for (const i of e.via) effetti.spruzzo(centro(i).x, centro(i).y + 8, 4, ['#eab160', '#5a4a42', '#fff'], 'tondo', 90)
      } else if (e.tipo === 'falciato') {
        usa('falce')
        suono.fai('falcia')
        scena.nasce(e.i)
        effetti.spruzzo(q.x, q.y + 6, 7, ['#579645', '#83b452', '#b4d46e'], 'foglia', 120)
      } else if (e.tipo === 'colpo') {
        usa(e.su === 'albero' ? 'ascia' : 'piccone')
        suono.fai(e.su === 'albero' ? 'legno' : 'pietra')
        scena.scuoti(e.i)
        if (e.su === 'albero') {
          effetti.spruzzo(q.x, q.y - 34, 5, FOGLIE[e.specie], 'foglia', 60, 90)
          effetti.spruzzo(q.x, q.y + 8, 3, ['#f3c98f', '#c98d5a'], 'tondo', 90)
        } else effetti.spruzzo(q.x, q.y, 6, e.specie === 'vena_argilla' ? ['#f3b489', '#d98a62'] : ['#cdd5e4', '#a3adc4', '#fff'], 'tondo', 120)
      } else if (e.tipo === 'caduto') {
        if (!e.piano) suono.fai('cade')
        if (e.su === 'albero') {
          scena.cade(e.i, e.specie)
          effetti.spruzzo(q.x, q.y - 20, 18, FOGLIE[e.specie], 'foglia', 130, 120)
        } else effetti.spruzzo(q.x, q.y, 14, ['#cdd5e4', '#a3adc4'], 'tondo', 150)
      } else if (e.tipo === 'zappato') {
        usa('zappa')
        suono.fai('zappa')
        scena.nasce(e.i)
        effetti.spruzzo(q.x, q.y + 6, 6, ['#a56b43', '#d29a68'], 'tondo', 90)
      } else if (e.tipo === 'seminato') {
        usa(g.mano.tipo === 'ghianda' ? 'ghianda' : g.mano.id || 'cesto')
        if (passata) passata.n++
        suono.fai('semina', passata?.n || 0)
        scena.nasce(e.i)
        effetti.spruzzo(q.x, q.y, 3, ['#f0d999', '#d29a68'], 'tondo', 60)
      } else if (e.tipo === 'bagnato') {
        usa('acqua')
        suono.fai('acqua')
        scena.scuoti(e.i, 0.5)
        effetti.spruzzo(q.x, q.y - 14, 8, ['#7fd4f5', '#bff0ff', '#3fb4ee'], 'tondo', 90, 340)
      } else if (e.tipo === 'spruzzo') {
        if (g.t - ultimaGoccia > 0.5) {
          ultimaGoccia = g.t
          suono.fai('acqua')
        }
        const s = centro(e.su)
        effetti.spruzzo(s.x, s.y - 12, 6, ['#7fd4f5', '#bff0ff'], 'tondo', 70, 300)
      } else if (e.tipo === 'raccolto') {
        usa('cesto')
        scena.nasce(e.i)
        effetti.spruzzo(q.x, q.y, 5, ['#fff3c4', '#ffd65c', '#8fdc62'], 'stella', 100)
        if (passata) {
          passata.n++
          suono.fai('raccolto', passata.n)
          if (passata.n % natura.passata.ogni === 0) P.premioPassata(p, e.id, e.i)
        }
      } else if (e.tipo === 'avanzo') g.avvisa('Paniere pieno: queste ' + roba[e.id].nome.toLowerCase() + ' si perdono', e.id)
      else if (e.tipo === 'passata') {
        suono.fai('passata')
        effetti.scrivi(q.x, q.y, '+1!', '#ffe066', true)
        effetti.anello(q.x, q.y, 50, '#ffe066')
      } else if (e.tipo === 'pieno') {
        if (passata) passata.prossimo = g.t + 1.5
        g.avvisa('Paniere pieno: ' + roba[e.id].nome.toLowerCase(), e.id)
      } else if (e.tipo === 'nota') {
        if (passata?.gesto === 'servi') {
          passata.niente = P.ancora(p, e.i)
          continue
        }
        g.avvisa(e.testo)
        suono.fai('no')
        scena.scuoti(P.ancora(p, e.i), 0.4)
      } else if (e.tipo === 'versato') {
        if (passata) passata.niente = -1
        suono.fai('servi')
        scena.scuoti(e.i, 0.6)
        effetti.scrivi((colonna(e.i) + 1) * C, (riga(e.i) + 1) * C, '-' + e.n, '#fff')
      } else if (e.tipo === 'costruito') {
        suono.fai('costruito')
        scena.nasce(e.i)
        const l = edifici[e.id].lato / 2
        effetti.spruzzo((colonna(e.i) + l) * C, (riga(e.i) + l * 2) * C, 20, ['#fff', '#f0d999', '#ffd65c'], 'tondo', 170, 180)
      } else if (e.tipo === 'smontato') suono.fai('cade')
      else if (e.tipo === 'fabbricato') suono.fai('fabbrica')
      else if (e.tipo === 'consegnato') suono.fai('dono')
      else if (e.tipo === 'regalo') {
        suono.fai('passata')
        g.avvisa('Una luce del bosco ti lascia ' + e.n + ' ' + roba[e.id].nome.toLowerCase(), e.id)
      } else if (e.tipo === 'traguardo' || e.tipo === 'era') festeggia(e)
      if (e.tipo === 'prodotto' && FUMO[p.celle[e.i]?.id]) effetti.fumo(q.x + FUMO[p.celle[e.i].id][0], q.y - FUMO[p.celle[e.i].id][1])
    }
    cambia()
  }
  function festeggia({ tipo, traguardo }) {
    g.pannello = null
    g.novita.push(...traguardo.sblocca)
    const i = g.p.celle.findIndex((o) => o?.t === 'grande')
    const x = colonna(i) + 1.5
    const y = riga(i) + 1.5
    const q0 = schermo(x * C, y * C)
    if (tipo === 'era' || q0.x < 60 || q0.x > g.vw - 60 || q0.y < g.sopra || q0.y > g.vh - g.sotto) g.guarda(x, y, 0.7)
    suono.fai(tipo)
    scena.scuoti(i)
    const pioggia = (n) => {
      for (let k = 0; k < n; k++) effetti.granello((x + (Math.random() - 0.5) * 7) * C, (y - 3.4 + Math.random() * 1.5) * C, { vx: (Math.random() - 0.5) * 60, vy: 30 + Math.random() * 60, peso: 16, s: 2.6, r: 3 + Math.random() * 2, col: ['#ff8fb0', '#ffd65c', '#8fdc62', '#8fd8ff', '#fff'][k % 5], forma: 'foglia', freno: 0.3 })
    }
    pioggia(70)
    for (const r of [60, 110, 170]) effetti.anello(x * C, (y - 1) * C, r, '#fff3c4')
    if (tipo === 'era') {
      // all'ultimo risveglio non si apre una terra: si guarda tutta la valle
      const terra = valle.regioni.find((z) => z.era === g.p.era) || { fino_riga: ALTA - 1 }
      const inizio = g.p.era > valle.regioni.length ? -1 : valle.regioni.filter((z) => z.fino_riga < terra.fino_riga).at(-1)?.fino_riga ?? -1
      g.apertura = g.p.era > valle.regioni.length ? 0 : 1
      g.ferma = 1.5
      setTimeout(() => {
        pioggia(70)
        g.guarda(LARGA / 2, (inizio + 1 + terra.fino_riga) / 2, 1.6, largoMinimo() * 1.15)
      }, 1300)
      setTimeout(() => {
        g.carta = { traguardo, era: g.p.era }
        cambia()
      }, 4200)
    } else setTimeout(() => {
      g.carta = { traguardo }
      cambia()
    }, 900)
    salvaOra()
  }

  // ------------------------------------------------- comandi per l'interfaccia
  g.prendi = (mano) => {
    suono.sveglia()
    suono.fai('tocco')
    const uguale = g.mano.tipo === mano.tipo && g.mano.id === mano.id && g.mano.i === mano.i
    g.mano = uguale ? MANO : mano
    g.novita = g.novita.filter((x) => x !== mano.id && x !== mano.tipo)
    if (mano.id && mano.tipo === 'seme') g.ultimoSeme = mano.id
    g.pannello = null
    cambia()
  }
  g.apri = (nome) => {
    suono.sveglia()
    g.pannello = nome
    cambia()
  }
  g.chiudi = () => {
    suono.fai('tocco')
    g.pannello = null
    g.carta = null
    cambia()
  }
  g.consegna = (id) => {
    if (!P.consegna(g.p, id)) {
      suono.fai('no')
      g.avvisa('Non hai ancora niente di quello che serve')
    }
    ascoltaEventi()
  }
  g.fabbrica = (id) => {
    const fatto = P.fabbrica(g.p, id)
    if (!fatto) g.avvisa(P.bastano(g.p, ricette[id].dentro) ? 'Paniere pieno: ' + roba[id].nome.toLowerCase() : 'Ti manca il materiale')
    ascoltaEventi()
    return fatto
  }
  g.smonta = (i) => {
    if (P.smonta(g.p, i)) g.pannello = null
    ascoltaEventi()
    cambia()
  }
  g.scegliLavoro = (i, id) => {
    P.scegliLavoro(g.p, i, id)
    suono.fai('servi')
    ascoltaEventi()
    cambia()
  }
  g.staccaNastri = (i) => {
    M.togliNastri(g.p, (n) => n.da === i || n.a === i)
    suono.fai('cade')
    cambia()
  }
  g.ferma = (i) => {
    g.p.celle[i].ferma = !g.p.celle[i].ferma
    suono.fai('tocco')
    cambia()
  }
  // Quante ne sono entrate nel paniere nell'ultimo minuto.
  g.alMinuto = (id) => (flusso[id] ? flusso[id].reduce((a, b) => a + b, 0) : 0)
  // Le caselle in alto: prima quello che serve ai traguardi, poi le ultime prese.
  g.inVista = (n) => {
    const servono = servonoOra(g.p)
    const tutte = Object.keys(roba).filter((id) => g.p.visti.includes(id))
    const v = tutte.filter((id) => servono.has(id)).slice(0, n)
    for (const id of g.ultime) if (v.length < n && !v.includes(id) && tutte.includes(id)) v.push(id)
    for (const id of tutte) if (v.length < n && !v.includes(id)) v.push(id)
    return Object.keys(roba).filter((id) => v.includes(id))
  }
  g.cambiaSuono = (quale) => {
    suono.scelte[quale] = !suono.scelte[quale]
    memoria.scriviSuoni(suono.scelte)
    cambia()
  }
  g.ricomincia = () => {
    memoria.togliValle()
    g.p = P.creaPartita()
    g.mano = MANO
    g.pannello = g.carta = null
    g.novita = []
    g.guarda(...valle.vista.cella_iniziale)
    cambia()
  }
  const salvaOra = () => memoria.scriviValle(P.impacchetta(g.p))

  // Un consiglio per ogni cosa nuova, finche' non l'hai usata una volta.
  const primaVolta = (p) => {
    const c = {}
    for (const o of p.celle) if (o?.t === 'edificio') (c[o.id] ||= []).push(o)
    const nuovo = (id) => P.ha(p, id) && !c[id] && P.bastano(p, edifici[id].costo)
    if (nuovo('ruota')) return { testo: 'La ruota ad acqua fa girare le macchine. Va in riva al ruscello.', dove: 'costruisci' }
    if (nuovo('trivella')) return { testo: 'Posa la trivella accanto al rame, sulle colline in alto.', dove: 'costruisci' }
    if (c.officina?.some((o) => !o.fa)) return { testo: 'Tocca l\'officina e scegli cosa deve fabbricare.' }
    if (c.rimessa?.some((o) => !o.giro)) return { testo: 'La mietitrice aspetta: toccala e disegna il suo giro.' }
    if (c.attracco?.some((o) => !o.tappe?.length)) return { testo: 'Tocca il dirigibile e scegli le sue tappe.' }
    if (P.ha(p, 'nastro') && !p.nastri.length) return P.quanti(p, 'nastro') ? { testo: 'Prendi i nastri e collega una macchina alla dispensa.', dove: 'nastro' } : { testo: 'I nastri si fanno al banco, con lingotti e corda.' }
    if (p.era === 4 && !p.visti.includes('cristallo')) return { testo: 'Nel bosco in alto, passa il dito sui cristalli.', dito: 'cristallo' }
    return null
  }

  // Che cosa conviene fare adesso, per chi e' alle prime armi.
  g.consiglio = () => {
    const p = g.p
    const campi = p.celle.filter((o) => o?.t === 'campo')
    const t = P.attivi(p)[0]
    const pronto = t && Object.entries(t.vuole).every(([id, n]) => P.consegnato(p, t, id) + P.quanti(p, id) >= n)
    if (pronto) return { testo: 'Hai tutto! Tocca il traguardo in alto.', dove: 'traguardo' }
    if (!P.ha(p, 'zappa')) return { testo: 'Tieni giù il dito e striscia sull\'erba alta.', dito: 'erba' }
    if (p.raccolti >= 4 && p.fatti.includes('orto')) {
      if (P.ha(p, 'banco') && !p.celle.some((o) => o?.id === 'banco')) return P.bastano(p, edifici.banco.costo) ? { testo: 'Apri Costruisci e posa il banco da lavoro.', dove: 'costruisci' } : { testo: 'Per il banco servono legno e pietra: tieni il dito su un albero.', dito: 'albero' }
      if (P.quanti(p, 'ghianda') > 5 && !p.piantato) return { testo: 'Le ghiande si ripiantano: prendile in basso e tocca il prato.', dove: 'ghianda' }
      return g.mano.tipo === 'mano' ? primaVolta(p) : null
    }
    if (campi.some((o) => o.seme && o.cresce >= 1)) return { testo: 'Mature! Striscia per raccoglierle tutte.', dito: 'maturo' }
    if (campi.some((o) => o.seme && P.assetato(o))) return { testo: 'Hanno sete: striscia sui germogli.', dito: 'sete' }
    if (campi.length < 5) return g.mano.tipo === 'zappa' ? { testo: 'Striscia sul prato: ogni passata apre un solco.', dito: 'prato' } : { testo: 'Prendi la zappa, qui in basso.', dove: 'zappa' }
    if (campi.some((o) => !o.seme)) return g.mano.tipo === 'seme' ? { testo: 'Striscia sulla terra smossa per seminare.', dito: 'vuoto' } : { testo: 'Ora prendi i semi di rapa.', dove: 'rapa' }
    return { testo: 'Crescono da sole. Intanto tieni il dito su un albero o su un sasso.', dito: 'albero' }
  }
  const PROVE = {
    erba: (o) => o?.t === 'erba' && o.alta,
    albero: (o) => o?.t === 'albero' && o.cresce >= 1,
    maturo: (o) => o?.t === 'campo' && o.seme && o.cresce >= 1,
    sete: (o) => o?.t === 'campo' && o.seme && P.assetato(o),
    vuoto: (o) => o?.t === 'campo' && !o.seme,
    cristallo: (o) => o?.t === 'cristallo' && o.carica >= 1,
    prato: (o, i) => !o && !P.acqua(i)
  }
  let ditoGuida = null
  const cercaDito = () => {
    const c = g.consiglio()
    g.suggerimento = c
    ditoGuida = null
    if (!c?.dito || dita.size) return
    const m = mondo(g.vw / 2, (g.sopra + g.vh - g.sotto) / 2)
    let d0 = 1e9
    g.p.celle.forEach((o, i) => {
      if (!PROVE[c.dito](o, i) || !P.aperta(g.p, i)) return
      const q = centro(i)
      const fila = colonna(i) < LARGA - 1 && PROVE[c.dito](g.p.celle[i + 1], i + 1) ? 0 : 120
      // il dito non indica una cella nascosta dietro a qualcosa di alto
      for (const lato of [0, 1]) for (const sotto of [1, 2, 3]) if ((sotto < 3 ? ['grande', 'albero', 'casa', 'edificio'] : ['grande', 'casa']).includes(P.cosaIn(g.p, i + lato + sotto * LARGA)?.t)) return
      const d = Math.hypot(q.x - m.x, q.y - m.y) + fila
      if (d < d0) {
        d0 = d
        ditoGuida = { x: q.x, y: q.y, lungo: c.dito === 'albero' ? 0 : fila ? 14 : C }
      }
    })
  }

  // ----------------------------------------------------------------- il ciclo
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
    if (g.apertura > 0) {
      if (g.ferma > 0) g.ferma -= dt
      else g.apertura = Math.max(0, g.apertura - dt / 2.6)
    }
    muoviVista(dt)
    scena.avanza(dt)
    effetti.avanza(dt)
    if (Math.random() < dt * 1.6) {
      const i = g.p.celle.findIndex((o) => o?.t === 'casa')
      effetti.fumo((colonna(i) + 1.52) * C, (riga(i) + 0.05) * C)
    }
    if (Math.random() < dt * 1.4) g.p.celle.forEach((o, i) => o?.id === 'caldaia' && effetti.fumo((colonna(i) + 1.55) * C, (riga(i) - 0.95) * C))
    if (Math.random() < dt * 1.2) effetti.granello(g.cam.x + Math.random() * (g.vw / g.cam.z), g.cam.y - 10, { vx: 14 + Math.random() * 22, vy: 24 + Math.random() * 18, s: 9, r: 2.6, col: Math.random() < 0.6 ? '#e3a1b2' : '#f7f0e0', forma: 'foglia' })
    g.ora = scena.ora(g.p.tempo)
    suono.musica(g.ora.buio > 0.5)
    scena.disegna(ctx, g, effetti)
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
      const s = Math.floor(g.t / 5) % 12
      if (s !== secchio) {
        secchio = s
        for (const v of Object.values(flusso)) v[s] = 0
      }
      cambia()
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
      copiaSchermo(ctx, s, 0, 0, 1.15)
      ctx.restore()
    } else if (!dita.size && ditoGuida && !g.pannello && !g.carta) {
      const k = (g.t * 0.55) % 1
      const passo = k < 0.75 ? k / 0.75 : 1
      const q = schermo(ditoGuida.x + ditoGuida.lungo * 1.4 * passo, ditoGuida.y)
      const giu = ditoGuida.lungo ? 0 : Math.abs(Math.sin(g.t * 6)) * 8
      ctx.globalAlpha = Math.min(1, (1 - k) * 5) * Math.min(1, k * 8)
      ctx.fillStyle = 'rgba(255,255,255,.6)'
      ctx.fillRect(q.x - 9, q.y - 15, 18, 30)
      ctx.fillRect(q.x - 15, q.y - 9, 30, 18)
      copiaSchermo(ctx, scena.S.attrezzi.mano, q.x + 6, q.y + 27 - giu, 1.15)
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
        const [c, r] = valle.vista.cella_iniziale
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
      g.figure.grande = [0, 1, 2, 3, 4].map((k) => figura(S.grande[k], true))
    }
    misura(true)
    const guarda = new ResizeObserver(misura)
    guarda.observe(tela)
    tela.addEventListener('pointerdown', giu)
    tela.addEventListener('pointermove', muovi)
    tela.addEventListener('pointerup', su)
    tela.addEventListener('pointercancel', su)
    tela.addEventListener('wheel', rotella, { passive: false })
    const nascosta = () => {
      if (document.hidden) {
        salvaOra()
        suono.dormi()
      } else suono.sveglia()
    }
    document.addEventListener('visibilitychange', nascosta)
    window.addEventListener('pagehide', salvaOra)
    ultimo = performance.now()
    anima = requestAnimationFrame(giro)
    cambia()
    return () => {
      cancelAnimationFrame(anima)
      guarda.disconnect()
      tela.removeEventListener('pointerdown', giu)
      tela.removeEventListener('pointermove', muovi)
      tela.removeEventListener('pointerup', su)
      tela.removeEventListener('pointercancel', su)
      tela.removeEventListener('wheel', rotella)
      document.removeEventListener('visibilitychange', nascosta)
      window.removeEventListener('pagehide', salvaOra)
    }
  }
  return g
}
