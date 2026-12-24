// Gli effetti: quello che dice al giocatore "e' successo qui, ed e' stato
// cosi' forte". Tutto da elenchi preallocati: durante l'ondata non si crea e
// non si distrugge niente, e quando un elenco e' pieno l'effetto si salta.

import { partita as regole, grafica, scuole } from './config.js'
import { TORRE_X, TORRE_Y } from './villaggio.js'
import { copia } from './sprite.js'

const TAU = Math.PI * 2
const COLORI = {
  gelo: '#a9e8ff', fuoco: '#ff8a3d', fiamma: '#ff8a3d', veleno: '#a4e34a', fulmine: '#ffe14d', sacro: '#ffe3f6', ferro: '#e6edf3',
  vapore: '#f2f7fa', gas: '#c6f04f', evoca: '#b48cff', cura: '#7ef0a4'
}
const ALONE = { gelo: 'gelo', fuoco: 'fuoco', fiamma: 'fuoco', veleno: 'veleno', fulmine: 'fulmine', sacro: 'sacro', gas: 'veleno', vapore: 'gelo', evoca: 'sacro', cura: 'veleno', ferro: 'caldo' }

export function creaEffetti(suono) {
  const N = regole.limiti.effetti
  const riempi = (quanti, fa) => Array.from({ length: quanti }, fa)
  const granelli = riempi(N, () => ({ t: 0 }))
  const anelli = riempi(70, () => ({ t: 0 }))
  const saette = riempi(70, () => ({ t: 0, seme: 0 }))
  const colonne = riempi(16, () => ({ t: 0 }))
  const lanci = riempi(24, () => ({ t: 0 }))
  const numeri = riempi(regole.limiti.numeri, () => ({ t: 0, testo: '' }))
  const anime = riempi(120, () => ({ t: 0 }))
  let kG = 0
  let kA = 0
  const giro = { saette: 0, colonne: 0, lanci: 0, numeri: 0, anime: 0 }
  const fx = { scossa: 0, rosso: 0, bianco: 0 }

  function granello(x, y, vx, vy, durata, raggio, colore, peso) {
    const g = granelli[kG]
    kG = (kG + 1) % N
    g.x = x; g.y = y; g.vx = vx; g.vy = vy; g.t = g.max = durata; g.r = raggio; g.colore = colore; g.peso = peso || 0
  }
  function spruzzo(x, y, quanti, forza, colore, raggio = 2.2, peso = 60) {
    for (let i = 0; i < quanti; i++) {
      const a = Math.random() * TAU
      const v = forza * (0.4 + Math.random() * 0.8)
      granello(x, y, Math.cos(a) * v, Math.sin(a) * v - forza * 0.3, 0.3 + Math.random() * 0.35, raggio * (0.6 + Math.random() * 0.7), colore, peso)
    }
  }
  function anello(x, y, r, durata, colore, alone, pieno) {
    const a = anelli[kA]
    kA = (kA + 1) % anelli.length
    a.x = x; a.y = y; a.r = r; a.t = a.max = durata; a.colore = colore; a.alone = alone; a.pieno = pieno
  }
  const prendi = (nome, elenco) => {
    const v = elenco[giro[nome]]
    giro[nome] = (giro[nome] + 1) % elenco.length
    return v
  }

  fx.numero = (n, d, critico) => {
    if (!critico && d < n.vitaMassima * grafica.numeri.soglia_quota) return
    if (!critico && Math.random() > 0.35) return
    const v = prendi('numeri', numeri)
    v.x = n.x + (Math.random() - 0.5) * 12; v.y = n.y - n.raggio - 4; v.t = grafica.numeri.durata_s; v.critico = critico
    v.testo = d >= 1000 ? (d / 1000).toFixed(1) + 'k' : String(Math.round(d))
  }
  fx.saetta = (x1, y1, x2, y2) => {
    const s = prendi('saette', saette)
    s.x1 = x1; s.y1 = y1; s.x2 = x2; s.y2 = y2; s.t = 0.17; s.seme = Math.random() * 1000
    spruzzo(x2, y2, 2, 60, COLORI.fulmine, 1.6)
    suono.suona('fulmine')
  }
  fx.nube = (x, y, r, tipo) => {
    anello(x, y, r, 0.32, COLORI[tipo] || '#fff', ALONE[tipo], true)
    spruzzo(x, y, 5, r * 1.8, COLORI[tipo] || '#fff', 2.6, 30)
    if (tipo === 'fuoco' || tipo === 'gas') suono.suona('botto')
  }
  fx.nova = (x, y, r, aspetto) => {
    anello(x, y, r, 0.42, COLORI[aspetto] || '#fff', ALONE[aspetto], false)
    const quanti = Math.min(14, r / 7)
    for (let i = 0; i < quanti; i++) {
      const a = Math.random() * TAU
      const d = r * (0.3 + Math.random() * 0.6)
      granello(x + Math.cos(a) * d, y + Math.sin(a) * d, Math.cos(a) * 20, Math.sin(a) * 20 - 14, 0.4, 2, COLORI[aspetto], 0)
    }
    if (aspetto === 'gelo') suono.suona('gelo')
  }
  fx.tiro = (e, origine) => { if (origine === 'torre') suono.suona(e.aspetto === 'fuoco' ? 'fuoco' : 'tiro') }
  fx.lancio = (x, y, a, b, aspetto) => {
    const l = prendi('lanci', lanci)
    l.x1 = x; l.y1 = y - 20; l.x2 = a; l.y2 = b; l.t = l.max = 0.28; l.colore = COLORI[aspetto]
  }
  fx.castigo = (x, y, r) => {
    const c = prendi('colonne', colonne)
    c.x = x; c.y = y; c.r = r; c.t = c.max = 0.38
    anello(x, y, r * 1.2, 0.35, COLORI.sacro, 'sacro', true)
    spruzzo(x, y, 6, 90, COLORI.sacro)
    suono.suona('martello')
  }
  fx.magia = (x, y, r, scuola) => {
    const c = prendi('colonne', colonne)
    c.x = x; c.y = y; c.r = r * 0.6; c.t = c.max = 0.5
    anello(x, y, r, 0.5, COLORI[scuola], ALONE[scuola], true)
    anello(x, y, r * 1.35, 0.7, COLORI[scuola], ALONE[scuola], false)
    spruzzo(x, y, 26, 190, COLORI[scuola], 3.2)
    fx.scossa = Math.max(fx.scossa, 0.22)
    suono.suona('magia')
  }
  fx.morte = (n) => {
    spruzzo(n.x, n.y, n.capo ? 22 : 4, n.capo ? 150 : 70, n.capo ? '#ffcf4a' : '#e9dcc6', n.capo ? 3.4 : 2.2)
    const quante = n.capo ? 10 : n.esperienza > 0 ? 1 : 0
    for (let i = 0; i < quante; i++) {
      const a = prendi('anime', anime)
      a.x = n.x + (Math.random() - 0.5) * n.raggio * 2; a.y = n.y; a.t = a.max = 0.55 + Math.random() * 0.25; a.curva = (Math.random() - 0.5) * 70
    }
    if (n.def.boss) { fx.scossa = 0.5; anello(n.x, n.y, 130, 0.8, '#ffcf4a', 'caldo', true) }
    suono.suona(n.capo ? 'botto' : 'morte')
  }
  fx.crollo = (x, y, tipo) => {
    spruzzo(x, y, 18, 110, tipo === 'casa' ? '#d8b98a' : '#b7b4c0', 3.6, 120)
    anello(x, y, 34, 0.4, '#d8c9b0', null, true)
    fx.scossa = Math.max(fx.scossa, 0.2)
    suono.suona('crollo')
  }
  fx.torreColpita = (d) => {
    fx.rosso = Math.min(1, fx.rosso + 0.18 + d * 0.01)
    spruzzo(TORRE_X + (Math.random() - 0.5) * 40, TORRE_Y + 14, 3, 80, '#c3c0cc')
    suono.suona('torre')
  }
  fx.dardoNemico = (x, y, a, b) => {
    const l = prendi('lanci', lanci)
    l.x1 = x; l.y1 = y; l.x2 = a; l.y2 = b; l.t = l.max = 0.24; l.colore = '#b9c4d0'
  }
  fx.costruito = (x, y) => {
    spruzzo(x, y + 12, 14, 80, '#d8c9b0', 3, 40)
    anello(x, y, 32, 0.4, '#ffe9a8', 'caldo', false)
    suono.suona('costruisci')
  }
  fx.raccolto = (x, y, tipo) => {
    const colore = tipo === 'forziere' || tipo === 'oro' || tipo === 'furia' ? '#ffcf4a' : COLORI[tipo] || '#fff'
    spruzzo(x, y, 18, 120, colore, 2.8)
    anello(x, y, 40, 0.45, colore, 'caldo', false)
    suono.suona('raccogli')
  }

  fx.aggiorna = (dt) => {
    for (const g of granelli) {
      if (g.t <= 0) continue
      g.t -= dt
      g.x += g.vx * dt
      g.y += g.vy * dt
      g.vx *= 1 - 2.5 * dt
      g.vy += g.peso * dt
    }
    for (const e of [anelli, saette, colonne, lanci, anime, numeri]) for (let i = 0; i < e.length; i++) if (e[i].t > 0) e[i].t -= dt
    fx.scossa = Math.max(0, fx.scossa - dt)
    fx.rosso = Math.max(0, fx.rosso - dt * 1.8)
    fx.bianco = Math.max(0, fx.bianco - dt * 2)
  }

  // Le macchie per terra: sotto ai nemici.
  fx.disegnaSotto = (ctx, p, S) => {
    for (const z of p.pozze) {
      if (!z.attivo) continue
      const svanisce = Math.min(1, z.resta * 2, (z.durata - z.resta) * 6 + 0.2)
      const fuoco = z.aspetto === 'fiamma'
      ctx.globalAlpha = 0.4 * svanisce
      ctx.fillStyle = fuoco ? '#ff7b2b' : '#7fbf35'
      ctx.beginPath()
      ctx.ellipse(z.x, z.y, z.raggio, z.raggio * 0.82, 0, 0, TAU)
      ctx.fill()
      ctx.globalAlpha = 0.5 * svanisce
      ctx.fillStyle = fuoco ? '#ffcf4a' : '#c6f04f'
      for (let i = 0; i < 5; i++) {
        const fase = (p.tempo * 0.8 + i * 0.37) % 1
        const a = i * 2.4 + z.x
        ctx.beginPath()
        ctx.arc(z.x + Math.cos(a) * z.raggio * 0.6, z.y + Math.sin(a) * z.raggio * 0.5 - fase * 5, 3 * (1 - fase) + 0.5, 0, TAU)
        ctx.fill()
      }
    }
    ctx.globalAlpha = 1
  }

  fx.disegnaSopra = (ctx, S) => {
    ctx.globalCompositeOperation = 'lighter'
    for (const a of anelli) {
      if (a.t <= 0 || !a.alone) continue
      ctx.globalAlpha = (a.t / a.max) * 0.55
      const r = a.r * 1.25
      ctx.drawImage(S.bagliori[a.alone], a.x - r, a.y - r, r * 2, r * 2)
    }
    ctx.globalCompositeOperation = 'source-over'
    for (const a of anelli) {
      if (a.t <= 0) continue
      const k = 1 - a.t / a.max
      const r = a.r * (1 - (1 - k) * (1 - k))
      ctx.globalAlpha = (1 - k) * (a.pieno ? 0.3 : 0.14)
      ctx.fillStyle = a.colore
      ctx.beginPath()
      ctx.arc(a.x, a.y, r, 0, TAU)
      ctx.fill()
      ctx.globalAlpha = (1 - k) * 0.9
      ctx.strokeStyle = a.colore
      ctx.lineWidth = 3.4 * (1 - k) + 0.6
      ctx.stroke()
    }
    for (const c of colonne) {
      if (c.t <= 0) continue
      const k = c.t / c.max
      ctx.globalAlpha = k * 0.75
      ctx.fillStyle = '#fff4fb'
      const l = c.r * (0.25 + k * 0.5)
      ctx.fillRect(c.x - l / 2, c.y - 260, l, 260)
      ctx.globalAlpha = k * 0.3
      ctx.fillRect(c.x - l, c.y - 260, l * 2, 260)
    }
    for (const s of saette) {
      if (s.t <= 0) continue
      const k = s.t / 0.17
      for (let strato = 0; strato < 2; strato++) {
        ctx.globalAlpha = k * (strato ? 1 : 0.45)
        ctx.strokeStyle = strato ? '#fffbe0' : COLORI.fulmine
        ctx.lineWidth = strato ? 1.6 : 5
        ctx.beginPath()
        ctx.moveTo(s.x1, s.y1)
        const passi = 5
        const dx = s.x2 - s.x1
        const dy = s.y2 - s.y1
        const lung = Math.hypot(dx, dy) || 1
        for (let i = 1; i < passi; i++) {
          const o = Math.sin(s.seme + i * 47.3) * Math.min(11, lung * 0.18)
          ctx.lineTo(s.x1 + (dx * i) / passi - (dy / lung) * o, s.y1 + (dy * i) / passi + (dx / lung) * o)
        }
        ctx.lineTo(s.x2, s.y2)
        ctx.stroke()
      }
    }
    for (const l of lanci) {
      if (l.t <= 0) continue
      const k = 1 - l.t / l.max
      ctx.globalAlpha = 1
      ctx.fillStyle = l.colore
      ctx.beginPath()
      ctx.arc(l.x1 + (l.x2 - l.x1) * k, l.y1 + (l.y2 - l.y1) * k - Math.sin(k * Math.PI) * 26, 3.4, 0, TAU)
      ctx.fill()
    }
    for (const g of granelli) {
      if (g.t <= 0) continue
      ctx.globalAlpha = Math.min(1, (g.t / g.max) * 1.6)
      ctx.fillStyle = g.colore
      const r = g.r * (0.4 + (0.6 * g.t) / g.max)
      ctx.fillRect(g.x - r, g.y - r, r * 2, r * 2)
    }
    for (const a of anime) {
      if (a.t <= 0) continue
      const k = 1 - a.t / a.max
      const e = k * k
      const x = a.x + (TORRE_X - a.x) * e + Math.sin(k * Math.PI) * a.curva
      const y = a.y + (TORRE_Y - 20 - a.y) * e - Math.sin(k * Math.PI) * 18
      ctx.globalAlpha = 0.95
      ctx.fillStyle = '#8ff0ff'
      ctx.beginPath()
      ctx.arc(x, y, 2.4, 0, TAU)
      ctx.fill()
    }
    ctx.textAlign = 'center'
    ctx.lineJoin = 'round'
    for (const v of numeri) {
      if (v.t <= 0) continue
      const k = 1 - v.t / grafica.numeri.durata_s
      ctx.globalAlpha = k > 0.6 ? (1 - k) / 0.4 : 1
      ctx.font = (v.critico ? '800 15px ' : '700 11px ') + 'system-ui, sans-serif'
      ctx.lineWidth = 3
      ctx.strokeStyle = grafica.contorno
      ctx.fillStyle = v.critico ? '#ffd23d' : '#ffffff'
      const y = v.y - grafica.numeri.salita * (1 - (1 - k) * (1 - k))
      ctx.strokeText(v.testo, v.x, y)
      ctx.fillText(v.testo, v.x, y)
    }
    ctx.globalAlpha = 1
  }
  fx.coloreScuola = (s) => scuole[s].colore
  return fx
}

export { copia }
