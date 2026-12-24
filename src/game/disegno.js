// La scena. Dal basso verso l'alto: terreno (cotto una volta per atto), segni
// per terra, tutto quello che sta in piedi ordinato per altezza, proiettili,
// effetti, luci.

import { partita as regole, edifici, grafica, armi } from './config.js'
import {
  COLONNE, RIGHE, CELLA, LARGHEZZA, ALTEZZA, TORRE_X, TORRE_Y, TORRE_C, TORRE_R, centroX, centroY, indiceCella, sottoIndice, sottoX, sottoY
} from './villaggio.js'
import { tela, copia } from './sprite.js'
import { divieto } from './partita.js'
import { atto } from './nemici.js'
import { ondate } from './config.js'

const TAU = Math.PI * 2
const quale = (n) => ondate.atti.indexOf(atto(Math.max(1, n)))

// Un rumore ripetibile per spargere erba e sassi senza che ballino.
const tiro = (i) => {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453
  return s - Math.floor(s)
}

function cuociTerreno(p, vista, colori) {
  const [c, x] = tela(vista.largo / vista.scala, vista.alto / vista.scala, vista.scala * vista.densita)
  x.translate(vista.ox, vista.oy)
  const X0 = -vista.ox
  const Y0 = -vista.oy
  const L = vista.largo / vista.scala
  const H = vista.alto / vista.scala
  x.fillStyle = colori.erba
  x.fillRect(X0, Y0, L, H)
  for (let i = 0; i < 260; i++) {
    x.fillStyle = tiro(i) > 0.5 ? colori.erba2 : colori.erba3
    x.globalAlpha = 0.28
    x.beginPath()
    x.ellipse(X0 + tiro(i + 1000) * L, Y0 + tiro(i + 2000) * H, 14 + tiro(i + 3000) * 34, 8 + tiro(i + 4000) * 18, tiro(i) * 3, 0, TAU)
    x.fill()
  }
  x.globalAlpha = 1

  // Le strade: dalla torre ai quattro lati, seguendo i posti liberi, piu' un
  // sentiero fino a ogni porta di casa.
  const s = p.strade
  const tracce = []
  const segui = (px, py) => {
    const punti = [[px, py]]
    let i = sottoIndice(px, py)
    for (let k = 0; k < 90; k++) {
      const poi = s.torre[0][i]
      if (poi < 0 || poi === i) break
      i = poi
      punti.push([sottoX(i), sottoY(i)])
      if (Math.hypot(sottoX(i) - TORRE_X, sottoY(i) - TORRE_Y) < 30) break
    }
    tracce.push(punti)
  }
  segui(LARGHEZZA * 0.5, -40); segui(LARGHEZZA * 0.5, ALTEZZA + 40); segui(-30, ALTEZZA * 0.42); segui(LARGHEZZA + 30, ALTEZZA * 0.58)
  segui(LARGHEZZA * 0.2, -40); segui(LARGHEZZA * 0.82, ALTEZZA + 40)
  for (const k of p.villaggio.case) segui(centroX(k.c), centroY(k.r) + CELLA * 0.75)
  const traccia = (punti) => {
    x.beginPath()
    x.moveTo(punti[0][0], punti[0][1])
    for (let i = 1; i < punti.length - 1; i++) x.quadraticCurveTo(punti[i][0], punti[i][1], (punti[i][0] + punti[i + 1][0]) / 2, (punti[i][1] + punti[i + 1][1]) / 2)
    x.stroke()
  }
  x.lineCap = x.lineJoin = 'round'
  for (const [colore, spesso] of [[colori.strada2, 24], [colori.strada, 18]]) {
    x.strokeStyle = colore
    x.fillStyle = colore
    x.lineWidth = spesso
    for (const t of tracce) traccia(t)
    x.beginPath()
    x.ellipse(TORRE_X, TORRE_Y + 10, 34 + spesso, 26 + spesso * 0.8, 0, 0, TAU)
    x.fill()
  }
  for (let i = 0; i < 200; i++) {
    const a = X0 + tiro(i + 50) * L
    const b = Y0 + tiro(i + 90) * H
    if (tiro(i + 7) < 0.7) {
      x.strokeStyle = tiro(i) > 0.5 ? colori.erba2 : colori.erba3
      x.lineWidth = 1.4
      x.beginPath()
      x.moveTo(a - 2.5, b - 4); x.lineTo(a, b); x.lineTo(a + 0.4, b - 5.5); x.moveTo(a, b); x.lineTo(a + 3, b - 3.6)
      x.stroke()
    } else {
      x.fillStyle = ['#f2d86b', '#e98aa5', '#dfe7ee'][i % 3]
      x.globalAlpha = 0.75
      x.beginPath(); x.arc(a, b, 1.5, 0, TAU); x.fill()
      x.globalAlpha = 1
    }
  }

  // Il bosco tutt'attorno: e' da li' che escono.
  const alberi = []
  const passo = 17
  for (let b = Y0 - 20; b < Y0 + H + 40; b += passo) {
    for (let a = X0 - 20; a < X0 + L + 20; a += passo) {
      const i = Math.round(a * 3.1 + b * 7.7)
      const px = a + (tiro(i) - 0.5) * 16
      const py = b + (tiro(i + 5) - 0.5) * 16
      const fuori = Math.max(-px, px - LARGHEZZA, -py, py - ALTEZZA)
      if (fuori < 2 + tiro(i + 9) * 12) continue
      if (fuori < 26 && tiro(i + 11) < 0.35) continue
      alberi.push([px, py, 11 + tiro(i + 3) * 9, i])
    }
  }
  alberi.sort((a, b) => a[1] - b[1])
  for (const [a, b, r, i] of alberi) {
    x.fillStyle = colori.bosco3
    x.beginPath(); x.ellipse(a, b + r * 0.5, r * 1.1, r * 0.7, 0, 0, TAU); x.fill()
    x.fillStyle = tiro(i + 2) > 0.5 ? colori.bosco : colori.bosco2
    x.beginPath(); x.moveTo(a, b - r * 1.9); x.lineTo(a + r * 0.95, b + r * 0.4); x.lineTo(a - r * 0.95, b + r * 0.4); x.closePath(); x.fill()
    x.beginPath(); x.moveTo(a, b - r * 2.5); x.lineTo(a + r * 0.7, b - r * 0.5); x.lineTo(a - r * 0.7, b - r * 0.5); x.closePath(); x.fill()
  }
  x.fillStyle = colori.velo
  x.fillRect(X0, Y0, L, H)
  const g = x.createRadialGradient(TORRE_X, TORRE_Y, 130, TORRE_X, TORRE_Y, Math.max(L, H) * 0.62)
  g.addColorStop(0, 'rgba(0,0,0,0)')
  g.addColorStop(1, colori.ombra)
  x.fillStyle = g
  x.fillRect(X0, Y0, L, H)
  return c
}

const coda = []
const perY = (a, b) => a.yy - b.yy
const torreFinta = { yy: TORRE_Y + 20, cosa: 'torre' }

export function creaScena() {
  let terreno = null
  let chiaveTerreno = ''

  function ombra(ctx, x, y, rx) {
    ctx.beginPath()
    ctx.ellipse(x, y, rx, rx * 0.42, 0, 0, TAU)
    ctx.fill()
  }

  function nemico(ctx, S, n, tempo) {
    const z = S.nemico(n)
    const fermo = n.congelato > 0
    const corsa = fermo ? 0 : Math.sin(tempo * (6 + n.velocita * 0.09) + n.fase)
    const vola = n.def.volante
    const salto = vola ? Math.sin(tempo * 4 + n.fase) * 3 - 9 : -Math.abs(corsa) * 2.2
    const colpo = n.affondo > 0 ? Math.sin((n.affondo / 0.18) * Math.PI) * 5 * n.guarda : 0
    const schiaccio = 1 + corsa * 0.04
    const l = z.lato
    const x = n.x - l / 2 + colpo
    const y = n.y - z.dy + salto + l * (1 - schiaccio) * 0.7
    const base = n.guarda < 0 ? z.s : z.d
    const lato = n.guarda < 0 ? 's' : 'd'
    ctx.drawImage(base, x, y, l, l * schiaccio)
    if (n.lampo > 0) {
      ctx.globalAlpha = Math.min(0.75, n.lampo * 6)
      ctx.drawImage(z.bianco[lato], x, y, l, l * schiaccio)
      ctx.globalAlpha = 1
    }
    if (fermo || n.gelo > 0) {
      ctx.globalAlpha = fermo ? 0.72 : 0.36
      ctx.drawImage(z.gelo[lato], x, y, l, l * schiaccio)
      ctx.globalAlpha = 1
    } else if (n.veleno > 0) {
      ctx.globalAlpha = 0.16 + n.velenoPile * 0.05
      ctx.drawImage(z.veleno[lato], x, y, l, l * schiaccio)
      ctx.globalAlpha = 1
    }
    if (n.fuoco > 0) {
      const f = Math.sin(tempo * 17 + n.fase) * 1.4
      ctx.fillStyle = '#ff7b2b'
      ctx.beginPath(); ctx.ellipse(n.x + 3, n.y - n.raggio * 0.9 + salto, 3, 5.4 + f, 0, 0, TAU); ctx.fill()
      ctx.fillStyle = '#ffe07a'
      ctx.beginPath(); ctx.ellipse(n.x + 3, n.y - n.raggio * 0.8 + salto, 1.5, 3 + f * 0.6, 0, 0, TAU); ctx.fill()
    }
    if (n.capo || (n.vita < n.vitaMassima && n.vitaMassima > 60 && n.raggio > 11)) {
      const w = n.raggio * 2
      const by = n.y - z.dy * 0.92 + salto
      ctx.fillStyle = '#1a1220'
      ctx.fillRect(n.x - w / 2 - 1, by - 1, w + 2, 5)
      ctx.fillStyle = n.campione ? '#ffcf4a' : '#ff5a4a'
      ctx.fillRect(n.x - w / 2, by, (w * Math.max(0, n.vita)) / n.vitaMassima, 3)
    }
  }

  function struttura(ctx, S, s, p, tempo) {
    const trema = s.scossa > 0 ? Math.sin(tempo * 90) * 1.6 : 0
    const x = centroX(s.c) + trema
    const y = centroY(s.r)
    if (!s.viva) return copia(ctx, S.edifici.macerie[0], x, y)
    if (s.tipo === 'casa') copia(ctx, S.case[s.variante], x, y)
    else if (s.tipo === 'muro') {
      const m = S.muro[s.livello - 1]
      const lato = (c, r) => p.strutture.some((v) => v.viva && v.tipo === 'muro' && v.c === c && v.r === r)
      if (lato(s.c, s.r - 1)) copia(ctx, m.alto, x, y - CELLA / 2)
      if (lato(s.c + 1, s.r)) copia(ctx, m.largo, x + CELLA / 2, y)
      copia(ctx, m.nodo, x, y)
    } else {
      const da = p.tempo - s.scatto
      const rinculo = da < 0.16 ? 1 + 0.07 * (1 - da / 0.16) : 1
      const z = S.edifici[s.tipo][s.livello - 1]
      ctx.drawImage(z.c, x - z.ox * rinculo, y + 18 - (z.oy + 18) * rinculo, z.larg * rinculo, z.alt * rinculo)
    }
    if (s.vita < s.vitaMassima - 0.5) {
      ctx.fillStyle = '#1a1220'
      ctx.fillRect(x - 15, y + 19, 30, 5)
      const q = s.vita / s.vitaMassima
      ctx.fillStyle = q > 0.5 ? '#8fd13c' : q > 0.25 ? '#ffcf4a' : '#ff5a4a'
      ctx.fillRect(x - 14, y + 20, 28 * q, 3)
    }
  }

  function cerchio(ctx, x, y, r, colore) {
    ctx.fillStyle = 'rgba(' + colore + ',0.10)'
    ctx.strokeStyle = 'rgba(' + colore + ',0.75)'
    ctx.lineWidth = 1.6
    ctx.setLineDash([7, 6])
    ctx.beginPath()
    ctx.arc(x, y, r, 0, TAU)
    ctx.fill()
    ctx.stroke()
    ctx.setLineDash([])
  }

  // Il percorso che farebbero **adesso**, col borgo com'e'. Metti un muro e lo
  // vedi cambiare: e' la spiegazione di tutto il gioco senza scrivere una riga.
  function percorsi(ctx, p, tempo) {
    ctx.save()
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    for (const lato of p.lati) {
      for (let v = 0; v < 3; v++) {
        const q = 0.22 + v * 0.28
        let x = lato === 'sinistra' ? -4 : lato === 'destra' ? LARGHEZZA + 4 : LARGHEZZA * q
        let y = lato === 'sopra' ? -4 : lato === 'sotto' ? ALTEZZA + 4 : ALTEZZA * q
        ctx.beginPath()
        ctx.moveTo(x, y)
        let i = sottoIndice(x, y)
        const campo = p.strade.torre[v % p.strade.torre.length]
        ctx.lineTo(sottoX(i), sottoY(i))
        for (let k = 0; k < 120; k++) {
          const poi = campo[i]
          if (poi < 0 || poi === i) break
          const nx = sottoX(poi)
          const ny = sottoY(poi)
          x = sottoX(i)
          y = sottoY(i)
          ctx.quadraticCurveTo(x, y, (x + nx) / 2, (y + ny) / 2)
          i = poi
          if (Math.hypot(nx - TORRE_X, ny - TORRE_Y) < 34) break
        }
        ctx.setLineDash([])
        ctx.strokeStyle = 'rgba(30,8,14,0.35)'
        ctx.lineWidth = 5
        ctx.stroke()
        ctx.setLineDash([2, 11])
        ctx.lineDashOffset = -tempo * 26
        ctx.strokeStyle = grafica.strada_nemica
        ctx.lineWidth = 4
        ctx.globalAlpha = 0.9
        ctx.stroke()
        ctx.globalAlpha = 1
      }
    }
    ctx.restore()
  }

  function frecce(ctx, p, tempo) {
    const m = Math.sin(tempo * 4) * 4
    for (const lato of p.lati) {
      let x = LARGHEZZA / 2
      let y = ALTEZZA / 2
      let a = 0
      if (lato === 'sopra') { y = 12 + m; a = Math.PI / 2 }
      if (lato === 'sotto') { y = ALTEZZA - 12 - m; a = -Math.PI / 2 }
      if (lato === 'sinistra') { x = 18 + m; a = 0 }
      if (lato === 'destra') { x = LARGHEZZA - 18 - m; a = Math.PI }
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(a)
      ctx.fillStyle = grafica.strada_nemica
      ctx.strokeStyle = grafica.contorno
      ctx.lineWidth = 3
      ctx.lineJoin = 'round'
      ctx.beginPath()
      ctx.moveTo(16, 0); ctx.lineTo(-2, -15); ctx.lineTo(-2, -6); ctx.lineTo(-14, -6); ctx.lineTo(-14, 6); ctx.lineTo(-2, 6); ctx.lineTo(-2, 15)
      ctx.closePath()
      ctx.stroke()
      ctx.fill()
      ctx.restore()
    }
  }

  return function disegna(ctx, p, vista, S, fx, mano, tempo) {
    const n = quale(p.fase === 'quiete' ? p.ondata + 1 : p.ondata)
    const chiave = n + ':' + vista.largo + 'x' + vista.alto + ':' + p.seme
    if (chiave !== chiaveTerreno) {
      terreno = cuociTerreno(p, vista, grafica.atti[n])
      chiaveTerreno = chiave
    }
    const k = vista.scala * vista.densita
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.drawImage(terreno, 0, 0)
    const sx = fx.scossa > 0 ? Math.sin(tempo * 71) * fx.scossa * 9 : 0
    const sy = fx.scossa > 0 ? Math.cos(tempo * 83) * fx.scossa * 9 : 0
    ctx.setTransform(k, 0, 0, k, (vista.ox + sx) * k, (vista.oy + sy) * k)
    const quiete = p.fase === 'quiete'

    if (quiete) percorsi(ctx, p, tempo)
    // I posti dove si puo' costruire si vedono solo con qualcosa in mano.
    if (quiete && mano.tipo) {
      ctx.fillStyle = 'rgba(' + grafica.posto_valido + ',' + (0.5 + Math.sin(tempo * 5) * 0.15) + ')'
      for (let r = 0; r < RIGHE; r++) for (let c = 0; c < COLONNE; c++) {
        if (divieto(p, mano.tipo, c, r)) continue
        ctx.beginPath()
        ctx.arc(centroX(c), centroY(r), 7, 0, TAU)
        ctx.fill()
      }
    }
    fx.disegnaSotto(ctx, p, S)
    for (const s of p.strutture) if (s.viva && s.tipo === 'spine') struttura(ctx, S, s, p, tempo)

    coda.length = 0
    ctx.fillStyle = 'rgba(10,8,18,0.32)'
    for (const s of p.strutture) {
      if (s.tipo === 'spine' && s.viva) continue
      s.yy = centroY(s.r) + 17
      s.cosa = 'struttura'
      if (s.viva) ombra(ctx, centroX(s.c), s.yy, 22)
      coda.push(s)
    }
    for (const o of p.villaggio.ostacoli) {
      o.yy = centroY(o.r) + 16
      o.cosa = 'ostacolo'
      ombra(ctx, centroX(o.c), o.yy, 16)
      coda.push(o)
    }
    for (const v of p.vivi) {
      if (!v.attivo) continue
      v.yy = v.y + v.raggio + (v.def.volante ? 40 : 0)
      v.cosa = 'nemico'
      ombra(ctx, v.x, v.y + v.raggio * 0.95, v.raggio * 0.95)
      coda.push(v)
    }
    coda.push(torreFinta)
    coda.sort(perY)
    for (const e of coda) {
      if (e.cosa === 'nemico') nemico(ctx, S, e, tempo)
      else if (e.cosa === 'struttura') struttura(ctx, S, e, p, tempo)
      else if (e.cosa === 'ostacolo') copia(ctx, S.ostacoli[e.variante], centroX(e.c), centroY(e.r))
      else copia(ctx, S.torre, TORRE_X + (fx.rosso > 0.1 ? Math.sin(tempo * 80) * fx.rosso * 2 : 0), TORRE_Y)
    }

    // Luci calde: finestre, bracieri, fuochi.
    ctx.globalCompositeOperation = 'lighter'
    ctx.globalAlpha = 0.34 + Math.sin(tempo * 7) * 0.03
    ctx.drawImage(S.bagliori.caldo, TORRE_X - 80, TORRE_Y - 90, 160, 160)
    ctx.globalAlpha = 0.26
    for (const s of p.strutture) {
      if (!s.viva || s.tipo === 'muro' || s.tipo === 'spine') continue
      const b = s.tipo === 'casa' || s.tipo === 'arcieri' || s.tipo === 'mercato' ? 'caldo' : { braciere: 'fuoco', obelisco: 'gelo', spira: 'fulmine', alambicco: 'veleno', cappella: 'sacro' }[s.tipo]
      ctx.drawImage(S.bagliori[b], centroX(s.c) - 38, centroY(s.r) - 40, 76, 76)
    }
    ctx.globalAlpha = 0.55
    for (const b of p.proiettili) {
      if (!b.attivo) continue
      const l = b.e.aspetto === 'fuoco' ? 'fuoco' : b.e.aspetto === 'ghiaccio' ? 'gelo' : b.e.aspetto === 'luce' ? 'sacro' : null
      if (l) ctx.drawImage(S.bagliori[l], b.x - 22 * b.scala, b.y - 22 * b.scala, 44 * b.scala, 44 * b.scala)
    }
    ctx.globalCompositeOperation = 'source-over'
    ctx.globalAlpha = 1

    if (!quiete) {
      for (const a of p.armi) {
        const e = a.e
        if (e.tipo !== 'orbita') continue
        const z = e.aspetto === 'ascia' ? S.ascia : S.globo
        const lato = e.area * 2.5
        for (let i = 0; i < e.colpi; i++) {
          const an = a.angolo + (i / e.colpi) * TAU
          ctx.save()
          ctx.translate(TORRE_X + Math.cos(an) * e.orbita, TORRE_Y + Math.sin(an) * e.orbita)
          if (e.aspetto === 'ascia') ctx.rotate(tempo * 13)
          ctx.drawImage(z.c, -lato / 2, -lato / 2, lato, lato)
          ctx.restore()
        }
      }
    }
    for (const b of p.proiettili) {
      if (!b.attivo) continue
      const z = S.proiettili[b.e.aspetto]
      ctx.save()
      ctx.translate(b.x, b.y)
      ctx.rotate(Math.atan2(b.vy, b.vx))
      if (b.scala !== 1) ctx.scale(b.scala, b.scala)
      ctx.drawImage(z.c, -z.ox, -z.oy, z.larg, z.alt)
      ctx.restore()
    }
    for (const f of p.forzieri) copia(ctx, S.forziere, f.x, f.y + Math.sin(tempo * 20) * 1.4)
    for (const a of p.ampolle) {
      const eta = p.tempo - a.nata
      const y = a.y + Math.sin(tempo * 3 + a.x) * 2.4 - (eta >= 0 && eta < 0.3 ? Math.sin((eta / 0.3) * Math.PI) * 16 : 0)
      ctx.globalCompositeOperation = 'lighter'
      ctx.globalAlpha = 0.7 + Math.sin(tempo * 5) * 0.2
      ctx.drawImage(S.bagliori[{ fuoco: 'fuoco', gelo: 'gelo', cura: 'rosso', furia: 'caldo', oro: 'caldo' }[a.tipo]], a.x - 32, y - 32, 64, 64)
      ctx.globalCompositeOperation = 'source-over'
      ctx.globalAlpha = 1
      copia(ctx, S.ampolle[a.tipo], a.x, y)
    }
    fx.disegnaSopra(ctx, S)

    if (quiete) {
      frecce(ctx, p, tempo)
      if (mano.scelta) {
        const s = mano.scelta
        const e = s.e
        const x = centroX(s.c)
        const y = centroY(s.r)
        ctx.strokeStyle = '#ffe9a8'
        ctx.lineWidth = 2.4
        ctx.beginPath(); ctx.arc(x, y, 25 + Math.sin(tempo * 6), 0, TAU); ctx.stroke()
        if (e && (e.gittata || e.raggio)) cerchio(ctx, x, y, e.tipo === 'nova' ? e.raggio : e.gittata, grafica.posto_valido)
      }
      if (mano.tipo && mano.c !== null) {
        const x = centroX(mano.c)
        const y = centroY(mano.r)
        const no = divieto(p, mano.tipo, mano.c, mano.r)
        const def = edifici[mano.tipo]
        const portata = def.tipo === 'nova' ? def.raggio : def.gittata || 0
        if (portata) cerchio(ctx, x, y, portata, no ? '255,90,74' : grafica.posto_valido)
        ctx.globalAlpha = 0.75
        copia(ctx, mano.tipo === 'muro' ? S.muro[0].nodo : S.edifici[mano.tipo][0], x, y)
        ctx.globalAlpha = 1
      }
      if (mano.torre) {
        for (const a of p.armi) {
          const r = armi[a.id].tipo === 'orbita' ? a.e.orbita + a.e.area : a.e.tipo === 'nova' ? a.e.raggio : a.e.gittata
          cerchio(ctx, TORRE_X, TORRE_Y, r, grafica.posto_valido)
        }
      }
    }
    ctx.setTransform(vista.densita, 0, 0, vista.densita, 0, 0)
    if (p.furia > 0) {
      ctx.fillStyle = 'rgba(255,200,60,' + (0.07 + Math.sin(tempo * 12) * 0.03) + ')'
      ctx.fillRect(0, 0, vista.largo, vista.alto)
    }
    const paura = p.fase === 'ondata' ? Math.max(0, 0.35 - p.vita / p.vitaMassima) : 0
    const rosso = Math.min(0.5, fx.rosso * 0.35 + paura)
    if (rosso > 0.01) {
      const g = ctx.createRadialGradient(vista.largo / 2, vista.alto / 2, vista.largo * 0.35, vista.largo / 2, vista.alto / 2, vista.alto * 0.65)
      g.addColorStop(0, 'rgba(200,20,20,0)')
      g.addColorStop(1, 'rgba(200,20,20,' + rosso + ')')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, vista.largo, vista.alto)
    }
  }
}

export function calcolaVista(largo, alto, densita, sopra = 0, sotto = 0) {
  const M = grafica.margini
  const libero = alto - M.alto - M.basso - sopra - sotto
  const scala = Math.min(largo / LARGHEZZA, libero / ALTEZZA)
  return { largo, alto, densita, scala, ox: (largo / scala - LARGHEZZA) / 2, oy: (M.alto + sopra + (libero - ALTEZZA * scala) * 0.3) / scala }
}

export { indiceCella, TORRE_C, TORRE_R, regole }
