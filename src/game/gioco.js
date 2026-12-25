// Il direttore: tiene il ciclo, ascolta il dito, trasforma gli eventi della
// valle in effetti e suoni, e avvisa l'interfaccia quando qualcosa cambia.

import aspetto from '../../config/aspetto.json'
import { valle, roba, natura, edifici, animali, persone, mezzi, LARGA, ALTA, CELLA as C, indice, colonna, riga } from './config.js'
import * as P from './partita.js'
import * as A from './animali.js'
import * as G from './persone.js'
import * as M from './mercato.js'
import { creaScena, W, H } from './disegno.js'
import { creaEffetti } from './effetti.js'
import { creaSuono } from './suono.js'
import { figura } from './sprite.js'
import { copiaSchermo } from './pixel.js'
import { creaGuida } from './guida.js'
import * as memoria from './salvataggio.js'

const PASSO = 0.05
const MANO = { tipo: 'mano' }
const FOGLIE = ['#4a9450', '#78b85c', '#5da27a']
const V = valle.vista

export function creaGioco() {
  const suono = creaSuono(memoria.leggiSuoni())
  const effetti = creaEffetti()
  const g = {
    p: null, mano: MANO, cam: { x: 0, y: 0, z: 1 }, vw: 0, vh: 0, dpr: 1, t: 0, avvisi: [], carta: null, festa: null, pannello: null, suono, novita: [],
    figure: {}, sotto: 104, sopra: 130, scheda: -1, lotto: null, trascina: null, ultime: [], sacca: false, lontano: false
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

  const nuova = () => {
    g.carta = { capitolo: 1 }
    return P.creaPartita()
  }
  const carica = () => {
    const testo = memoria.leggiValle()
    if (testo) try {
      const r = P.riapri(testo)
      if (r.via > 300 && r.monete > 0) g.carta = { ritorno: true, via: r.via, monete: Math.round(r.monete), pezzi: r.pezzi }
      return r.p
    } catch (e) {
      memoria.mettiDaParte(testo)
    }
    return nuova()
  }
  g.p = carica()
  const cambia = () => ascolta()
  g.ridisegna = cambia
  g.collega = (f) => {
    ascolta = f
  }
  g.avvisa = (testo, icona) => {
    const uguale = g.avvisi.find((a) => a.testo === testo)
    if (uguale) uguale.fino = g.t + 2.6
    else g.avvisi = [{ id: Math.random(), testo, icona, fino: g.t + 3.4 }]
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
    const o = g.p.celle[i]
    return { x: (colonna(i) + (o?.w || 1) / 2) * C, y: (riga(i) + (o?.h || 1) / 2) * C }
  }
  const cellaA = (q) => {
    const c = Math.floor(q.x / C)
    const r = Math.floor(q.y / C)
    return c < 0 || r < 0 || c >= LARGA || r >= ALTA ? -1 : indice(c, r)
  }

  // ---------------------------------------------------------------- il dito
  const celleVicine = (q, largo, f) => {
    const n = Math.ceil(largo)
    const [cc, rr] = [Math.floor(q.x / C), Math.floor(q.y / C)]
    for (let r = rr - n; r <= rr + n; r++) for (let c = cc - n; c <= cc + n; c++) {
      if (c < 0 || r < 0 || c >= LARGA || r >= ALTA) continue
      if ((c !== cc || r !== rr) && Math.hypot((c + 0.5) * C - q.x, (r + 0.5) * C - q.y) > largo * C) continue
      f(indice(c, r))
    }
  }
  // Una volta sola per passata su ogni cosa: cosi' un dito fermo non ripete.
  const unaVolta = (k, f) => {
    if (passata.viste.has(k)) return
    if (f()) {
      passata.fatto = true
      passata.viste.add(k)
    }
  }
  const GESTI = {
    campo: (q) => celleVicine(q, natura.mani.raggio, (i) => P.zollaIn(g.p, i) && unaVolta(i, () => P.lavoraZolla(g.p, i, g.mano.tipo === 'sacca' ? g.mano : null))),
    cogli: (q) => celleVicine(q, 0.9, (i) => P.carico(g.p.celle[i]) && unaVolta(i, () => P.cogli(g.p, i))),
    pianta: (q) => celleVicine(q, 0, (i) => unaVolta(i, () => P.pianta(g.p, i, g.mano.id))),
    servi: (q) => {
      const i = cellaA(q)
      const a = i < 0 ? -1 : P.ancora(g.p, i)
      const o = g.p.celle[a]
      if (o?.t === 'edificio' && !passata.viste.has(a) && !['casa', 'campo', 'pascolo', 'pozzo'].includes(o.id)) {
        passata.viste.add(a)
        if (P.servi(g.p, a)) passata.fatto = true
      }
    },
    spargi: (q) => {
      const [x, y] = [q.x / C, q.y / C]
      if (passata.ultimo && Math.hypot(x - passata.ultimo[0], y - passata.ultimo[1]) < natura.mani.spargi_ogni_celle) return
      passata.ultimo = [x, y]
      if (A.spargi(g.p, x, y)) passata.fatto = true
    },
    colpisci: (q) => {
      if (g.t < passata.prossimo) return
      const i = cellaA(q)
      if (P.colpisci(g.p, i)) {
        passata.fatto = true
        passata.prossimo = g.t + natura.mani.colpo_ogni_s
      } else passata.prossimo = g.t + 0.3
    },
    mungi: (q) => {
      if (g.t < passata.prossimo) return
      if (!passata.b?.pronto) passata.b = A.bestiaIn(g.p, q.x / C, q.y / C)
      if (!passata.b?.pronto) return
      if (A.raccogli(g.p, passata.b)) passata.fatto = true
      passata.prossimo = g.t + natura.mani.colpo_ogni_s
    },
    guida: (q) => {
      if (dita.values().next().value?.mosso) passata.fatto = A.guida(g.p, passata.b, q.x / C, q.y / C + 0.3)
    }
  }
  const tocca = (q) => {
    GESTI[passata.gesto](q)
    ascoltaEventi()
  }
  const lungo = (q0, q1, f) => {
    const passi = Math.max(1, Math.ceil(Math.hypot(q1.x - q0.x, q1.y - q0.y) / (C * 0.3)))
    for (let k = 1; k <= passi; k++) f({ x: q0.x + ((q1.x - q0.x) * k) / passi, y: q0.y + ((q1.y - q0.y) * k) / passi })
  }
  // Lavorando vicino al bordo la vista scorre da sola: non serve il secondo dito.
  const scorriAlBordo = (dt) => {
    const d = [...dita.values()][0]
    if (!d?.mosso || dita.size !== 1 || !(passata || d.posa) || !['campo', 'pianta', 'spargi', 'guida', undefined].includes(passata?.gesto)) return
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
    if (d.posa) porta(q)
    else if (passata) {
      lungo({ x: passata.x, y: passata.y }, q, tocca)
      passata.x = q.x
      passata.y = q.y
    }
  }

  // --- costruire: la costruzione sta un po' sopra al dito, cosi' si vede
  const cosaPosa = () => (g.mano.tipo === 'edificio' ? g.mano.id : g.p.celle[g.mano.i].id)
  const porta = (q) => {
    const id = cosaPosa()
    const { w, h } = edifici[id]
    const x = q.x / C
    const y = q.y / C - h / 2 - 0.6
    const tranne = g.mano.tipo === 'sposta' ? g.mano.i : -1
    const c = Math.max(0, Math.min(LARGA - w, Math.round(x - w / 2)))
    const r = Math.max(0, Math.min(ALTA - h, Math.round(y - h / 2)))
    const no = P.nonCiSta(g.p, id, c, r, tranne)
    // se non ci sta per un soffio, si aggiusta da sola di una cella
    const vicino = no ? P.postoVicino(g.p, id, x, y, tranne, 1.05) : -1
    g.trascina = vicino >= 0 ? { id, i: vicino, no: null } : { id, i: indice(c, r), no }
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
      // i campi si posano in fila, il resto di solito uno alla volta
      if (id !== 'campo' || P.divieto(g.p, id)) g.smetti()
      else g.trascina = null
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
      for (const x of dita.values()) x.posa = null
      passata = scorre = premuto = null
      const [a, b] = [...dita.values()]
      pizzico = { d: Math.hypot(a.x - b.x, a.y - b.y), z: g.cam.z, m: mondo((a.x + b.x) / 2, (a.y + b.y) / 2) }
      return
    }
    if (dita.size > 2) return
    g.sacca = false
    const q = mondo(d.x, d.y)
    if (g.mano.tipo === 'edificio' || g.mano.tipo === 'sposta') {
      d.posa = true
      return porta(q)
    }
    const i = cellaA(q)
    const o = i < 0 ? null : P.cosaIn(g.p, i)
    const che = i < 0 ? null : P.gestoPer(g.p, q.x / C, q.y / C, g.mano)
    if (o?.t === 'edificio' && P.aperta(g.p, i)) premuto = { i: P.ancora(g.p, i), t: g.t }
    if (che && GESTI[che.g]) {
      passata = { gesto: che.g, b: che.b, viste: new Set(), prossimo: 0, n: 0, x: q.x, y: q.y, prima: i < 0 ? -1 : P.ancora(g.p, i) }
      // la bestia si muove solo se il dito tira
      if (che.g !== 'guida') tocca(q)
    } else scorre = { x: g.cam.x, y: g.cam.y, che }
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
    } else if (d.posa || passata) segui(d)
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
    if (d.fatto || e.type === 'pointercancel') {
      if (!dita.size) passata = scorre = null
      return cambia()
    }
    // un tocco secco dove non c'era niente da fare spiega o apre la scheda
    if (passata && !d.mosso && !passata.fatto) {
      const o = g.p.celle[passata.prima]
      if (passata.gesto === 'servi') o?.id === 'cassetta' ? g.apri('mercato') : g.apriScheda(passata.prima)
      else if (passata.gesto === 'guida') g.avvisa('Tirala col dito dove l\'erba è alta')
      else if (passata.gesto === 'cogli') g.avvisa('Ricrescono fra poco')
      else if (passata.gesto === 'campo') zollaFerma(mondo(d.x, d.y))
    }
    if (scorre && !d.mosso && !dita.size) tocco(mondo(d.x, d.y), scorre.che)
    if (performance.now() - d.quando > 90) spinta = { x: 0, y: 0 }
    if (!dita.size) passata = scorre = null
    cambia()
  }
  const zollaFerma = (q) => {
    const z = P.zollaIn(g.p, cellaA(q))
    if (!z || g.avvisi.length) return
    if (!z.seme) {
      if (g.mano.tipo === 'sacca') return
      g.avvisa('Terra pronta: scegli i semi nella Sacca')
      g.sacca = true
    } else g.avvisa(roba[z.seme].nome + ': ' + (z.cresce >= 1 ? 'pronte' : 'pronte fra ' + Math.ceil((1 - z.cresce) * natura.semi[z.seme].cresce_s) + ' secondi'))
  }
  const controllaPremuto = () => {
    if (!premuto || g.t - premuto.t < V.tieni_premuto_s) return
    const { i } = premuto
    premuto = null
    if (dita.size !== 1) return
    ;[...dita.values()][0].fatto = true
    passata = scorre = null
    g.p.celle[i].id === 'cassetta' ? g.apri('mercato') : g.apriScheda(i)
  }
  g.apriScheda = (i) => {
    suono.fai('tocco')
    g.scheda = i
    g.pannello = 'scheda'
    cambia()
  }
  const suUnMezzo = (q) => {
    const d = M.doveMezzo(g.p)
    return Math.abs(q.x - d.x * C) < 90 && q.y < d.y * C + 20 && q.y > d.y * C - 100
  }
  const tocco = (q, che) => {
    if (suUnMezzo(q)) return g.apri('mercato')
    if (che?.g === 'saluta') return g.avvisa('Ha paura: offrile del becchime')
    if (che?.g === 'poi') return g.avvisa(che.testo)
    const l = scena.cartelli(g.p).find((x) => q.x > x.da[0] * C && q.x < (x.a[0] + 1) * C && q.y > x.da[1] * C && q.y < (x.a[1] + 1) * C)
    if (l) {
      g.lotto = l.id
      return g.apri('lotto')
    }
    const i = cellaA(q)
    if (i < 0) return
    const r = valle.mappa[riga(i)][0]
    if (r === '^') return g.avvisa('La miniera si aprirà col prossimo capitolo')
    if (r === ',') return P.ha(g.p, 'ordini') ? g.apri('paese') : g.avvisa('Il paese: per ora c\'è una casa sola')
    if (che?.g === 'apri') return P.cosaIn(g.p, i).id === 'casa' ? g.apri('merci') : g.apriScheda(P.ancora(g.p, i))
    if (!P.aperta(g.p, i)) g.avvisa(P.ha(g.p, 'terreni') ? 'Prima compra il terreno qui accanto' : 'Questo terreno è di un altro, per ora')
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
  const alleScorte = () => ({ x: 90, y: g.sopra - 22 })
  const aiSoldi = () => ({ x: g.vw - 60, y: g.sopra - 22 })
  const usa = (nome) => {
    attrezzo = { nome, t: 0 }
  }
  const vede = (s) => s.x > 0 && s.x < g.vw && s.y > g.sopra && s.y < g.vh - g.sotto
  const monete = (x, y, n) => {
    const s = schermo(x, y)
    if (vede(s)) effetti.scrivi(x, y - C, '+' + n, '#ffdb5c', true)
    for (let k = 0; k < 4; k++) effetti.vola(scena.S.attrezzi.moneta, vede(s) ? s.x : g.vw / 2, vede(s) ? s.y : g.vh * 0.7, aiSoldi, k * 0.08, k ? null : () => suono.fai('monete'))
  }
  let ultimaSpinta = 0
  const TERRA = ['#a97548', '#dcae7c']
  const ACQUA = ['#4a9fd8', '#c8f2fa']
  const QUANDO = {
    preso: (e, q, muto) => {
      if (muto) return
      if (passata) passata.fatto = true
      g.ultime = [e.id, ...g.ultime.filter((x) => x !== e.id)].slice(0, 6)
      const s = q ? schermo(q.x, q.y) : { x: g.vw / 2, y: g.vh / 2 }
      for (let k = 0; k < Math.min(4, e.n); k++) effetti.vola(scena.S.oggetti[e.id], s.x, s.y, alleScorte, k * 0.06, k ? null : () => suono.fai('preso'))
      if (e.n > 1) effetti.scrivi(q.x, q.y, '+' + e.n, '#fffaf0')
    },
    zappato: (e, q, muto) => {
      scena.nasce(e.i)
      effetti.spruzzo(q.x, q.y + 6, 5, TERRA, 'tondo', 80)
      if (muto) return
      usa('zappa')
      suono.fai('zappa')
    },
    seminato: (e, q, muto) => {
      scena.nasce(e.i)
      if (muto) return
      usa(e.id)
      if (passata) passata.n++
      suono.fai('semina', passata?.n || 0)
      if (!P.quanti(g.p, e.id)) {
        g.avvisa('Era l\'ultimo: ' + roba[e.id].nome.toLowerCase() + ' finiti', e.id)
        g.smetti()
      }
    },
    deciso: (e, q) => {
      effetti.spruzzo(q.x, q.y - 8, 3, ['#ffdb5c', '#fffaf0'], 'stella', 60)
      suono.fai('semina', 1)
      if (passata) passata.fatto = true
      g.avvisa('Al prossimo raccolto qui si semina: ' + roba[e.id].nome.toLowerCase(), 's_' + e.id)
    },
    concimato: (e, q, muto) => {
      effetti.spruzzo(q.x, q.y, 5, ['#5e3f2c', '#94694a'], 'tondo', 70)
      if (muto) return
      usa('concime')
      suono.fai('zappa')
    },
    bagnato: (e, q, muto) => {
      scena.scuoti(e.i, 0.4)
      effetti.spruzzo(q.x, q.y - 10, muto ? 3 : 5, ACQUA, 'tondo', 80, 340)
      if (muto) return
      usa('acqua')
      suono.fai('acqua')
    },
    raccolto: (e, q, muto) => {
      effetti.spruzzo(q.x, q.y, 4, ['#fffaf0', '#ffdb5c'], 'stella', 90)
      if (muto) return
      usa('cesto')
      if (passata) passata.n++
      suono.fai('raccolto', passata?.n || 0)
    },
    colpo: (e, q, muto) => {
      if (e.b) scena.scuoti('b' + e.b, 0.6)
      else scena.scuoti(e.i)
      const c = { albero: FOGLIE, lana: ['#fffcf2', '#d9cfbf'], latte: ['#fffaf0', '#dfe8ee'] }[e.su]
      effetti.spruzzo(q.x, q.y - (e.i ? 30 : 6), 4, c, e.su === 'albero' ? 'foglia' : 'tondo', 80, 160)
      if (muto) return
      usa({ albero: 'ascia', lana: 'forbici', latte: 'secchio' }[e.su])
      suono.fai({ albero: 'legno', lana: 'forbici', latte: 'latte' }[e.su])
    },
    munto: (e, q) => effetti.spruzzo(q.x, q.y - 10, 8, ['#fffaf0', '#ffdb5c'], 'stella', 120),
    caduto: (e, q, muto) => {
      effetti.spruzzo(q.x, q.y - 20, 12, FOGLIE, 'foglia', 120, 120)
      if (!muto) suono.fai('cade')
    },
    sparso: (e, q) => {
      usa('becchime')
      suono.fai('semina', 2)
      effetti.spruzzo(q.x, q.y - 14, 3, ['#f4d06a', '#dfae48'], 'tondo', 50, 260)
    },
    beccato: (e, q) => suonaVicino(q, 'becca'),
    fidata: (e, q) => {
      effetti.spruzzo(q.x, q.y - 20, 16, ['#ffdb5c', '#fffaf0'], 'stella', 150)
      suono.fai('traguardo')
      g.smetti()
    },
    deposto: (e, q) => {
      scena.scuoti(e.i, 0.3)
      if (e.id === 'uovo') suonaVicino(q, 'coccode')
    },
    versato: (e, q, muto) => {
      scena.scuoti(e.i, 0.5)
      if (muto) return
      suono.fai('servi')
      const s = schermo(q.x, q.y)
      effetti.vola(scena.S.oggetti[e.id], alleScorte().x, alleScorte().y, () => s, 0)
    },
    incassettato: (e, q, muto) => {
      scena.scuoti(e.i, 0.4)
      if (muto) return
      if (passata) passata.fatto = true
      suono.fai('servi')
      const s = schermo(q.x, q.y)
      for (let k = 0; k < Math.min(4, e.n); k++) effetti.vola(scena.S.oggetti[e.id], alleScorte().x, alleScorte().y, () => s, k * 0.06)
    },
    spinta: (e, q) => {
      if (g.t - ultimaSpinta > 0.12) suono.fai('raccolto', 6)
      ultimaSpinta = g.t
      effetti.spruzzo(q.x, q.y - 40, 6, ['#ffdb5c', '#fffaf0'], 'stella', 130)
    },
    nota: (e) => {
      g.avvisa(e.testo)
      suono.fai(e.buona ? 'servi' : 'no')
      // un rifiuto spiegato basta: non si apre anche la scheda
      if (passata) passata.fatto = true
    },
    costruito: (e, q) => {
      suono.fai('costruito')
      scena.nasce(e.i)
      effetti.spruzzo(q.x, q.y + C, 14, ['#fffaf0', '#e2cc9c', '#ffdb5c'], 'tondo', 150, 180)
    },
    smontato: (e) => {
      suono.fai('cade')
      g.avvisa('Ti tornano ' + e.n + ' monete e i materiali', 'moneta')
    },
    ordinato: (e) => {
      suono.fai('monete')
      g.avvisa(e.s ? 'Arriva col prossimo giro del pastore' : 'Te lo porta il pastore al prossimo giro', e.s ? 'bestia_' + e.s : e.id)
    },
    arrivato: (e, q) => {
      if (e.s) {
        effetti.spruzzo(q.x, q.y - 20, 8, ['#ffdb5c', '#fffaf0'], 'stella', 110)
        g.avvisa(animali[e.s].nome + ' in arrivo', 'bestia_' + e.s)
      } else {
        const s = schermo(q.x, q.y)
        for (let k = 0; k < 4; k++) effetti.vola(scena.S.oggetti[e.id], s.x, s.y, alleScorte, k * 0.07)
        g.avvisa('Arrivati: ' + e.n + ' ' + roba[e.id].nome.toLowerCase(), e.id)
      }
      suono.fai('servi')
    },
    venduto: (e) => {
      const d = M.doveMezzo(g.p)
      monete(d.x * C, d.y * C, e.soldi)
    },
    ordine: (e) => {
      suono.fai('traguardo')
      g.avvisa(e.cliente + ' ringrazia: +' + e.premio + ' e ' + e.stelle + (e.stelle > 1 ? ' stelle' : ' stella'), 'stella')
    },
    fama: (e) => g.avvisa(roba[e.id].nome + ': la voce gira, da oggi valgono di più', e.id),
    paese: (e) => {
      suono.fai('era')
      g.festa = { titolo: 'Il paese cresce: livello ' + e.liv, testo: 'Tutti i prezzi salgono del 3%', figure: ['locanda'], fino: g.t + 5 }
    },
    opera: () => suono.fai('traguardo'),
    lotto: (e) => {
      suono.fai('traguardo')
      g.pannello = null
      const l = valle.lotti.find((x) => x.id === e.id)
      g.guarda((l.da[0] + l.a[0] + 1) / 2, (l.da[1] + l.a[1] + 1) / 2)
      g.avvisa('È tuo: ' + l.nome.toLowerCase(), 'cartello')
    },
    mezzo: () => suono.fai('traguardo'),
    assunto: (e) => {
      suono.fai('traguardo')
      g.avvisa(e.nome + ' sta arrivando dal paese', 'persona_contadina')
    },
    mestiere: () => suono.fai('servi'),
    missione: (e) => festeggia(e)
  }
  QUANDO.migliorato = QUANDO.costruito
  const suonaVicino = (q, nome) => vede(schermo(q.x, q.y)) && g.cam.z > zoomPronto() * 0.7 && suono.fai(nome)
  function ascoltaEventi() {
    if (!g.p.eventi.length) return
    for (const e of g.p.eventi.splice(0)) {
      const q = e.x != null ? { x: e.x * C, y: e.y * C } : e.i != null ? centro(e.i) : null
      QUANDO[e.tipo]?.(e, q, !!e.chi)
    }
    cambia()
  }
  const festeggia = ({ missione: m, capitolo, fine }) => {
    g.novita.push(...m.sblocca)
    g.festa = { titolo: m.nome, testo: m.premio ? 'Fatto! +' + m.premio + ' monete' : 'Fatto!', sblocca: m.sblocca, fino: g.t + 6 }
    if (capitolo || fine) {
      g.pannello = null
      g.smetti()
      g.carta = { capitolo, fine }
      g.festa = null
    }
    suono.fai(capitolo ? 'era' : 'traguardo')
    const q = mezzo()
    for (let k = 0; k < 36; k++) effetti.granello(q.x + (Math.random() - 0.5) * 420, q.y - 260 - Math.random() * 140, { vx: (Math.random() - 0.5) * 60, vy: 60 + Math.random() * 60, peso: 16, s: 2.4, r: 3, col: ['#d8684a', '#ffdb5c', '#78b85c', '#6fb0c9', '#fffaf0'][k % 5], forma: 'foglia', freno: 0.3 })
    salvaOra()
  }

  // ------------------------------------------------- comandi per l'interfaccia
  g.smetti = () => {
    g.mano = MANO
    g.trascina = null
    g.sacca = false
    cambia()
  }
  const visto = (...ids) => {
    g.novita = g.novita.filter((x) => !ids.includes(x))
  }
  g.visto = visto
  g.prendi = (mano) => {
    suono.sveglia()
    suono.fai('tocco')
    const uguale = g.mano.tipo === mano.tipo && g.mano.id === mano.id
    visto(mano.id)
    g.pannello = g.trascina = null
    g.sacca = false
    g.mano = uguale ? MANO : mano
    if (g.mano.tipo === 'edificio' || g.mano.tipo === 'sposta') {
      // la costruzione compare gia' nel posto buono piu' vicino
      const m = mezzo()
      const id = cosaPosa()
      const tranne = g.mano.tipo === 'sposta' ? g.mano.i : -1
      let posto = P.postoVicino(g.p, id, m.x / C, m.y / C, tranne, 4)
      if (posto < 0) {
        posto = P.postoVicino(g.p, id, m.x / C, m.y / C, tranne, 30)
        if (posto >= 0) g.guarda(colonna(posto) + edifici[id].w / 2, riga(posto) + edifici[id].h / 2)
      }
      if (posto >= 0) g.trascina = { id, i: posto, no: null }
      else g.avvisa('Non c\'è un posto libero: ' + (P.ha(g.p, 'terreni') ? 'compra un terreno o sposta qualcosa' : 'sposta qualcosa'))
    }
    cambia()
  }
  g.confermaPosto = () => g.trascina && posaQui()
  g.nellaSacca = () => ['becchime', ...Object.keys(natura.semi).map((s) => 's_' + s), 'concime', 'alberello', ...Object.keys(natura.frutti).map((s) => 's_' + s)].filter((id) => P.quanti(g.p, id) > 0 || (P.ha(g.p, id) && id !== 'concime') || (id === 'becchime' && P.ha(g.p, 'bottega')))
  g.apriSacca = () => {
    suono.fai('tocco')
    if (g.mano.tipo === 'sacca') return g.smetti()
    const v = g.nellaSacca()
    if (v.length === 1) return g.prendi({ tipo: 'sacca', id: v[0] })
    g.sacca = !g.sacca
    cambia()
  }
  g.apri = (nome) => {
    suono.sveglia()
    suono.fai('tocco')
    if (g.mano.tipo !== 'mano' || g.sacca) g.smetti()
    g.pannello = nome
    g.festa = null
    cambia()
  }
  g.chiudi = () => {
    suono.sveglia()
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
  g.compra = fai((id) => M.compra(g.p, id))
  g.compraBestia = fai((s) => M.compraBestia(g.p, s))
  g.compraMezzo = fai(() => M.compraMezzo(g.p))
  g.compraLotto = fai((id) => P.compraLotto(g.p, id))
  g.cambiaOrdine = fai((id) => M.cambiaOrdine(g.p, id))
  g.opera = fai(() => M.opera(g.p))
  g.assumi = fai((m) => G.assumi(g.p, m))
  g.mestiere = fai((id, m) => G.cambia(g.p, id, m))
  g.attrezza = fai((id) => G.attrezza(g.p, id))
  g.migliora = fai((i) => P.migliora(g.p, i))
  g.smonta = fai((i) => {
    if (P.smonta(g.p, i)) g.pannello = null
  })
  g.scegli = fai((i, id) => {
    const o = g.p.celle[i]
    if (o.scelta === id) return
    for (const m of [o.dentro, o.fuori]) for (const x in m) {
      g.p.roba[x] = P.quanti(g.p, x) + m[x]
      m[x] = 0
    }
    o.scelta = id
    suono.fai('servi')
  })
  g.sempre = fai((id) => {
    g.p.sempre[id] = !g.p.sempre[id]
    suono.fai('tocco')
  })
  // vendi tutto -> tieni una scorta -> tieni tutto
  g.tieni = fai((id) => {
    const ora = M.tiene(g.p, id)
    g.p.tieni[id] = ora === 0 ? natura.scorte.in_casa : ora > 0 ? -1 : 0
    suono.fai('tocco')
  })
  // Quello che conviene vedere sempre: la roba del traguardo, poi le ultime prese.
  g.inVista = (n) => {
    const chiesta = Object.keys(M.missioneDi(g.p).vuole || {}).map((q) => q.split(':')[1]).filter((x) => roba[x])
    return [...new Set([...(g.mano.tipo === 'sacca' ? [g.mano.id] : []), ...chiesta, ...g.ultime, ...g.p.visti])].filter((id) => chiesta.includes(id) || g.mano.id === id || P.quanti(g.p, id) > 0).slice(0, n)
  }
  g.cambiaSuono = (quale) => {
    suono.scelte[quale] = !suono.scelte[quale]
    memoria.scriviSuoni(suono.scelte)
    cambia()
  }
  g.ricomincia = () => {
    memoria.togliValle()
    g.p = nuova()
    g.pannello = g.festa = null
    g.novita = []
    g.ultime = []
    g.smetti()
    g.guarda(...V.cella_iniziale)
  }
  g.occupate = () => dita.size > 0
  g.ozio = 0
  g.cartelli = () => (scena ? scena.cartelli(g.p) : [])
  g.mezzo = mezzo
  const guida = creaGuida(g)

  // ----------------------------------------------------------------- il ciclo
  let fumata = 0
  const giro = (ora) => {
    anima = requestAnimationFrame(giro)
    const dt = Math.max(0, Math.min(0.1, (ora - ultimo) / 1000 || 0))
    ultimo = ora
    g.t += dt
    g.ozio = dita.size || g.pannello ? 0 : g.ozio + dt
    // con una carta aperta il mondo aspetta
    if (!g.carta) resto += dt
    while (resto >= PASSO) {
      P.passo(g.p, PASSO)
      resto -= PASSO
    }
    if (passata?.gesto === 'colpisci' || passata?.gesto === 'mungi') tocca(passata)
    controllaPremuto()
    scorriAlBordo(dt)
    ascoltaEventi()
    muoviVista(dt)
    scena.avanza(dt)
    effetti.avanza(dt)
    fumata += dt
    scena.fuma = fumata > 0.7 ? effetti.fumo : null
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
      if (g.festa && g.festa.fino < g.t) g.festa = null
      guida.cerca()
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
  const coperto = (y) => y < g.sopra + 14 || y > g.vh - g.sotto - 10
  const cartelli = () => {
    for (const l of scena.cartelli(g.p)) {
      const q = schermo(l.x, l.y)
      if (coperto(q.y)) continue
      etichetta(q.x, q.y, g.lontano ? String(P.prezzoLotto(g.p)) : l.nome + ' · ' + P.prezzoLotto(g.p), scena.S.attrezzi.moneta)
    }
    const m = schermo(scena.monte.x, scena.monte.y)
    if (!coperto(m.y)) etichetta(m.x, m.y, 'La miniera · capitolo 4', scena.S.attrezzi.piccone)
    if (g.lontano) return
    const n = Object.values(g.p.cassetta).reduce((a, b) => a + b, 0)
    if (n) {
      const c = centro(P.trova(g.p, 'cassetta'))
      const q = schermo(c.x, c.y - 92)
      etichetta(q.x, q.y, n + '/' + M.capienza(g.p), null, M.posto(g.p) > 0 ? '#fffaf0' : '#ffdb5c')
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
    } else if (!dita.size && guida.dito && !g.pannello && !g.carta) {
      const D = guida.dito
      const k = (g.t * 0.55) % 1
      const passo = k < 0.75 ? k / 0.75 : 1
      const q = schermo((D.x + (D.dx || 0) * passo) * C, (D.y + (D.dy || 0) * passo) * C)
      const giu_ = D.dx || D.dy ? 0 : Math.abs(Math.sin(g.t * 6)) * 8
      ctx.globalAlpha = Math.min(1, (1 - k) * 5) * Math.min(1, k * 8)
      ctx.fillStyle = 'rgba(255,255,255,.55)'
      ctx.beginPath()
      ctx.arc(q.x, q.y, 16, 0, 7)
      ctx.fill()
      copiaSchermo(ctx, scena.S.attrezzi.mano, q.x + 6, q.y + 25 - giu_, 1)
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
      for (const [k, x] of Object.entries({ ...S.oggetti, ...S.attrezzi })) g.figure[k] = figura(x, 'centro')
      for (const [k, x] of Object.entries(S.edifici)) g.figure['edificio_' + k] = figura(x)
      for (const [k, x] of Object.entries(S.bestie)) g.figure['bestia_' + k] = figura((k === 'pecora' ? x[1] : x[0])[1])
      for (const [k, x] of Object.entries(S.persone)) g.figure['persona_' + k] = figura(x[1])
      ;[S.bestie.asino[1], S.bestie.asino[2], S.carri.carretto, S.carri.carro].forEach((x, k) => (g.figure['mezzo_' + k] = figura(x[1])))
      g.figure.locanda = figura(S.paese.locanda)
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
