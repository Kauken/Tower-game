// La scena. Il terreno si dipinge una volta sola e poi si copia; il resto si
// disegna riga per riga, dall'alto in basso, cosi' chi sta davanti copre.

import aspetto from '../../config/aspetto.json'
import { valle, edifici, LARGA, ALTA, CELLA as C } from './config.js'
import { indice, colonna, riga, acqua, aperta, assetato, siMette } from './partita.js'
import { creaSprite, copia, fiore, semina } from './sprite.js'

const T = Math.PI * 2
const W = LARGA * C
const H = ALTA * C
const rumore = (a, b = 0) => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453
  return s - Math.floor(s)
}

// Il centro del ruscello, riga per riga.
const fiume = []
for (let r = 0; r < ALTA; r++) {
  let somma = 0
  let n = 0
  for (let c = 0; c < LARGA; c++) if (acqua(indice(c, r))) {
    somma += c + 0.5
    n++
  }
  if (n) fiume.push([(somma / n) * C, (r + 0.5) * C, n])
}
const corso = (g, largo) => {
  g.beginPath()
  g.moveTo(fiume[0][0], -40)
  for (let k = 0; k < fiume.length - 1; k++) {
    const a = fiume[k]
    const b = fiume[k + 1]
    g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
  }
  const u = fiume[fiume.length - 1]
  g.lineTo(u[0] - 50, u[1] + 60)
  g.lineWidth = largo
  g.stroke()
}

function dipingiTerreno(scala) {
  const c = document.createElement('canvas')
  c.width = W * scala
  c.height = H * scala
  const g = c.getContext('2d')
  g.scale(scala, scala)
  g.lineCap = g.lineJoin = 'round'
  const sfondo = g.createLinearGradient(0, 0, 0, H)
  sfondo.addColorStop(0, '#6fc9a0')
  sfondo.addColorStop(0.2, '#8fd06a')
  sfondo.addColorStop(0.38, '#9bd85c')
  sfondo.addColorStop(0.44, '#7fd05a')
  sfondo.addColorStop(0.7, '#74cc5c')
  sfondo.addColorStop(1, '#5fc270')
  g.fillStyle = sfondo
  g.fillRect(0, 0, W, H)
  const caso = semina(11)
  const macchia = (x, y, r, col, a) => {
    const f = g.createRadialGradient(x, y, 0, x, y, r)
    f.addColorStop(0, col)
    f.addColorStop(1, col + '00')
    g.globalAlpha = a
    g.fillStyle = f
    g.fillRect(x - r, y - r, r * 2, r * 2)
    g.globalAlpha = 1
  }
  for (let k = 0; k < 90; k++) macchia(caso() * W, caso() * H, 50 + caso() * 110, k % 2 ? '#b8ec6c' : '#48b35e', 0.34)
  // ciuffi e fiorellini
  for (let k = 0; k < 900; k++) {
    const x = caso() * W
    const y = caso() * H
    g.strokeStyle = k % 3 ? 'rgba(52,150,78,.42)' : 'rgba(214,250,140,.6)'
    g.lineWidth = 2
    g.beginPath()
    g.moveTo(x - 3, y)
    g.lineTo(x - 5, y - 5)
    g.moveTo(x, y)
    g.lineTo(x, y - 7)
    g.moveTo(x + 3, y)
    g.lineTo(x + 5, y - 5)
    g.stroke()
  }
  const mazzi = [['#ffffff', '#ffd34d'], ['#ffb3cc', '#fff0b0'], ['#ffe066', '#ff9d4d'], ['#b9ccff', '#ffffff'], ['#ff9b80', '#ffe59a']]
  for (let k = 0; k < 46; k++) {
    const x = caso() * W
    const y = caso() * H
    const m = mazzi[(caso() * 5) | 0]
    for (let j = 0; j < 3 + caso() * 5; j++) fiore(g, x + (caso() - 0.5) * 54, y + (caso() - 0.5) * 34, 1.7 + caso() * 0.9, ...m)
  }
  // il sentiero fra la casa e il grande albero
  for (const [largo, col] of [[34, '#d9bd7c'], [26, '#f0d999'], [14, '#f8e6b2']]) {
    g.strokeStyle = col
    g.lineWidth = largo
    g.beginPath()
    g.moveTo(6 * C, 17.1 * C)
    g.bezierCurveTo(6 * C, 18.6 * C, 8 * C, 20.9 * C, 10.5 * C, 20.3 * C)
    g.stroke()
  }
  // il ruscello
  for (const [largo, col] of [[C * 2 + 30, 'rgba(52,140,76,.5)'], [C * 2 + 20, '#e6c987'], [C * 2 + 10, '#fbe9b8'], [C * 2 - 2, '#3fa9dc'], [C * 2 - 12, '#56bfe9'], [C * 2 - 40, '#74d2f4']]) {
    g.strokeStyle = col
    corso(g, largo)
  }
  for (let k = 0; k < fiume.length; k += 1) for (const s of [-1, 1]) if (rumore(k, s) < 0.6) {
    const x = fiume[k][0] + s * (C + 6 + rumore(k, s + 5) * 8)
    const y = fiume[k][1] + (rumore(k, s + 9) - 0.5) * 30
    if (rumore(k, s + 3) < 0.5) {
      g.fillStyle = '#93a0ba'
      g.beginPath()
      g.ellipse(x, y, 8, 6, 0, 0, T)
      g.fill()
      g.fillStyle = '#ccd5e6'
      g.beginPath()
      g.ellipse(x - 1.5, y - 2, 5.4, 3.4, 0, 0, T)
      g.fill()
    } else for (let j = -2; j < 3; j++) {
      g.strokeStyle = j % 2 ? '#3f9d4c' : '#6cc04f'
      g.lineWidth = 2.6
      g.beginPath()
      g.moveTo(x + j * 2.4, y + 3)
      g.quadraticCurveTo(x + j * 2.6, y - 8, x + j * 4.4, y - 16 - (j % 2) * 4)
      g.stroke()
      if (j === 0) {
        g.strokeStyle = '#8a5a3c'
        g.lineWidth = 4
        g.beginPath()
        g.moveTo(x, y - 17)
        g.lineTo(x, y - 24)
        g.stroke()
      }
    }
  }
  return c
}

export function creaScena(densita) {
  const scala = Math.min(aspetto.limiti.disegni, Math.max(1.5, densita))
  const S = creaSprite(scala)
  const terreno = dipingiTerreno(Math.min(2, scala))
  const scossa = new Float32Array(LARGA * ALTA)
  const nata = new Float32Array(LARGA * ALTA).fill(1)
  const cadute = []
  const ombraNuvola = (() => {
    const c = document.createElement('canvas')
    c.width = c.height = 128
    const g = c.getContext('2d')
    for (const [x, y, r] of [[45, 66, 42], [80, 60, 44], [64, 74, 44]]) {
      const f = g.createRadialGradient(x, y, 0, x, y, r)
      f.addColorStop(0, 'rgba(30,70,90,.5)')
      f.addColorStop(1, 'rgba(30,70,90,0)')
      g.fillStyle = f
      g.fillRect(0, 0, 128, 128)
    }
    return c
  })()
  const alone = (() => {
    const c = document.createElement('canvas')
    c.width = c.height = 64
    const g = c.getContext('2d')
    const f = g.createRadialGradient(32, 32, 0, 32, 32, 32)
    f.addColorStop(0, 'rgba(255,214,130,.9)')
    f.addColorStop(0.4, 'rgba(255,180,90,.35)')
    f.addColorStop(1, 'rgba(255,170,80,0)')
    g.fillStyle = f
    g.fillRect(0, 0, 64, 64)
    return c
  })()

  const scena = { S, terreno, cadute }
  scena.scuoti = (i, quanto = 1) => (scossa[i] = quanto)
  scena.nasce = (i) => (nata[i] = 0)
  scena.cade = (i, specie) => cadute.push({ i, specie, t: 0, verso: Math.random() < 0.5 ? -1 : 1 })

  scena.avanza = (dt) => {
    for (let i = 0; i < scossa.length; i++) {
      if (scossa[i] > 0) scossa[i] = Math.max(0, scossa[i] - dt * 3.4)
      if (nata[i] < 1) nata[i] = Math.min(1, nata[i] + dt * 3)
    }
    for (let k = cadute.length - 1; k >= 0; k--) if ((cadute[k].t += dt) > 0.75) cadute.splice(k, 1)
  }

  // La tinta dell'ora: serve anche a chi decide la musica.
  scena.ora = (tempo) => {
    const f = (tempo / valle.giorno_s + 0.1) % 1
    const G = aspetto.giornata
    let k = 0
    while (k < G.length - 2 && f > G[k + 1].a) k++
    const a = G[k]
    const b = G[k + 1]
    const q = (f - a.a) / (b.a - a.a)
    return { tinta: a.tinta.map((v, j) => Math.round(v + (b.tinta[j] - v) * q)), buio: a.buio + (b.buio - a.buio) * q }
  }

  // Un disegno che rimbalza quando nasce, trema quando lo tocchi e dondola.
  const metti = (g, s, x, y, i, dondolo = 0, k = 1) => {
    const n = nata[i]
    const molla = n < 1 ? 1 + Math.sin(n * Math.PI * 2.2) * 0.28 * (1 - n) - (1 - n) * 0.5 : 1
    const trema = scossa[i] > 0 ? Math.sin(scossa[i] * 24) * scossa[i] * 0.16 : 0
    const p = dondolo + trema
    if (molla === 1 && !p) return copia(g, s, x, y, k)
    g.save()
    g.translate(x, y)
    g.transform(1, 0, p, 1, 0, 0)
    g.scale(k * (2 - molla), k * molla)
    copia(g, s, 0, 0)
    g.restore()
  }

  function fumetto(g, x, y, sprite, testo, spento, t) {
    const su = spento ? 0 : Math.sin(t * 3 + x) * 2
    g.save()
    g.translate(x, y + su)
    g.globalAlpha = spento ? 0.78 : 1
    g.fillStyle = spento ? '#efe6d8' : '#fffaf0'
    g.strokeStyle = spento ? '#c9b79d' : '#ffc94a'
    g.lineWidth = 2.6
    const w = testo ? 45 : 29
    g.beginPath()
    g.roundRect(-w / 2, -29, w, 27, 11)
    g.stroke()
    g.fill()
    g.beginPath()
    g.moveTo(-5, -3)
    g.lineTo(0, 4)
    g.lineTo(5, -3)
    g.fill()
    if (spento) g.globalAlpha = 0.45 + 0.25 * Math.sin(t * 2.4)
    copia(g, sprite, testo ? -9 : 0, -15.5, 0.72)
    g.globalAlpha = 1
    if (testo) {
      g.fillStyle = '#5a3a22'
      g.font = '800 15px "Baloo 2"'
      g.textAlign = 'center'
      g.fillText(testo, 11, -10)
    }
    g.restore()
  }

  function edificio(g, p, i, o, t, sopra) {
    const e = edifici[o.id]
    const x = (colonna(i) + o.lato / 2) * C
    const y = (riga(i) + o.lato) * C - (o.lato === 2 ? 8 : 6)
    const va = o.stato === 'lavora'
    const batte = va && !['alveare', 'pollaio'].includes(o.id) ? Math.sin(t * 9) * 0.008 : 0
    metti(g, S.edifici[o.id], x, y, i, batte)
    const gira = (s, dx, dy, a, k = 1) => {
      g.save()
      g.translate(x + dx, y + dy)
      g.rotate(a)
      copia(g, s, 0, 0, k)
      g.restore()
    }
    if (nata[i] < 0.6) return
    if (o.id === 'ruota') gira(S.ruota, -26, -30, t * 0.9)
    if (o.id === 'segheria') {
      gira(S.lama, -4, -27, va ? t * 14 : 0.3)
      if (va) copia(g, S.oggetti.legno, x - 30 + o.fatto * 44, y - 29, 0.85)
    }
    if (o.id === 'macina') gira(S.pale, 0, -64, va ? t * 1.7 : 0.35)
    if (o.id === 'forno' && va) {
      const f = 1 + Math.sin(t * 13) * 0.12
      for (const [r, col] of [[11, '#ff7a3a'], [7.4, '#ffb03a'], [4, '#fff0a0']]) {
        g.fillStyle = col
        g.beginPath()
        g.ellipse(x, y - 6 - r * 0.6, r * 0.9, r * 1.1 * f, 0, 0, T)
        g.fill()
      }
    }
    if (o.id === 'irrigatore') for (let k = 0; k < 9; k++) {
      const a = t * 2.4 + (k * T) / 3
      const d = ((t * 1.4 + k * 0.37) % 1) * 1
      g.globalAlpha = 0.75 * (1 - d)
      g.fillStyle = k % 2 ? '#bff0ff' : '#7fd4f5'
      g.beginPath()
      g.arc(x + Math.cos(a) * d * 58, y - 20 + Math.sin(a) * d * 44 - Math.sin(d * Math.PI) * 16, 2.7, 0, T)
      g.fill()
      g.globalAlpha = 1
    }
    if (o.id === 'alveare' && va) for (let k = 0; k < 4; k++) {
      const a = t * (1.3 + k * 0.3) + k * 2
      const bx = x + Math.cos(a) * (18 + k * 6)
      const by = y - 24 + Math.sin(a * 1.7) * 13
      g.fillStyle = 'rgba(255,255,255,.85)'
      g.beginPath()
      g.ellipse(bx, by - 2.6, 2.6, 1.6, t * 30, 0, T)
      g.fill()
      g.fillStyle = '#ffc23d'
      g.beginPath()
      g.ellipse(bx, by, 3, 2.1, 0, 0, T)
      g.fill()
      g.fillStyle = '#5b3426'
      g.fillRect(bx - 0.6, by - 2, 1.4, 4)
    }
    if (!e.ricetta) return
    const alto = o.lato === 2 ? (o.id === 'macina' ? 110 : 82) : 46
    const fuori = Object.keys(e.ricetta.fuori)[0]
    if (o.fuori[fuori] > 0) sopra.push([x, y - alto, S.oggetti[fuori], String(o.fuori[fuori]), false])
    else if (o.stato === 'vuota') sopra.push([x, y - alto, S.oggetti[Object.entries(e.ricetta.dentro).find(([id, n]) => !(o.dentro[id] >= n))?.[0] || fuori], '', true])
    else if (o.stato === 'solo') sopra.push([x, y - alto, S.oggetti.lavanda, '', true])
  }

  function galline(g, i, o, t, r) {
    for (let k = 0; k < edifici.pollaio.galline; k++) {
      const giro = t / 5 + k * 0.37 + i
      const n = Math.floor(giro)
      const q = Math.min(1, (giro - n) * 2.2)
      const punto = (m) => [(colonna(i) - 0.3 + rumore(m, k + i) * 2.8) * C, (riga(i) + 1.95 + rumore(m, k + i + 50) * 1.15) * C]
      const a = punto(n)
      const b = punto(n + 1)
      const x = a[0] + (b[0] - a[0]) * q
      const y = a[1] + (b[1] - a[1]) * q
      if (Math.floor(y / C) !== r) continue
      const cammina = q < 1
      g.save()
      g.translate(x, y - (cammina ? Math.abs(Math.sin(t * 13 + k)) * 2.5 : 0))
      g.scale(b[0] < a[0] ? -0.9 : 0.9, 0.9)
      if (!cammina) g.rotate(Math.max(0, Math.sin(t * 5 + k * 2)) * 0.34)
      copia(g, S.galline[k === 1 ? 1 : 0][cammina ? (Math.sin(t * 13 + k) > 0 ? 1 : 0) : 0], 0, 0)
      g.restore()
    }
  }

  scena.disegna = (g, m, effetti) => {
    const { p, cam, vw, vh, dpr, t, mano } = m
    const z = cam.z
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.fillStyle = '#c9d6f5'
    g.fillRect(0, 0, vw, vh)
    g.setTransform(dpr * z, 0, 0, dpr * z, -cam.x * z * dpr, -cam.y * z * dpr)
    g.fillStyle = '#5fc270'
    g.fillRect(-900, H - 4, W + 1800, 900)
    g.drawImage(terreno, 0, 0, W, H)
    const x0 = cam.x - C
    const x1 = cam.x + vw / z + C
    const r0 = Math.max(0, Math.floor(cam.y / C) - 1)
    const r1 = Math.min(ALTA - 1, Math.ceil((cam.y + vh / z) / C) + 2)

    // la corrente
    g.lineCap = 'round'
    for (let k = 0; k < 70; k++) {
      const f = ((k * 0.618 + t * 0.021) % 1) * (fiume.length - 1.01)
      if (f < r0 - 1 || f > r1 + 1) continue
      const a = fiume[f | 0]
      const b = fiume[(f | 0) + 1]
      const q = f % 1
      const x = a[0] + (b[0] - a[0]) * q + (rumore(k) - 0.5) * C * 1.55
      const y = a[1] + (b[1] - a[1]) * q
      const pend = (b[0] - a[0]) / C
      g.strokeStyle = k % 4 ? 'rgba(255,255,255,.5)' : 'rgba(255,255,255,.9)'
      g.lineWidth = 2.4
      g.beginPath()
      g.moveTo(x, y)
      g.quadraticCurveTo(x + 3 + pend * 6, y + 7, x + pend * 14, y + 13 + rumore(k, 2) * 9)
      g.stroke()
    }

    // la terra smossa, sotto a tutto
    for (let r = r0; r <= r1; r++) for (let c = 0; c < LARGA; c++) {
      const i = indice(c, r)
      const o = p.celle[i]
      if (o?.t === 'campo') metti(g, o.acqua || (o.seme && o.cresce >= 1) ? S.bagnata : S.secca, (c + 0.5) * C, (r + 1) * C - 1, i)
      else if (o?.t === 'erba' && !o.alta) copia(g, S.erbaBassa, (c + 0.5) * C, (r + 0.8) * C)
    }
    if (mano.tipo === 'edificio') posti(g, p, mano, t, r0, r1)

    const sopra = []
    for (let r = r0; r <= r1; r++) {
      for (let c = 0; c < LARGA; c++) {
        const i = indice(c, r)
        const o = p.celle[i]
        const x = (c + 0.5) * C
        if (!o || x < x0 - C || x > x1 + C) continue
        const vento = Math.sin(t * 1.5 + c * 0.8 + r * 0.5)
        if (o.t === 'parte') {
          const a = p.celle[o.di]
          // le cose larghe si disegnano arrivati alla loro ultima riga
          if (r !== riga(o.di) + a.lato - 1 || c !== colonna(o.di)) continue
          const cx = (colonna(o.di) + a.lato / 2) * C
          if (a.t === 'edificio') edificio(g, p, o.di, a, t, sopra)
          else if (a.t === 'casa') metti(g, S.casa, cx, (r + 1) * C - 8, o.di)
          else metti(g, S.grande[Math.min(2, p.era - 1)], cx, (r + 1) * C - 14, o.di, Math.sin(t * 0.8) * 0.008)
          continue
        }
        const v = Math.floor(rumore(c, r) * 8)
        const dx = (rumore(c, r + 7) - 0.5) * 9
        const dy = (rumore(c + 3, r) - 0.5) * 7
        if (o.t === 'erba' && o.alta) metti(g, S.erba[v], x + dx * 1.3, (r + 0.84) * C + dy * 1.9, i, vento * 0.09, 0.92 + rumore(r, c + 9) * 0.26)
        else if (o.t === 'albero') {
          if (o.cresce < 1) metti(g, S.alberelli[o.specie], x, (r + 0.8) * C, i, vento * 0.05, 0.8 + o.cresce * 1.3)
          else metti(g, S.alberi[o.specie][v % 4], x + dx, (r + 0.88) * C + dy, i, vento * 0.018, 0.96 + rumore(r, c) * 0.16)
        } else if (o.t === 'masso') metti(g, S.massi[v % 3], x + dx * 0.4, (r + 0.84) * C, i)
        else if (o.t === 'vena') metti(g, S.vene[o.id][v % 4], x + dx * 0.8, (r + 0.88) * C + dy, i, 0, 0.92 + rumore(r + 4, c) * 0.2)
        else if (o.t === 'cristallo') metti(g, S.cristallo, x, (r + 0.8) * C, i)
        else if (o.t === 'edificio' && o.lato === 1) edificio(g, p, i, o, t, sopra)
        else if (o.t === 'campo' && o.seme) {
          const maturo = o.cresce >= 1
          const s = maturo ? 3 : Math.min(2, Math.floor(o.cresce * 3))
          metti(g, S.piante[o.seme][s], x, (r + 0.8) * C, i, vento * 0.06, maturo ? 1.08 + Math.sin(t * 4 + c + r) * 0.035 : 0.85 + ((o.cresce * 3) % 1) * 0.15)
          if (assetato(o)) {
            const su = Math.sin(t * 3 + c) * 2
            g.fillStyle = '#fff'
            goccia(g, x, r * C + 9 + su, 7.4)
            g.fillStyle = '#3fb4ee'
            goccia(g, x, r * C + 9.4 + su, 5.4)
          } else if (maturo && rumore(Math.floor(t * 1.4 + c * 3), r) < 0.16) {
            const k = (t * 1.4 + c * 3) % 1
            g.fillStyle = 'rgba(255,255,255,' + Math.sin(k * Math.PI) + ')'
            stella(g, x + 9, r * C + 13, 6 * Math.sin(k * Math.PI))
          }
        }
      }
      for (let i = 0; i < p.celle.length; i++) {
        const o = p.celle[i]
        if (o?.id === 'pollaio' && Math.abs(riga(i) - r) < 5) galline(g, i, o, t, r)
      }
    }
    for (const c of cadute) {
      const k = c.t / 0.75
      g.save()
      g.translate((colonna(c.i) + 0.5) * C, (riga(c.i) + 0.88) * C)
      g.rotate(c.verso * k * k * 1.5)
      g.globalAlpha = Math.min(1, (1 - k) * 3)
      copia(g, S.alberi[c.specie][0], 0, 0)
      g.restore()
    }

    // le nuvole che chiudono le terre ancora addormentate
    for (let r = r0 - 1; r <= r1 + 1; r++) {
      const rr = Math.max(0, Math.min(ALTA - 1, r))
      const chiusa = !aperta(p, indice(0, rr))
      const via = m.apertura && valle.regioni.find((x) => rr <= x.fino_riga).era === p.era ? m.apertura : 0
      if (!chiusa && !via) continue
      for (let c = -1; c <= LARGA; c += 1.5) {
        const k = rumore(c, r)
        const lontano = via ? (1 - via) * (300 + k * 260) * (c < LARGA / 2 ? -1 : 1) : 0
        g.globalAlpha = via ? Math.min(1, via * 1.6) : 1
        copia(g, S.nuvole[Math.floor(k * 3)], (c + 0.5 + (k - 0.5) * 0.7) * C + Math.sin(t * 0.35 + k * 9) * 7 + lontano, (r + 0.5) * C + Math.cos(t * 0.3 + k * 7) * 5, 0.8 + k * 0.32)
      }
      g.globalAlpha = 1
    }

    // sotto l'ultima riga la valle finisce fra le nuvole, per sempre
    if (r1 > ALTA - 3) for (let r = 0; r < 5; r++) for (let c = -1; c <= LARGA; c += 1.5) {
      const k = rumore(c, r + 90)
      copia(g, S.nuvole[Math.floor(k * 3)], (c + 0.5 + (k - 0.5) * 0.7) * C + Math.sin(t * 0.35 + k * 9) * 7, (ALTA + r * 0.9 + 0.45) * C, 0.8 + k * 0.32)
    }

    if (p.folletto) folletto(g, p.folletto, t)
    farfalle(g, t, m.ora.buio)
    for (const [x, y, s, testo, spento] of sopra) fumetto(g, x, y, s, testo, spento, t)
    effetti.disegnaMondo(g)

    // le ombre delle nuvole che passano
    g.globalAlpha = 0.24 * (1 - m.ora.buio)
    for (let k = 0; k < 4; k++) {
      const x = ((t * 9 + k * 330) % (W + 700)) - 350
      g.drawImage(ombraNuvola, x - 190, k * 430 - 60 + Math.sin(k * 5) * 90, 380, 240)
    }
    g.globalAlpha = 1

    // l'ora del giorno
    const [a, b, c] = m.ora.tinta
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.globalCompositeOperation = 'multiply'
    g.fillStyle = 'rgb(' + a + ',' + b + ',' + c + ')'
    g.fillRect(0, 0, vw, vh)
    if (m.ora.buio > 0.05) {
      g.setTransform(dpr * z, 0, 0, dpr * z, -cam.x * z * dpr, -cam.y * z * dpr)
      g.globalCompositeOperation = 'lighter'
      const luce = (x, y, r, f) => {
        g.globalAlpha = m.ora.buio * f
        g.drawImage(alone, x - r, y - r, r * 2, r * 2)
      }
      for (let i = 0; i < p.celle.length; i++) {
        const o = p.celle[i]
        if (o?.t === 'casa') {
          luce((colonna(i) + 1) * C, (riga(i) + 1.45) * C, 95, 0.75)
          luce((colonna(i) + 0.5) * C, (riga(i) + 1.35) * C, 26, 1)
          luce((colonna(i) + 1.5) * C, (riga(i) + 1.35) * C, 26, 1)
        } else if (o?.t === 'edificio' && o.lato === 2) luce((colonna(i) + 1) * C, (riga(i) + 1.4) * C, 66, 0.55)
        else if (o?.t === 'grande' && p.era > 1) luce((colonna(i) + 1.5) * C, (riga(i) + 0.8) * C, 170, 0.4)
      }
      for (let k = 0; k < 34; k++) {
        const x = (rumore(k, 1) * LARGA + Math.sin(t * 0.4 + k) * 0.7) * C
        const y = (12 + rumore(k, 2) * 21 + Math.cos(t * 0.5 + k * 2) * 0.5) * C
        luce(x, y, 11, 0.5 + 0.5 * Math.sin(t * 2.4 + k * 1.7))
      }
      g.globalAlpha = 1
    }
    g.globalCompositeOperation = 'source-over'
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  function posti(g, p, mano, t, r0, r1) {
    const { lato } = edifici[mano.id]
    g.fillStyle = 'rgba(255,255,255,' + (0.3 + 0.1 * Math.sin(t * 4)) + ')'
    for (let r = r0; r <= r1; r++) for (let c = 0; c < LARGA; c++) if (siMette(p, mano.id, indice(c, r))) {
      for (let a = 0; a < lato; a++) for (let b = 0; b < lato; b++) {
        g.beginPath()
        g.arc((c + a + 0.5) * C, (r + b + 0.5) * C, lato === 1 ? 13 : 8, 0, T)
        g.fill()
      }
    }
  }
  function goccia(g, x, y, r) {
    g.beginPath()
    g.moveTo(x, y - r * 1.5)
    g.quadraticCurveTo(x + r * 1.15, y - r * 0.1, x + r * 0.7, y + r * 0.5)
    g.arc(x, y + r * 0.15, r * 0.8, 0.5, Math.PI - 0.5)
    g.quadraticCurveTo(x - r * 1.15, y - r * 0.1, x, y - r * 1.5)
    g.fill()
  }
  function stella(g, x, y, r) {
    g.beginPath()
    for (let j = 0; j < 8; j++) {
      const q = j % 2 ? r * 0.3 : r
      g.lineTo(x + Math.cos((j * T) / 8) * q, y + Math.sin((j * T) / 8) * q)
    }
    g.fill()
  }
  function folletto(g, f, t) {
    const { x, y } = scena.doveFolletto(f, t)
    const k = Math.min(1, f.resta / 2)
    g.globalAlpha = k
    g.globalCompositeOperation = 'lighter'
    g.drawImage(alone, x - 34, y - 34, 68, 68)
    g.globalCompositeOperation = 'source-over'
    const ali = Math.sin(t * 22) * 0.5
    g.fillStyle = 'rgba(255,255,255,.85)'
    for (const s of [-1, 1]) {
      g.beginPath()
      g.ellipse(x + s * 9, y - 4, 8, 4.6, s * (ali - 0.4), 0, T)
      g.fill()
    }
    g.fillStyle = '#ffd65c'
    g.beginPath()
    g.arc(x, y, 9, 0, T)
    g.fill()
    g.fillStyle = '#fff3c4'
    g.beginPath()
    g.arc(x - 2, y - 2.4, 5, 0, T)
    g.fill()
    g.fillStyle = '#5a3a22'
    for (const s of [-3, 3]) {
      g.beginPath()
      g.arc(x + s, y + 0.5, 1.5, 0, T)
      g.fill()
    }
    g.globalAlpha = 1
  }
  scena.doveFolletto = (f, t) => ({ x: (f.c + Math.sin(t * 0.5) * 1.1) * C, y: (f.r + Math.cos(t * 0.7) * 0.6) * C + Math.sin(t * 3) * 5 })
  const COLORI = ['#ff8fb0', '#ffd84d', '#8fb8ff', '#ffffff', '#ff9b5c']
  function farfalle(g, t, buio) {
    if (buio > 0.5) return
    for (let k = 0; k < 12; k++) {
      const x = (rumore(k, 21) * LARGA + Math.sin(t * 0.3 + k * 2) * 1.9) * C
      const y = (13 + rumore(k, 22) * 19 + Math.cos(t * 0.37 + k) * 1.3) * C + Math.sin(t * 5 + k) * 4
      const ali = Math.abs(Math.sin(t * 11 + k)) * 0.9 + 0.1
      g.fillStyle = COLORI[k % 5]
      for (const s of [-1, 1]) {
        g.beginPath()
        g.ellipse(x + s * 3.2 * ali, y - 1.6, 3.7 * ali, 4.2, s * 0.4, 0, T)
        g.ellipse(x + s * 2.6 * ali, y + 2.6, 2.7 * ali, 2.9, 0, 0, T)
        g.fill()
      }
      g.fillStyle = '#5a3a22'
      g.fillRect(x - 0.7, y - 4, 1.4, 8)
    }
  }
  return scena
}
export { W, H }
