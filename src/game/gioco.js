// Il ponte fra la partita, il disegno e l'interfaccia. L'interfaccia legge da
// qui dieci volte al secondo e chiama i comandi; non tocca mai la partita.

import { partita as regole, grafica, edifici, guardiani, scuole, progressi as sblocchi, armi } from './config.js'
import * as P from './partita.js'
import { lanciaMagia } from './attacchi.js'
import { CELLA, TORRE_C, TORRE_R } from './villaggio.js'
import { creaSprite } from './sprite.js'
import { creaEffetti } from './effetti.js'
import { creaScena, calcolaVista } from './disegno.js'
import { creaSuono } from './suono.js'
import { trovaSinergia } from './statistiche.js'
import * as Archivio from './salvataggio.js'

const VETRINA = {
  oro: 9999, ondate: 7,
  edifici: [['arcieri', 3, 4], ['braciere', 5, 8], ['obelisco', 2, 7], ['arcieri', 6, 5], ['muro', 3, 3], ['muro', 4, 3], ['muro', 5, 3], ['muro', 4, 9], ['muro', 5, 9]]
}

export function creaGioco() {
  const suono = creaSuono()
  const g = {
    p: null, progressi: Archivio.leggiProgressi(), velocita: 1, pausa: false, suono,
    mano: { tipo: null, scelta: null, torre: false, c: null, r: null },
    avvisi: [], resoconto: null
  }
  suono.accendi(g.progressi.audio)
  let tela = null
  let ctx = null
  let vista = null
  let sprite = null
  let fx = null
  let scena = null
  let accumulo = 0
  let prima = 0
  let tempo = 0
  let avvisaInterfaccia = () => {}
  let ultimoAvviso = 0
  let numeroAvviso = 0
  let giro = 0

  const batti = () => avvisaInterfaccia()

  g.avvisa = (testo, tipo = 'nota', extra = {}) => {
    g.avvisi = g.avvisi.filter((a) => a.fino > tempo && a.tipo !== tipo).concat({ k: ++numeroAvviso, testo, tipo, fino: tempo + (tipo === 'sinergia' ? 3.6 : 2.2), ...extra })
    batti()
  }

  // ---------------------------------------------------------------- lo schermo
  g.collega = (canvas, ridisegna) => {
    tela = canvas
    ctx = canvas.getContext('2d')
    avvisaInterfaccia = ridisegna
    g.misura()
    prima = performance.now()
    const ciclo = (ora) => {
      giro = requestAnimationFrame(ciclo)
      fotogramma(Math.min(0.25, (ora - prima) / 1000), ora)
      prima = ora
    }
    giro = requestAnimationFrame(ciclo)
    return () => cancelAnimationFrame(giro)
  }
  g.misura = () => {
    if (!tela) return
    const stile = getComputedStyle(tela)
    const sopra = parseFloat(stile.getPropertyValue('--sopra')) || 0
    const sotto = parseFloat(stile.getPropertyValue('--sotto')) || 0
    const largo = tela.clientWidth
    const alto = tela.clientHeight
    if (!largo || !alto) return
    const densita = Math.min(2.5, window.devicePixelRatio || 1)
    tela.width = Math.round(largo * densita)
    tela.height = Math.round(alto * densita)
    vista = calcolaVista(largo, alto, densita, sopra, sotto)
    demo = null
    if (g.p) preparaSprite()
  }
  function preparaSprite() {
    sprite = creaSprite(vista.scala * vista.densita, g.p.guardiano)
  }

  function fotogramma(dt, ora) {
    tempo += dt
    if (!vista) return
    if (!g.p) return vetrina(dt)
    const p = g.p
    const ferma = g.pausa || p.scelte.length > 0
    if (!ferma && p.fase === 'ondata') {
      accumulo += dt * g.velocita
      let n = 0
      while (accumulo >= regole.passo_s && n < regole.passi_massimi_per_fotogramma) {
        P.passo(p, regole.passo_s)
        accumulo -= regole.passo_s
        n++
        if (p.scelte.length || p.fase !== 'ondata') break
      }
      if (n >= regole.passi_massimi_per_fotogramma) accumulo = 0
    } else accumulo = 0
    if (!g.pausa) fx.aggiorna(dt * (p.fase === 'ondata' && !p.scelte.length ? g.velocita : 1))
    leggiEventi()
    scena(ctx, p, vista, sprite, fx, g.mano, tempo)
    if (g.avvisi.length && g.avvisi.some((a) => a.fino <= tempo)) g.avvisi = g.avvisi.filter((a) => a.fino > tempo)
    if (ora - ultimoAvviso > grafica.aggiornamento_interfaccia_ms) {
      ultimoAvviso = ora
      batti()
    }
  }

  // Dietro al titolo il gioco si gioca da solo: e' la sua locandina.
  let demo = null
  function vetrina(dt) {
    if (!demo) {
      const p = P.creaPartita({ guardiano: g.progressi.guardiano, scuole: [...g.progressi.scuole] })
      p.oro = VETRINA.oro
      for (const [tipo, c, r] of VETRINA.edifici) P.costruisci(p, tipo, c, r)
      demo = { p, fx: creaEffetti({ suona() {} }), scena: creaScena(), sprite: creaSprite(vista.scala * vista.densita, p.guardiano) }
      p.fx = demo.fx
    }
    const { p } = demo
    while (p.scelte.length) p.scelte[0].tipo === 'livello' ? P.scegli(p, 0) : P.saltaScelta(p)
    if (p.fase === 'quiete' && p.ondata >= VETRINA.ondate) demo = null
    else {
      if (p.fase === 'quiete') P.avviaOndata(p)
      p.vita = p.vitaMassima
      for (let t = 0; t < Math.min(dt, 0.05); t += regole.passo_s) P.passo(p, regole.passo_s)
      p.eventi.length = 0
      demo.fx.aggiorna(dt)
      demo.scena(ctx, p, vista, demo.sprite, demo.fx, g.mano, tempo)
    }
  }

  function leggiEventi() {
    const p = g.p
    if (!p.eventi.length) return
    for (const e of p.eventi.splice(0)) {
      if (e.tipo === 'sinergia') {
        const s = trovaSinergia(e.id)
        if (!p.sinergieViste.includes(e.id)) p.sinergieViste.push(e.id)
        g.avvisa(s.nome, 'sinergia', { icona: s.icona, dettaglio: s.testo, scuole: s.scuole })
        suono.suona('sinergia')
      } else if (e.tipo === 'evoluzione') {
        g.avvisa(armi[e.id].evoluzione.nome, 'sinergia', { icona: armi[e.id].icona, dettaglio: armi[e.id].evoluzione.testo, scuole: [armi[e.id].scuola], evoluzione: true })
        suono.suona('sinergia')
      } else if (e.tipo === 'boss') {
        g.avvisa('Arriva il boss!', 'allarme')
        suono.suona('corno')
      } else if (e.tipo === 'crollo') g.avvisa(e.id === 'casa' ? 'Una casa è bruciata' : edifici[e.id].nome + ': distrutto', 'crollo')
      else if (e.tipo === 'resuscita') g.avvisa('L\'ultimo respiro! La torre resiste', 'allarme')
      else if (e.tipo === 'oro') g.avvisa('Forziere: +' + e.quanto + ' oro', 'oro')
      else if (e.tipo === 'ondata') suono.suona('corno')
      else if (e.tipo === 'respinta') {
        suono.suona('livello')
        salva()
      } else if (e.tipo === 'fine') chiudi()
    }
    if (p.scelte.length && p.scelte[0].tipo === 'livello' && !p.scelte[0].suonata) {
      p.scelte[0].suonata = true
      suono.suona('livello')
    }
    batti()
  }

  // --------------------------------------------------------------- la partita
  function apri(p) {
    demo = null
    g.p = p
    g.resoconto = null
    g.pausa = false
    g.mano.tipo = g.mano.scelta = g.mano.c = null
    g.mano.torre = false
    g.avvisi = []
    fx = creaEffetti(suono)
    p.fx = fx
    p.eventi.length = 0
    scena = creaScena()
    if (vista) preparaSprite()
    batti()
  }
  g.comincia = (guardiano, grado) => {
    g.progressi.guardiano = guardiano
    Archivio.scriviProgressi(g.progressi)
    apri(P.creaPartita({ guardiano, grado, scuole: [...g.progressi.scuole], bauli: [...g.progressi.bauli], fondamenta: { ...g.progressi.fondamenta } }))
    salva()
  }
  g.haPartita = () => Boolean(Archivio.leggiPartita())
  g.riprendi = () => {
    try {
      apri(P.riapri(Archivio.leggiPartita()))
      return true
    } catch (e) {
      console.error(e)
      Archivio.togliPartita()
      batti()
      return false
    }
  }
  const salva = () => { if (g.p && g.p.fase === 'quiete') Archivio.scriviPartita(P.impacchetta(g.p)) }

  function chiudi() {
    const p = g.p
    const m = g.progressi
    const nuove = p.sinergieViste.filter((s) => !m.sinergieViste.includes(s))
    const runeOndate = P.runeGuadagnate(p)
    const runeSinergie = nuove.length * regole.rune.per_sinergia_nuova
    m.rune += runeOndate + runeSinergie
    m.sinergieViste.push(...nuove)
    m.partite++
    if (p.vinta) m.vittorie++
    const nuovoGrado = p.vinta && p.grado >= m.gradoMassimo && p.grado < regole.difficolta.gradi.length - 1
    if (nuovoGrado) m.gradoMassimo = p.grado + 1
    const superate = p.vinta ? p.ondata : p.ondata - (p.fase === 'quiete' ? 0 : 1)
    const record = superate > m.ondataMigliore
    m.ondataMigliore = Math.max(m.ondataMigliore, superate)
    Archivio.scriviProgressi(m)
    Archivio.togliPartita()
    g.resoconto = { vinta: p.vinta, superate, runeOndate, runeSinergie, nuove, record, nuovoGrado: nuovoGrado ? regole.difficolta.gradi[p.grado + 1].nome : null }
    suono.suona(p.vinta ? 'vittoria' : 'sconfitta')
  }
  g.abbandona = () => {
    if (g.p && g.p.fase !== 'fine') {
      chiudi()
      g.p.fase = 'fine'
    }
    g.pausa = false
    batti()
  }
  g.esci = () => {
    salva()
    g.p = null
    g.resoconto = null
    g.pausa = false
    batti()
  }

  // ----------------------------------------------------------------- comandi
  const fatto = (esito, salvaDopo = true) => {
    if (esito && salvaDopo) salva()
    if (esito) suono.suona('tocco')
    leggiEventi()
    batti()
    return esito
  }
  g.avvia = () => {
    g.posa()
    return fatto(P.avviaOndata(g.p), false)
  }
  g.scegli = (k) => { P.scegli(g.p, k); fatto(true) }
  g.salta = () => { P.saltaScelta(g.p); fatto(true) }
  g.rilancia = () => fatto(P.rilancia(g.p))
  g.compra = (cosa, k) => { if (!fatto(P.compra(g.p, cosa, k))) suono.suona('no') }
  g.prendi = (tipo) => {
    g.mano.scelta = null
    g.mano.torre = false
    g.mano.c = null
    g.mano.tipo = g.mano.tipo === tipo ? null : tipo
    suono.suona('tocco')
    batti()
  }
  g.posa = () => {
    g.mano.tipo = g.mano.scelta = g.mano.c = null
    g.mano.torre = false
    batti()
  }
  g.migliora = () => fatto(P.migliora(g.p, g.mano.scelta)) || suono.suona('no')
  g.ricostruisci = () => fatto(P.ricostruisci(g.p, g.mano.scelta)) || suono.suona('no')
  g.ricostruisciTutto = () => fatto(P.ricostruisciTutto(g.p) > 0) || suono.suona('no')
  g.demolisci = () => {
    if (fatto(P.demolisci(g.p, g.mano.scelta))) g.posa()
  }
  g.cambiaVelocita = () => {
    const v = regole.velocita_disponibili
    g.velocita = v[(v.indexOf(g.velocita) + 1) % v.length]
    batti()
  }
  g.cambiaAudio = () => {
    g.progressi.audio = !g.progressi.audio
    suono.accendi(g.progressi.audio)
    Archivio.scriviProgressi(g.progressi)
    batti()
  }
  g.guidaVista = () => {
    g.progressi.guida = true
    Archivio.scriviProgressi(g.progressi)
    batti()
  }

  // ----------------------------------------------------------------- sblocchi
  g.sblocca = (tipo, id) => {
    const m = g.progressi
    const liv = m.fondamenta[id] || 0
    const prezzo = tipo === 'scuola' ? scuole[id].prezzo : tipo === 'baule' ? sblocchi.bauli[id].prezzo : sblocchi.fondamenta[id].prezzi[liv]
    if (prezzo === undefined || m.rune < prezzo) return suono.suona('no')
    if (tipo === 'scuola' && !m.scuole.includes(id)) m.scuole.push(id)
    else if (tipo === 'baule' && !m.bauli.includes(id)) m.bauli.push(id)
    else if (tipo === 'fondamenta') m.fondamenta[id] = liv + 1
    else return null
    m.rune -= prezzo
    Archivio.scriviProgressi(m)
    suono.suona('sinergia')
    batti()
    return true
  }

  // ------------------------------------------------------------------- il dito
  const punto = (e) => {
    const r = tela.getBoundingClientRect()
    return [(e.clientX - r.left) / vista.scala - vista.ox, (e.clientY - r.top) / vista.scala - vista.oy]
  }
  g.ditoGiu = (e) => {
    suono.sblocca()
    const p = g.p
    if (!p || p.scelte.length || g.pausa || p.fase === 'fine') return
    const [x, y] = punto(e)
    if (p.fase === 'ondata') {
      let presa = null
      let meglio = regole.ampolle.raggio_tocco ** 2
      for (const a of p.ampolle) {
        const d = (a.x - x) ** 2 + (a.y - y) ** 2
        if (d < meglio) {
          meglio = d
          presa = a
        }
      }
      if (presa) {
        const def = regole.ampolle.tipi[presa.tipo]
        P.usaAmpolla(p, presa)
        g.avvisa(def.nome, 'ampolla')
      } else if (!lanciaMagia(p, x, y)) g.avvisa(guardiani[p.guardiano].magia.nome + ': ancora ' + Math.ceil(p.magiaT) + ' s', 'ampolla')
      batti()
      return
    }
    const c = Math.floor(x / CELLA)
    const r = Math.floor(y / CELLA)
    if (g.mano.tipo) {
      g.mano.c = c
      g.mano.r = r
      return
    }
    const s = P.strutturaIn(p, c, r)
    g.mano.scelta = s === g.mano.scelta ? null : s
    g.mano.torre = !s && Math.abs(c - TORRE_C) < 1 && r <= TORRE_R && r >= TORRE_R - 1 && !g.mano.torre
    if (s) suono.suona('tocco')
    batti()
  }
  g.ditoMuove = (e) => {
    if (!g.p || !g.mano.tipo || g.mano.c === null) return
    const [x, y] = punto(e)
    g.mano.c = Math.floor(x / CELLA)
    g.mano.r = Math.floor(y / CELLA)
  }
  g.ditoSu = () => {
    const { tipo, c, r } = g.mano
    if (!g.p || !tipo || c === null) return
    g.mano.c = null
    const no = P.divieto(g.p, tipo, c, r)
    if (no) {
      suono.suona('no')
      return g.avvisa(no, 'ampolla')
    }
    fatto(P.costruisci(g.p, tipo, c, r))
    if (g.p.oro < edifici[tipo].costo) g.posa()
  }
  g.ditoVia = () => { g.mano.c = null }
  return g
}
