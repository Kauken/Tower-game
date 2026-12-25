// La scena. Il terreno si dipinge una volta sola e poi si copia; il resto si
// disegna riga per riga, dall'alto in basso, cosi' chi sta davanti copre.

import aspetto from '../../config/aspetto.json'
import { valle, natura, edifici, LARGA, ALTA, CELLA as C, indice, colonna, riga } from './config.js'
import { acqua, aperta, assetato, siMette, ricettaDi } from './partita.js'
import { nodo, nonSiCollega, tappabile, giroChiuso, dove } from './trasporti.js'
import { creaSprite, fiore, FIORI } from './sprite.js'
import { copia, griglia, rumore, semina, PX } from './pixel.js'

const T = Math.PI * 2
const W = LARGA * C
const H = ALTA * C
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
// Le tinte del prato, terra per terra: rame ocra, casa verde, bosco azzurro.
const PRATI = [
  ['#3a7f72', '#4b947f', '#62a88d', '#2c665f', '#94cdab'],
  ['#8a9440', '#9da648', '#b3b75a', '#6c7838', '#cfcd7c'],
  ['#578f3a', '#689f40', '#7db04c', '#3f7536', '#a5c662'],
  ['#4a8a42', '#5b9a45', '#72ac50', '#376f3c', '#9dc465']
]
// Il terreno, un pixel alla volta. Si fa una volta e poi si copia.
function dipingiTerreno() {
  const w = W / PX
  const h = H / PX
  const t = griglia(w, h, 0, 0)
  const liscio = (x, y, passo, s) => {
    const a = Math.floor(x / passo)
    const b = Math.floor(y / passo)
    const u = x / passo - a
    const v = y / passo - b
    const m = (q) => q * q * (3 - 2 * q)
    const n = (i, j) => rumore(a + i + s * 100, b + j)
    const su = n(0, 0) + (n(1, 0) - n(0, 0)) * m(u)
    const giu = n(0, 1) + (n(1, 1) - n(0, 1)) * m(u)
    return su + (giu - su) * m(v)
  }
  // il percorso dell'acqua e quello del sentiero, a punti fitti
  const acque = []
  for (let k = 0; k < fiume.length - 1; k++) for (let j = 0; j < 8; j++) {
    const q = j / 8
    const p = [fiume[Math.max(0, k - 1)], fiume[k], fiume[k + 1], fiume[Math.min(fiume.length - 1, k + 2)]]
    const f = (e) => 0.5 * (2 * p[1][e] + (p[2][e] - p[0][e]) * q + (2 * p[0][e] - 5 * p[1][e] + 4 * p[2][e] - p[3][e]) * q * q + (3 * p[1][e] - p[0][e] - 3 * p[2][e] + p[3][e]) * q ** 3)
    acque.push([f(0) / PX, f(1) / PX])
  }
  const ultimo = acque[acque.length - 1]
  for (let k = 1; k < 9; k++) acque.push([ultimo[0] - k * 2.6, ultimo[1] + k * 2.6]), acque.unshift([acque[0][0], acque[0][1] - 2.6])
  const via = []
  for (let k = 0; k <= 60; k++) {
    const q = k / 60
    const b = (a, c, d, e) => (1 - q) ** 3 * a + 3 * (1 - q) ** 2 * q * c + 3 * (1 - q) * q * q * d + q ** 3 * e
    via.push([b(6, 6, 7.6, 10.5) * 16, b(25, 26.8, 28.9, 28.6) * 16])
  }
  const lontano = (punti, x, y, tetto) => {
    let m = tetto
    for (const [a, b] of punti) if (Math.abs(b - y) < m && Math.abs(a - x) < m) m = Math.min(m, Math.hypot(a - x, b - y))
    return m
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      // il confine fra due terre va a onde e si sgrana
      const yy = y + (liscio(x, y, 26, 6) - 0.5) * 60 + (liscio(x, y, 7, 7) - 0.5) * 16 + (rumore(x, y + 300) - 0.5) * 12
      const terra = valle.regioni.findIndex((z) => yy / 16 < z.fino_riga + 1)
      const P = PRATI[(terra < 0 ? 3 : terra) % 4]
      // chiazze larghe con il bordo sgranato
      const n = liscio(x, y, 34, 1) + liscio(x, y, 11, 2) * 0.35 + ((x + y) % 2 ? 0.02 : -0.02) + (rumore(x, y) - 0.5) * 0.07
      let c = n > 0.88 ? P[2] : n < 0.46 ? P[0] : P[1]
      const ds = lontano(via, x, y, 14) + (liscio(x, y, 5, 3) - 0.5) * 3.4
      if (ds < 8.5) {
        c = ds < 5.5 ? '#e0b273' : '#d3a062'
        if (rumore(x, y + 900) > 0.93) c = '#c48d50'
        if (rumore(x + 77, y) > 0.96) c = '#f3d29a'
        if (ds > 7.4) c = '#a87240'
      } else if (ds < 9.6) c = P[3]
      const d = lontano(acque, x, y, 27) + (liscio(x, y, 7, 4) - 0.5) * 2.6
      if (d < 15) {
        c = d < 7 + (x + y) % 2 ? '#3d83cf' : '#4b97dc'
        if (d > 13) c = '#8fd0f0'
        else if (d > 11.4 && (x + y) % 2) c = '#6db6e6'
      } else if (d < 16.2) c = '#5a3524'
      else if (d < 18.6) c = rumore(x, y) > 0.8 ? '#e8c088' : d < 17.4 ? '#b07a45' : '#cf9a5c'
      else if (d < 19.8) c = '#8a5a34'
      else if (d < 21) c = P[3]
      else if (d < 22.4 && rumore(x, y) > 0.5) c = P[4]
      t.d[y * w + x] = c
    }
  }
  const caso = semina(11)
  const libero = (x, y) => {
    const c = t.c(x, y)
    return c && PRATI.some((p) => p[0] === c || p[1] === c || p[2] === c)
  }
  // ciuffi scuri e chiari, a gruppi
  for (let k = 0; k < 1500; k++) {
    const x = (caso() * w) | 0
    const y = (caso() * h) | 0
    if (!libero(x, y) || !libero(x + 3, y) || !libero(x - 2, y)) continue
    const P = PRATI[Math.max(0, valle.regioni.findIndex((z) => y / 16 < z.fino_riga + 1))]
    const c = k % 3 ? P[3] : P[4]
    t.p(x, y, c).p(x + 1, y + 1, c).p(x + 2, y, c)
    if (k % 4 === 0) t.p(x + 1, y - 1, c).p(x - 1, y - 1, c).p(x + 3, y - 1, c)
  }
  for (let k = 0; k < 60; k++) {
    const x = (caso() * w) | 0
    const y = (caso() * h) | 0
    const f = FIORI[(caso() * 5) | 0]
    for (let j = 0; j < 2 + caso() * 4; j++) {
      const a = (x + (caso() - 0.5) * 20) | 0
      const b = (y + (caso() - 0.5) * 14) | 0
      if (!libero(a, b) || !libero(a, b + 2)) continue
      if (caso() < 0.5) fiore(t, a, b, f)
      else t.p(a, b, f[0]).p(a, b + 1, PRATI[2][3])
    }
  }
  // sassi e canne sulla riva
  for (let k = 9; k < acque.length - 9; k += 5) for (const s of [-1, 1]) if (caso() < 0.42) {
    const x = Math.round(acque[k][0] + s * (17 + caso() * 3))
    const y = Math.round(acque[k][1] + caso() * 4)
    if (caso() < 0.5) t.r(x - 2, y, 5, 3, '#4c5068').r(x - 1, y - 1, 3, 1, '#4c5068').r(x - 1, y, 3, 2, '#8a93a8').r(x - 1, y, 2, 1, '#dbe0e0')
    else for (let j = -2; j < 3; j++) {
      const a = 6 + ((j + 2) * 3) % 5
      for (let i = 0; i < a; i++) t.p(x + j * 2 + (i > 4 ? Math.sign(j) : 0), y - i, i > a - 3 ? '#8cc647' : '#2f7a40')
      if (j % 2) t.r(x + j * 2, y - a - 2, 1, 3, '#7a4420')
    }
  }
  return t.immagine()
}

export function creaScena() {
  const S = creaSprite()
  const terreno = dipingiTerreno()
  // Si disegna su una tela piccola, un punto per pixel, e poi si ingrandisce.
  const piccola = document.createElement('canvas')
  const scossa = new Float32Array(LARGA * ALTA)
  const nata = new Float32Array(LARGA * ALTA).fill(1)
  const cadute = []
  const ombraNuvola = (() => {
    const t = griglia(120, 60, 60, 30)
    for (const [x, y, r] of [[34, 32, 24], [60, 26, 26], [86, 34, 24]]) t.palla(x, y, r, r * 0.8, ['#1d4a6a22'])
    return t.fine()
  })()
  // Un alone a gradini, non sfumato.
  const alone = (() => {
    const t = griglia(64, 64, 32, 32)
    for (const [r, a] of [[32, '18'], [26, '2c'], [20, '48'], [14, '70'], [8, 'a0']]) t.palla(32, 32, r, r, ['#ffb455' + a])
    return t.immagine()
  })()

  const prende = new Set()
  const da = new Set()
  const scena = { S, cadute }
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
  // Dondolare sposta le righe di un pixel intero: niente mezze misure.
  const metti = (g, s, x, y, i, dondolo = 0) => {
    const n = nata[i]
    const molla = n < 1 ? 1 + Math.sin(n * Math.PI * 2.2) * 0.28 * (1 - n) - (1 - n) * 0.5 : 1
    const trema = scossa[i] > 0 ? Math.sin(scossa[i] * 24) * scossa[i] * 0.16 : 0
    const p = dondolo + trema
    if (molla === 1 && Math.abs(p) * s.oy < PX / 2) return copia(g, s, x, y)
    g.save()
    g.translate(Math.round(x / PX) * PX, Math.round(y / PX) * PX)
    g.transform(1, 0, p, 1, 0, 0)
    g.scale(2 - molla, molla)
    copia(g, s, 0, 0)
    g.restore()
  }
  const scatto = (serie, giro) => serie[((Math.floor(giro * serie.length) % serie.length) + serie.length) % serie.length]

  function fumetto(g, x, y, sprite, testo, spento, t) {
    const su = spento ? 0 : Math.round(Math.sin(t * 3 + x)) * PX
    const yy = y + su
    copia(g, S.fumetti[spento ? 1 : 0], x, yy)
    if (spento) g.globalAlpha = 0.5 + 0.3 * Math.sin(t * 2.4)
    copia(g, sprite, x, yy - 43)
    g.globalAlpha = 1
    ;[...testo].reverse().forEach((c, k) => copia(g, S.cifre[c], x + 18 - k * 12, yy - 12))
  }

  function edificio(g, p, i, o, t, sopra) {
    const e = edifici[o.id]
    const x = (colonna(i) + o.lato / 2) * C
    const y = (riga(i) + o.lato) * C - 3
    const va = o.stato === 'lavora'
    const batte = va && !['alveare', 'pollaio', 'telaio'].includes(o.id) ? Math.sin(t * 9) * 0.014 : 0
    metti(g, S.edifici[o.id], x, y, i, batte)
    if (nata[i] < 0.6) return
    const qui = (s, dx, dy) => copia(g, s, x + dx * PX, y + dy * PX)
    if (o.id === 'ruota') qui(scatto(S.ruota, t * 0.9), -10, -11)
    if (o.id === 'segheria') {
      if (va) qui(S.oggetti.legno, -10 + o.fatto * 12, -12)
      qui(scatto(S.lama, va ? t * 6 : 0), -2, -9)
    }
    if (o.id === 'macina') qui(scatto(S.pale, va ? t * 0.8 : 0), 0, -34)
    if (o.id === 'forno' && va) qui(scatto(S.fuoco, t * 2.6), 0, -3)
    if (o.id === 'trivella' && va) punto(g, x - 12 + ((t * 40) % 24), y - 4 - Math.abs(Math.sin(t * 11)) * 14, '#c06a36')
    if (o.id === 'telaio' && va) qui(S.oggetti.lino, -9 + Math.abs(((t * 0.9) % 2) - 1) * 18, -20)
    if (o.id === 'fontana') for (let k = 0; k < 8; k++) {
      const d = (t * 1.2 + k * 0.29) % 1
      const a = (k * T) / 8
      punto(g, x + Math.cos(a) * d * 22, y - 54 + d * 34 - Math.sin(d * Math.PI) * 14 + Math.sin(a) * d * 7, k % 2 ? '#c8f2fa' : '#7fc4e4')
    }
    if (o.id === 'irrigatore') for (let k = 0; k < 9; k++) {
      const a = t * 2.4 + (k * T) / 3
      const d = (t * 1.4 + k * 0.37) % 1
      punto(g, x + Math.cos(a) * d * 58, y - 42 + d * 40 + Math.sin(a) * d * 44 - Math.sin(d * Math.PI) * 16, k % 2 ? '#c8f2fa' : '#5fb8ea', d < 0.7 ? 2 : 1)
    }
    if (o.id === 'alveare' && va) for (let k = 0; k < 4; k++) {
      const a = t * (1.3 + k * 0.3) + k * 2
      copia(g, S.ape[Math.floor(t * 12 + k) % 2], x + Math.cos(a) * (22 + k * 7), y - 34 + Math.sin(a * 1.7) * 16)
    }
    if (e.officina && !o.fa) return sopra.push([x, y - 116, S.attrezzi.martello, '', true])
    const q = ricettaDi(o)
    if (!q) return
    if (o.ferma) {
      for (let k = 0; k < 5; k++) punto(g, x - 9 + k * 3, y - 18, '#b8412f', 1), punto(g, x - 9 + k * 3, y - 6, '#b8412f', 1)
      return
    }
    const alto = o.lato === 1 ? 72 : { macina: 144, forno: 110, pollaio: 126, segheria: 104, telaio: 96 }[o.id] || 120
    const fuori = Object.keys(q.fuori)[0]
    if (o.fuori[fuori] > 0 && !da.has(i)) sopra.push([x, y - alto, S.oggetti[fuori], String(o.fuori[fuori]), false])
    else if (o.stato === 'vuota' && !prende.has(i)) sopra.push([x, y - alto, S.oggetti[Object.entries(q.dentro).find(([id, n]) => !(o.dentro[id] >= n))?.[0] || fuori], '', true])
    else if (o.stato === 'solo') sopra.push([x, y - alto, S.oggetti.lavanda, '', true])
  }
  // Un quadratino di pixel, appoggiato alla griglia.
  const punto = (g, x, y, col, n = 1) => {
    g.fillStyle = col
    g.fillRect(Math.round(x / PX) * PX, Math.round(y / PX) * PX, n * PX, n * PX)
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
      g.translate(Math.round(x / PX) * PX, Math.round(y / PX) * PX - (cammina && Math.sin(t * 13 + k) > 0 ? PX : 0))
      if (b[0] < a[0]) g.scale(-1, 1)
      if (!cammina && Math.sin(t * 5 + k * 2) > 0.4) g.rotate(0.3)
      copia(g, S.galline[k === 1 ? 1 : 0][cammina ? (Math.sin(t * 13 + k) > 0 ? 1 : 0) : 0], 0, 0)
      g.restore()
    }
  }

  scena.disegna = (g, m, effetti) => {
    const { p, cam, vw, vh, dpr, t, mano } = m
    const z = cam.z
    // l'angolo in alto a sinistra cade sempre su un pixel intero
    const cx = Math.floor(cam.x / PX) * PX
    const cy = Math.floor(cam.y / PX) * PX
    const pw = Math.ceil(vw / z / PX) + 2
    const ph = Math.ceil(vh / z / PX) + 2
    if (piccola.width !== pw || piccola.height !== ph) {
      piccola.width = pw
      piccola.height = ph
    }
    const grande = g
    g = piccola.getContext('2d')
    const vista = () => g.setTransform(1 / PX, 0, 0, 1 / PX, -cx / PX, -cy / PX)
    g.imageSmoothingEnabled = false
    g.globalAlpha = 1
    g.globalCompositeOperation = 'source-over'
    vista()
    g.fillStyle = '#bccaf0'
    g.fillRect(cx, cy, pw * PX, ph * PX)
    g.drawImage(terreno, 0, 0, W, H)
    const x0 = cam.x - C
    const x1 = cam.x + vw / z + C
    const r0 = Math.max(0, Math.floor(cam.y / C) - 1)
    const r1 = Math.min(ALTA - 1, Math.ceil((cam.y + vh / z) / C) + 3)

    // la corrente
    for (let k = 0; k < 90; k++) {
      const f = ((k * 0.618 + t * 0.016) % 1) * (fiume.length - 1.01)
      if (f < r0 - 1 || f > r1 + 1) continue
      const a = fiume[f | 0]
      const b = fiume[(f | 0) + 1]
      const q = f % 1
      const x = a[0] + (b[0] - a[0]) * q + (rumore(k) - 0.5) * C * 1.35
      const y = a[1] + (b[1] - a[1]) * q
      const vita = Math.sin(((t * 0.5 + rumore(k, 3)) % 1) * Math.PI)
      if (vita < 0.3) continue
      const l = vita > 0.75 ? 4 : 2
      punto(g, x, y, '#8fd0f0', 1)
      g.fillStyle = k % 4 ? '#a9def5' : '#f0fcff'
      g.fillRect(Math.round(x / PX) * PX + PX, Math.round(y / PX) * PX, l * PX, PX)
      punto(g, x + (l + 1) * PX, y + PX, '#8fd0f0', 1)
    }

    // la terra smossa, sotto a tutto
    for (let r = r0; r <= r1; r++) for (let c = 0; c < LARGA; c++) {
      const i = indice(c, r)
      const o = p.celle[i]
      if (o?.t === 'campo') metti(g, (o.acqua || (o.seme && o.cresce >= 1) ? S.bagnata : S.secca)[vicini(p, c, r)], (c + 0.5) * C, (r + 1) * C, i)
      else if (o?.id === 'sentiero') copia(g, S.sentiero[(c * 3 + r * 5) % 4], (c + 0.5) * C, (r + 1) * C)
      else if (o?.t === 'erba' && !o.alta) copia(g, S.erbaBassa[(c + r) % 2], (c + 0.5) * C, (r + 0.8) * C)
    }
    nastri(g, p, t, r0, r1)
    if (mano.tipo === 'edificio') posti(g, p, mano.id, t, r0, r1)
    if (mano.tipo === 'sposta') posti(g, p, p.celle[mano.i].id, t, r0, r1, mano.i)
    if (mano.tipo === 'giro') traccia(g, m.traccia || p.celle[mano.i].giro || [], t)
    // chi e' gia' servito da nastri o dirigibile non chiama
    prende.clear()
    da.clear()
    for (const n of p.nastri) {
      prende.add(n.a)
      da.add(n.da)
    }
    const aie = []
    const mezzi = []
    for (let i = 0; i < p.celle.length; i++) {
      const o = p.celle[i]
      if (o?.t !== 'edificio') continue
      if (o.id === 'pollaio') aie.push(i)
      if (o.giro?.length || o.g || o.d) mezzi.push([i, o])
      if (o.tappe) for (const q of o.tappe) prende.add(q), da.add(q)
    }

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
          else if (a.t === 'casa') metti(g, S.casa, cx, (r + 1) * C - 3, o.di)
          else metti(g, S.grande[Math.min(4, p.era - 1)], cx, (r + 1) * C - 6, o.di, p.era > 1 ? Math.sin(t * 0.8) * 0.009 : 0)
          continue
        }
        const v = Math.floor(rumore(c, r) * 8)
        const dx = (rumore(c, r + 7) - 0.5) * 9
        const dy = (rumore(c + 3, r) - 0.5) * 7
        if (o.t === 'erba' && o.alta) metti(g, S.erba[v], x + dx, (r + 0.9) * C + dy, i, vento * 0.05)
        else if (o.t === 'albero') {
          if (o.cresce < 1) metti(g, S.alberelli[o.specie], x, (r + 0.86) * C, i)
          else metti(g, S.alberi[o.specie][v % 4], x + dx, (r + 0.92) * C + dy, i, vento * 0.014)
        } else if (o.t === 'masso') metti(g, S.massi[v % 3], x + dx * 0.4, (r + 0.9) * C, i)
        else if (o.t === 'vena') metti(g, S.vene[o.id][v % 4], x + dx * 0.6, (r + 0.94) * C + dy * 0.6, i)
        else if (o.t === 'cristallo') metti(g, S.cristallo[o.carica >= 1 ? 1 : 0], x, (r + 0.88) * C, i)
        else if (o.id === 'staccionata') {
          const v = (a, b) => p.celle[indice(a, b)]?.id === 'staccionata'
          copia(g, S.staccionata[(c + 1 < LARGA && v(c + 1, r) ? 1 : 0) + (c > 0 && v(c - 1, r) ? 2 : 0) + (v(c, r - 1) ? 4 : 0) + (v(c, r + 1) ? 8 : 0)], x, (r + 0.92) * C)
        } else if (o.id === 'sentiero') continue
        else if (o.t === 'edificio' && o.lato === 1) edificio(g, p, i, o, t, sopra)
        else if (o.t === 'campo' && o.seme) {
          const maturo = o.cresce >= 1
          const s = maturo ? 3 : Math.min(2, Math.floor(o.cresce * 3))
          // chi e' pronto saltella di un pixel
          metti(g, S.piante[o.seme][s], x, (r + 0.84) * C - (maturo && Math.sin(t * 4 + c + r) > 0.5 ? PX : 0), i, vento * 0.05)
          if (assetato(o)) copia(g, S.goccia, x, r * C + 14 + Math.round(Math.sin(t * 3 + c)) * PX)
          else if (maturo && rumore(Math.floor(t * 1.4 + c * 3), r) < 0.2) {
            const k = (t * 1.4 + c * 3) % 1
            copia(g, S.brilla[Math.min(2, Math.floor(Math.sin(k * Math.PI) * 3))], x + 12, r * C + 9)
          }
        }
      }
      for (const i of aie) if (Math.abs(riga(i) - r) < 5) galline(g, i, p.celle[i], t, r)
      for (const [, o] of mezzi) {
        if (o.giro?.length) mietitrice(g, o, t, r)
        if (o.g && Math.floor(o.g.y) === r) {
          const va = o.g.fa >= 0
          copia(g, S.golem[va && Math.sin(t * 7) > 0 ? 1 : 0], (o.g.x + 0.5) * C, (o.g.y + 0.75) * C - (va && o.g.t > 0 ? Math.abs(Math.sin(t * 9)) * 6 : 0))
        }
      }
    }
    for (const c of cadute) {
      const k = c.t / 0.75
      g.save()
      g.translate((colonna(c.i) + 0.5) * C, (riga(c.i) + 0.92) * C)
      g.rotate(c.verso * k * k * 1.5)
      g.globalAlpha = Math.min(1, (1 - k) * 3)
      copia(g, S.alberi[c.specie][0], 0, 0)
      g.restore()
    }

    // Le nuvole che chiudono le terre ancora addormentate, e quelle dove la
    // valle finisce. Dal basso in alto: cosi' di ognuna si vede la pancia blu.
    for (let r = Math.min(ALTA + 5, r1 + 6); r >= r0 - 1; r--) {
      const rr = Math.max(0, Math.min(ALTA - 1, r))
      const fine = r >= ALTA
      const chiusa = fine || !aperta(p, indice(0, rr))
      const via = !fine && m.apertura && valle.regioni.find((x) => rr <= x.fino_riga).era === p.era ? m.apertura : 0
      if (!chiusa && !via) continue
      for (let c = -1 + (r & 1) * 1.1; c <= LARGA + 1; c += 2.2) {
        const k = rumore(Math.round(c * 5), r)
        const lontano = via ? (1 - via) * (300 + k * 260) * (c < LARGA / 2 ? -1 : 1) : 0
        g.globalAlpha = via ? Math.min(1, via * 1.6) : 1
        copia(g, S.nuvole[Math.floor(k * 3)], (c + 0.5 + (k - 0.5) * 0.5) * C + Math.sin(t * 0.35 + k * 9) * 7 + lontano, (r + (fine ? 0.7 : 0.45)) * C + Math.cos(t * 0.3 + k * 7) * 5)
      }
      g.globalAlpha = 1
    }

    for (const [i, o] of mezzi) if (o.d) dirigibile(g, p, i, o, t, mano)
    if (p.folletto) folletto(g, p.folletto, t)
    farfalle(g, t, m.ora.buio)
    effetti.disegnaMondo(g)

    // le ombre delle nuvole che passano
    g.globalAlpha = 1 - m.ora.buio
    for (let k = 0; k < 5; k++) copia(g, ombraNuvola, ((t * 9 + k * 330) % (W + 700)) - 350, k * 430 + 60 + Math.sin(k * 5) * 90)
    g.globalAlpha = 1

    // l'ora del giorno
    g.globalCompositeOperation = 'multiply'
    g.fillStyle = 'rgb(' + m.ora.tinta.join(',') + ')'
    g.fillRect(cx, cy, pw * PX, ph * PX)
    if (m.ora.buio > 0.05) {
      g.globalCompositeOperation = 'lighter'
      const luce = (x, y, r, f) => {
        g.globalAlpha = m.ora.buio * f
        g.drawImage(alone, Math.round((x - r) / PX) * PX, Math.round((y - r) / PX) * PX, r * 2, r * 2)
      }
      for (let i = 0; i < p.celle.length; i++) {
        const o = p.celle[i]
        if (o?.t === 'casa') {
          luce((colonna(i) + 1) * C, (riga(i) + 1.5) * C, 110, 0.6)
          for (const s of [0.375, 1.625]) luce((colonna(i) + s) * C, (riga(i) + 1.5) * C, 24, 1)
        } else if (o?.id === 'lanterna') luce((colonna(i) + 0.5) * C, (riga(i) + 0.45) * C, 90, 0.9)
        else if (o?.t === 'cristallo' && o.carica >= 1 && aperta(p, i)) luce((colonna(i) + 0.5) * C, (riga(i) + 0.5) * C, 54, 0.5)
        else if (o?.t === 'edificio' && o.lato === 2) luce((colonna(i) + 1) * C, (riga(i) + 1.5) * C, 72, 0.5)
        else if (o?.t === 'grande' && p.era > 1) luce((colonna(i) + 1.5) * C, (riga(i) + 0.8) * C, 170, 0.35)
      }
      for (let k = 0; k < 44; k++) {
        const x = (rumore(k, 1) * LARGA + Math.sin(t * 0.4 + k) * 0.7) * C
        const y = (4 + rumore(k, 2) * 36 + Math.cos(t * 0.5 + k * 2) * 0.5) * C
        const f = 0.5 + 0.5 * Math.sin(t * 2.4 + k * 1.7)
        luce(x, y, 12, f * 0.6)
        g.globalAlpha = m.ora.buio * f
        punto(g, x, y, '#f4ff9a')
      }
      g.globalAlpha = 1
    }
    g.globalCompositeOperation = 'source-over'

    // i fumetti sopra alla sera, o non si leggono
    if (mano.tipo === 'nastro' || mano.tipo === 'rotta') segnali(g, p, mano, t)
    else for (const [x, y, s, testo, spento] of sopra) fumetto(g, x, y, s, testo, spento, t)

    // la tela piccola diventa grande, a quadretti netti
    const k = z * PX * dpr
    grande.setTransform(1, 0, 0, 1, 0, 0)
    grande.imageSmoothingEnabled = false
    grande.drawImage(piccola, Math.round((cx - cam.x) * z * dpr), Math.round((cy - cam.y) * z * dpr), Math.round(pw * k), Math.round(ph * k))
    grande.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  // Quali vicini sono campi: 1 sopra, 2 destra, 4 sotto, 8 sinistra.
  function vicini(p, c, r) {
    const e = (a, b) => a >= 0 && a < LARGA && b >= 0 && b < ALTA && p.celle[indice(a, b)]?.t === 'campo'
    return (e(c, r - 1) ? 1 : 0) + (e(c + 1, r) ? 2 : 0) + (e(c, r + 1) ? 4 : 0) + (e(c - 1, r) ? 8 : 0)
  }

  function posti(g, p, id, t, r0, r1, mia) {
    const { lato } = edifici[id]
    const n = 4 + Math.round(Math.sin(t * 4))
    for (let r = r0; r <= r1; r++) for (let c = 0; c < LARGA; c++) if (siMette(p, id, indice(c, r), mia)) for (let a = 0; a < lato; a++) for (let b = 0; b < lato; b++) {
      punto(g, (c + a + 0.5) * C - (n / 2) * PX, (r + b + 0.5) * C - (n / 2) * PX, 'rgba(255,255,255,.55)', n)
    }
    if (mia !== undefined) riquadro(g, mia, lato, '#ffe27a')
  }
  function riquadro(g, i, lato, col) {
    const x = colonna(i) * C
    const y = riga(i) * C
    const l = lato * C
    g.fillStyle = col
    for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
      g.fillRect(x + a * (l - 18), y + b * (l - PX), 18, PX)
      g.fillRect(x + a * (l - PX), y + b * (l - 18), PX, 18)
    }
  }

  // ------------------------------------------------------------- i nastri
  // I punti del percorso: il bordo della partenza, le celle, il bordo dell'arrivo.
  const piste = new WeakMap()
  const vicinoA = (p, i, q) => {
    const o = p.celle[i]
    let meglio = i
    let d0 = 1e9
    for (let b = 0; b < o.lato; b++) for (let a = 0; a < o.lato; a++) {
      const j = i + b * LARGA + a
      const d = Math.abs(colonna(j) - colonna(q)) + Math.abs(riga(j) - riga(q))
      if (d < d0) {
        d0 = d
        meglio = j
      }
    }
    return meglio
  }
  function pista(p, n) {
    let v = piste.get(n)
    if (!v) {
      const primo = n.via[0] ?? n.a
      const inizio = vicinoA(p, n.da, primo)
      v = [inizio, ...n.via, vicinoA(p, n.a, n.via.at(-1) ?? inizio)].map((i) => [colonna(i), riga(i)])
      piste.set(n, v)
    }
    return v
  }
  const verso = (a, b) => (b[0] > a[0] ? 0 : b[0] < a[0] ? 2 : b[1] > a[1] ? 1 : 3)
  function nastri(g, p, t, r0, r1) {
    const f = Math.floor(t * natura.nastro.celle_al_s * 16) % 8
    for (const n of p.nastri) {
      const v = pista(p, n)
      for (let k = 1; k < v.length - 1; k++) {
        const [c, r] = v[k]
        if (r < r0 - 1 || r > r1 + 1) continue
        if (acqua(indice(c, r))) {
          g.fillStyle = '#4a2a1c'
          g.fillRect(c * C, r * C + 6 * PX, C, 7 * PX)
        }
        copia(g, S.nastro[verso(v[k - 1], v[k])][verso(v[k], v[k + 1])][f], (c + 0.5) * C, (r + 1) * C)
      }
      for (const [id, q] of n.roba) {
        const k = Math.min(v.length - 2, Math.floor(q))
        const u = q - k
        const x = v[k][0] + (v[k + 1][0] - v[k][0]) * u
        const y = v[k][1] + (v[k + 1][1] - v[k][1]) * u
        copia(g, S.oggetti[id], (x + 0.5) * C, (y + 0.5) * C - 6)
      }
    }
  }
  // Con il nastro o la rotta in mano: chi si puo' toccare ha gli angoli chiari.
  function segnali(g, p, mano, t) {
    const luce = Math.sin(t * 5) > -0.3 ? '#fff6d0' : '#e8b34a'
    for (let i = 0; i < p.celle.length; i++) {
      const o = p.celle[i]
      if (o?.t !== 'edificio') continue
      if (mano.tipo === 'rotta') {
        const k = (p.celle[mano.i].tappe || []).indexOf(i)
        if (k >= 0) {
          riquadro(g, i, o.lato, '#7ff0e0')
          fumetto(g, (colonna(i) + o.lato / 2) * C, riga(i) * C, S.oggetti.lume, String(k + 1), false, t)
        } else if (tappabile(o)) riquadro(g, i, o.lato, luce)
      } else if (mano.da === undefined ? nodo(o) : i === mano.da || !nonSiCollega(p, mano.da, i)) riquadro(g, i, o.lato, i === mano.da ? '#7ff0e0' : luce)
    }
  }

  // --------------------------------------------------------------- i mezzi
  function traccia(g, giro, t) {
    const chiuso = giroChiuso(giro)
    for (let k = 0; k < giro.length - (chiuso ? 0 : 1); k++) for (let j = 0; j < 4; j++) {
      const q = dove(giro, k + (j + ((t * 2) % 1)) / 4)
      punto(g, (q.x + 0.5) * C, (q.y + 0.5) * C, chiuso ? '#ffe27a' : '#fff6d0', 2)
    }
    if (giro.length) riquadro(g, giro[0], 1, '#7ff0e0')
  }
  function mietitrice(g, o, t, r) {
    const n = o.giro.length
    const a = dove(o.giro, Math.min(o.k, giroChiuso(o.giro) ? n - 0.001 : Math.max(0, n - 1)))
    if (Math.floor(a.y + 0.5) !== r) return
    const k = Math.floor(o.k)
    const b = o.verso > 0 ? dove(o.giro, (k + 1) % n) : dove(o.giro, k)
    const c = o.verso > 0 ? dove(o.giro, k) : dove(o.giro, Math.min(n - 1, k + 1))
    const dx = b.x - c.x
    const dy = b.y - c.y
    const passo = o.ferma ? 0 : Math.floor(t * 8) % 2
    const x = Math.round(((a.x + 0.5) * C) / PX) * PX
    const y = (a.y + 0.85) * C - (passo ? 0 : PX * (Math.floor(t * 4) % 2))
    if (Math.abs(dx) >= Math.abs(dy)) {
      g.save()
      g.translate(x, 0)
      if (dx < 0) g.scale(-1, 1)
      copia(g, S.mietitrice.lato[passo], 0, y)
      g.restore()
    } else copia(g, S.mietitrice[dy < 0 ? 'su' : 'giu'][passo], x, y)
  }
  function dirigibile(g, p, i, o, t, mano) {
    const x = (o.d.x + 0.5) * C
    const y = (o.d.y + 0.5) * C
    const tappe = o.tappe || []
    if (mano.tipo === 'rotta' && mano.i === i && tappe.length) {
      const punti = [i, ...tappe, i].map((q) => [(colonna(q) + p.celle[q].lato / 2) * C, (riga(q) + p.celle[q].lato / 2) * C])
      for (let k = 0; k < punti.length - 1; k++) {
        const l = Math.hypot(punti[k + 1][0] - punti[k][0], punti[k + 1][1] - punti[k][1])
        for (let d = (t * 30) % 18; d < l; d += 18) punto(g, punti[k][0] + ((punti[k + 1][0] - punti[k][0]) * d) / l, punti[k][1] + ((punti[k + 1][1] - punti[k][1]) * d) / l, '#7ff0e0', 2)
      }
    }
    g.fillStyle = 'rgba(29,58,60,.28)'
    g.fillRect(Math.round((x - 48) / PX) * PX, Math.round((y + 18) / PX) * PX, 96, 12)
    g.fillRect(Math.round((x - 36) / PX) * PX, Math.round((y + 12) / PX) * PX, 72, 24)
    const su = 74 + Math.sin(t * 1.4) * 6
    if (o.d.sosta > 0 && tappe.length) for (let k = 0; k < su - 6; k += PX * 2) punto(g, x, y - k, '#d8c8a6')
    const meta = tappe.length ? tappe[o.d.k % (tappe.length + 1)] ?? i : i
    g.save()
    g.translate(Math.round(x / PX) * PX, 0)
    if (colonna(meta) + p.celle[meta].lato / 2 - 0.5 < o.d.x - 0.1) g.scale(-1, 1)
    copia(g, S.dirigibile[Math.floor(t * 14) % 2], 0, y - su)
    g.restore()
  }
  function folletto(g, f, t) {
    const { x, y } = scena.doveFolletto(f, t)
    g.globalAlpha = Math.min(1, f.resta / 2)
    g.globalCompositeOperation = 'lighter'
    g.drawImage(alone, x - 42, y - 42, 84, 84)
    g.globalCompositeOperation = 'source-over'
    copia(g, S.folletto[Math.floor(t * 10) % 2], x, y)
    g.globalAlpha = 1
  }
  scena.doveFolletto = (f, t) => ({ x: (f.c + Math.sin(t * 0.5) * 1.1) * C, y: (f.r + Math.cos(t * 0.7) * 0.6) * C + Math.sin(t * 3) * 5 })
  function farfalle(g, t, buio) {
    if (buio > 0.5) return
    for (let k = 0; k < 12; k++) {
      const x = (rumore(k, 21) * LARGA + Math.sin(t * 0.3 + k * 2) * 1.9) * C
      const y = (21 + rumore(k, 22) * 19 + Math.cos(t * 0.37 + k) * 1.3) * C + Math.sin(t * 5 + k) * 4
      copia(g, S.farfalle[k % 5][Math.floor(t * 7 + k) % 2], x, y)
    }
  }
  return scena
}
export { W, H }
