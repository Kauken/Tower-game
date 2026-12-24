// I disegni. Ognuno si fa una volta sola su una tela nascosta e poi si copia.
// Unita': quelle del mondo (una cella = 48). L'origine e' in basso al centro,
// cioe' dove la cosa tocca terra. La luce viene da sinistra in alto e niente
// ha un contorno nero: i bordi sono la stessa tinta, piu' scura.

const T = Math.PI * 2

function tela(w, h, scala, ox, oy, disegna) {
  const c = document.createElement('canvas')
  c.width = Math.ceil(w * scala)
  c.height = Math.ceil(h * scala)
  const g = c.getContext('2d')
  g.scale(scala, scala)
  g.translate(ox, oy)
  g.lineCap = g.lineJoin = 'round'
  disegna(g)
  return { c, w, h, ox, oy }
}
export const copia = (g, s, x, y, k = 1) => g.drawImage(s.c, x - s.ox * k, y - s.oy * k, s.w * k, s.h * k)

const cerchio = (g, x, y, r, col) => {
  g.fillStyle = col
  g.beginPath()
  g.arc(x, y, r, 0, T)
  g.fill()
}
const ovale = (g, x, y, a, b, col, rot = 0) => {
  g.fillStyle = col
  g.beginPath()
  g.ellipse(x, y, a, b, rot, 0, T)
  g.fill()
}
const forma = (g, col, punti, tondo) => {
  g.fillStyle = col
  g.beginPath()
  punti.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
  g.closePath()
  g.fill()
  if (tondo) {
    g.strokeStyle = col
    g.lineWidth = tondo
    g.stroke()
  }
}
const riq = (g, x, y, w, h, r, col) => {
  g.fillStyle = col
  g.beginPath()
  g.roundRect(x, y, w, h, r)
  g.fill()
}
const linea = (g, col, w, ...p) => {
  g.strokeStyle = col
  g.lineWidth = w
  g.beginPath()
  g.moveTo(p[0], p[1])
  if (p.length === 4) g.lineTo(p[2], p[3])
  else for (let i = 2; i < p.length; i += 4) g.quadraticCurveTo(p[i], p[i + 1], p[i + 2], p[i + 3])
  g.stroke()
}
const ombra = (g, a, b, y = 0) => ovale(g, 3, y, a, b, 'rgba(38,70,60,.24)')
export function semina(n) {
  let s = n * 9301 + 49297
  return () => ((s = (s * 9301 + 49297) % 233280) / 233280)
}

// ------------------------------------------------------------------- natura

const CHIOME = {
  quercia: [['#3f9142', '#58b34a', '#7fcf52', '#b5e86a'], ['#4c9a3a', '#6cbd45', '#97d84f', '#c9ee73']],
  pino: [['#1f7a6a', '#2f9a7f', '#4fbb92', '#8bdcae'], ['#257a5c', '#37996d', '#58ba80', '#96dda1']],
  ciliegio: [['#d9608f', '#f283ab', '#ffabc6', '#ffd6e2'], ['#e07a5a', '#f79a5c', '#ffbd6b', '#ffe09a']]
}

function albero(g, specie, v) {
  const [scuro, medio, chiaro, luce] = CHIOME[specie][v % 2]
  const caso = semina(v + specie.length * 7)
  ombra(g, 24, 8, -1)
  if (specie === 'pino') {
    riq(g, -4, -16, 8, 17, 3, '#8a5a3c')
    for (let k = 0; k < 3; k++) {
      const y = -10 - k * 17
      const a = 23 - k * 5
      forma(g, scuro, [[-a, y], [0, y - 30], [a, y]], 7)
      forma(g, medio, [[-a + 3, y - 3], [-2, y - 29], [a - 8, y - 3]], 5)
      for (let j = 0; j < 4; j++) ovale(g, -a * 0.6 + j * a * 0.32, y - 6 - caso() * 8, 3.6, 2, j < 2 ? chiaro : medio, -0.5)
    }
    ovale(g, -5, -62, 3, 5, luce, 0.4)
    return
  }
  forma(g, '#7d4f36', [[-5, 1], [-4, -18], [4, -18], [6, 1]], 3)
  linea(g, '#a87350', 2.4, -2.5, -1, -2, -16)
  const palle = [[-14, -26, 14], [14, -27, 14], [0, -22, 14], [-10, -41, 14], [11, -42, 13], [0, -51, 12]]
  for (const [x, y, r] of palle) cerchio(g, x, y + 2.5, r + 1.5, scuro)
  for (const [x, y, r] of palle) cerchio(g, x - 1, y - 0.5, r - 0.5, medio)
  for (const [x, y, r] of palle) cerchio(g, x - 4, y - 5, r * 0.58, chiaro)
  for (let k = 0; k < 16; k++) {
    const [x, y, r] = palle[(caso() * palle.length) | 0]
    ovale(g, x - 4 + (caso() - 0.5) * r * 1.3, y - 4 + (caso() - 0.5) * r * 1.3, 2.3, 1.5, k % 3 ? luce : medio, caso() * 3)
  }
  if (specie === 'quercia' && v % 3 === 0) for (const [x, y] of [[-12, -30], [8, -38], [2, -22], [-4, -48]]) {
    cerchio(g, x, y, 2.7, '#e8503f')
    cerchio(g, x - 0.8, y - 0.8, 0.9, '#ffc2b0')
  }
}

function alberello(g, specie) {
  const [scuro, medio, chiaro] = CHIOME[specie][0]
  ombra(g, 9, 3.5)
  linea(g, '#8a5a3c', 2.6, 0, 0, 0, -11)
  cerchio(g, 0, -15, 8, scuro)
  cerchio(g, -0.6, -16.5, 7, medio)
  cerchio(g, -2.4, -18.5, 3.6, chiaro)
}

function erbaAlta(g, v) {
  const caso = semina(v * 13 + 5)
  const toni = ['#3f9d4c', '#57b64d', '#7dce52', '#a7e05e']
  ovale(g, 0, -1, 20, 7, 'rgba(38,100,60,.28)')
  for (let k = 0; k < 24; k++) {
    const x = -20 + (k / 23) * 40 + (caso() - 0.5) * 5
    const h = 15 + caso() * 15
    const piega = (caso() - 0.5) * 13
    linea(g, toni[Math.min(3, (caso() * 4) | 0)], 3.3, x, 0, x, -h * 0.6, x + piega, -h)
  }
  const fiori = [['#ffffff', '#ffd34d'], ['#ff8fb0', '#ffe2a0'], ['#8fb8ff', '#fff'], ['#ffd84d', '#ff9d4d']]
  if (v % 2 === 0) for (let k = 0; k < 3; k++) fiore(g, -13 + k * 12 + caso() * 5, -20 - caso() * 9, 2.5, ...fiori[(v / 2 + (k > 1 ? 1 : 0)) % 4 | 0])
}
export function fiore(g, x, y, r, petali, cuore) {
  for (let k = 0; k < 5; k++) cerchio(g, x + Math.cos((k * T) / 5) * r, y + Math.sin((k * T) / 5) * r, r * 0.82, petali)
  cerchio(g, x, y, r * 0.75, cuore)
}
function erbaBassa(g) {
  for (let k = 0; k < 9; k++) linea(g, k % 2 ? '#6cc04f' : '#8fd65a', 2.6, -15 + k * 3.8, 0, -15 + k * 3.8, -3, -15 + k * 3.8 + (k % 3) - 1, -6)
}

const PIETRE = { masso: ['#7d86a0', '#a3adc4', '#cdd5e4'], vena_pietra: ['#747d99', '#9aa5bf', '#c9d2e4'], vena_argilla: ['#b5674a', '#d98a62', '#f3b489'], vena_rame: ['#6b7a8e', '#8d9db0', '#b4c2d0'] }
function sasso(g, x, y, r, [s, m, l], caso) {
  const giro = caso() * 2
  const p = (k, f) => [x + Math.cos(giro + k) * r * f, y - r * 0.55 + Math.sin(giro + k) * r * 0.78 * f]
  forma(g, s, [0, 1.1, 2.1, 3.3, 4.3, 5.3].map((k) => p(k, 1)), 5)
  forma(g, m, [[x - r * 0.75, y - r * 0.5], [x - r * 0.3, y - r * 1.25], [x + r * 0.45, y - r * 1.15], [x + r * 0.55, y - r * 0.55], [x - r * 0.1, y - r * 0.2]], 4)
  forma(g, l, [[x - r * 0.5, y - r * 0.85], [x - r * 0.2, y - r * 1.2], [x + r * 0.3, y - r * 1.1], [x, y - r * 0.8]], 3)
}
function masso(g, v) {
  const caso = semina(v + 3)
  ombra(g, 20, 8, -1)
  sasso(g, 0, 0, 17, PIETRE.masso, caso)
  sasso(g, 13, 2, 7, PIETRE.masso, caso)
  ovale(g, -9, -2, 7, 3, '#6cc04f')
  ovale(g, -11, -4, 4, 2, '#97da5e')
}
function vena(g, id, v) {
  const caso = semina(v * 5 + 1)
  const c = PIETRE[id]
  ombra(g, 25, 11, -4)
  sasso(g, -12, -14, 14, c, caso)
  sasso(g, 11, -16, 15, c, caso)
  sasso(g, -2, 0, 16, c, caso)
  sasso(g, 16, 1, 9, c, caso)
  if (id === 'vena_rame') for (const [x, y] of [[-12, -22], [12, -26], [2, -12], [-6, -8], [17, -7]]) {
    forma(g, '#c4622f', [[x - 4, y], [x, y - 4], [x + 4, y], [x, y + 3]], 2)
    forma(g, '#ffa75e', [[x - 2.4, y - 0.6], [x, y - 3], [x + 1.5, y - 0.6]], 1)
  }
  if (id === 'vena_argilla') for (const [x, y] of [[-10, -20], [10, -24], [-2, -9]]) linea(g, '#ffd2a8', 1.8, x - 4, y, x, y - 2, x + 5, y)
}
function cristallo(g) {
  ombra(g, 17, 6)
  for (const [x, h, w, a, b, c] of [[-9, 24, 6, '#7a5fe0', '#a48cff', '#dccfff'], [9, 28, 6, '#4aa3e8', '#7cc9ff', '#d6f1ff'], [0, 42, 8, '#c25fe0', '#e593ff', '#ffdcff']]) {
    forma(g, a, [[x - w, 0], [x - w, -h * 0.7], [x, -h], [x + w, -h * 0.7], [x + w, 0]], 2)
    forma(g, b, [[x - w, 0], [x - w, -h * 0.7], [x, -h], [x, 0]])
    linea(g, c, 1.6, x - w * 0.5, -4, x - w * 0.5, -h * 0.68)
  }
}

// -------------------------------------------------------------------- campi

function terra(g, bagnata) {
  const [b, m, l] = bagnata ? ['#6e4030', '#80503a', '#95624a'] : ['#a56b43', '#bd8253', '#d29a68']
  riq(g, -23, -45, 46, 45, 11, b)
  for (let k = 0; k < 4; k++) {
    riq(g, -20, -42 + k * 10.5, 40, 6.6, 3.3, m)
    riq(g, -18, -41.6 + k * 10.5, 34, 2.2, 1.1, l)
  }
}
const foglia = (g, x, y, l, rot, a, b) => {
  g.save()
  g.translate(x, y)
  g.rotate(rot)
  ovale(g, 0, -l / 2, l * 0.27, l / 2, a)
  ovale(g, -l * 0.07, -l / 2, l * 0.1, l * 0.36, b)
  g.restore()
}
const PIANTE = {
  rapa(g, s) {
    if (s === 3) {
      ovale(g, 0, -6, 9.5, 8.5, '#c94f8d')
      ovale(g, -1.5, -7.5, 7, 5.6, '#ee7db0')
      ovale(g, 0, -1.5, 6, 3.4, '#fff0f4')
    }
    const h = [0, 10, 15, 17][s]
    for (const r of [-0.95, 0.95, -0.4, 0.45]) foglia(g, 0, s === 3 ? -12 : 0, h, r, '#3f9d4c', '#8fdc62')
  },
  grano(g, s) {
    const h = [0, 14, 24, 28][s]
    const oro = s === 3
    for (let k = 0; k < 5; k++) {
      const x = -8 + k * 4
      const px = x + (k - 2) * 2.4
      linea(g, oro ? '#d79a35' : '#55b04b', 2.2, x, 0, x, -h * 0.6, px, -h)
      if (s > 1) for (let j = 0; j < 4; j++) for (const d of [-1, 1]) ovale(g, px + d * 2, -h + 1 - j * 3.4, 2, 2.9, oro ? (d < 0 ? '#ffd65c' : '#efae38') : '#97d85a', d * 0.5)
      if (oro) linea(g, '#ffe59a', 1.1, px, -h - 12, px + 1.4, -h - 17)
    }
  },
  carota(g, s) {
    if (s === 3) {
      ovale(g, 0, -4, 7.5, 6.5, '#e8691f')
      ovale(g, -1.6, -5.4, 4.6, 3.6, '#ff9b45')
    }
    const h = [0, 11, 18, 22][s]
    for (const r of [-0.75, -0.35, 0, 0.35, 0.75]) {
      const x = Math.sin(r) * h
      const y = (s === 3 ? -8 : 0) - Math.cos(r) * h
      linea(g, '#3f9d4c', 2, 0, s === 3 ? -8 : 0, x, y)
      for (const d of [-3, 0, 3]) cerchio(g, x + d, y + Math.abs(d) * 0.7, 2.5, d < 1 ? '#8fdc62' : '#5cbb4e')
    }
  },
  lavanda(g, s) {
    const h = [0, 11, 19, 26][s]
    for (let k = 0; k < 6; k++) {
      const x = -9 + k * 3.6
      const px = x * 1.5
      linea(g, '#5aa565', 1.9, x, 0, x, -h * 0.5, px, -h)
      if (s > 1) for (let j = 0; j < 5; j++) cerchio(g, px + (j % 2 ? 1.2 : -1.2), -h + 3 - j * 2.7, 2.5 - j * 0.24, s === 3 ? (j % 2 ? '#8a63e0' : '#b795ff') : '#a5c98a')
    }
  }
}
function pianta(g, id, s) {
  ovale(g, 1, -1, 9 + s, 3.5, 'rgba(60,30,20,.25)')
  if (s === 0) {
    foglia(g, 0, 0, 8, -0.7, '#57b64d', '#a7e05e')
    foglia(g, 0, 0, 8, 0.7, '#57b64d', '#a7e05e')
  } else PIANTE[id](g, s)
}

// ------------------------------------------------------------------ edifici

const assi = (g, x, y, w, h, n, a, b) => {
  riq(g, x, y, w, h, 3, a)
  const p = w / n
  for (let k = 0; k < n; k++) riq(g, x + k * p + 0.9, y + 1, p - 1.8, h - 2, 1.6, b)
}
function tetto(g, x, y, w, h, [a, b, c]) {
  forma(g, a, [[x - 6, y], [x + w * 0.16, y - h], [x + w * 0.84, y - h], [x + w + 6, y]], 6)
  const file = Math.max(3, Math.round(h / 8))
  for (let r = 0; r < file; r++) {
    const f = r / file
    const x0 = x - 6 + (w * 0.16 + 6) * (1 - f) * 1
    const largo = w + 12 - 2 * (w * 0.16 + 6) * (1 - f)
    const n = Math.round(largo / 9)
    for (let k = 0; k < n; k++) riq(g, x0 + (k * largo) / n + 0.5, y - h + f * h, largo / n - 1, h / file + 1.6, [0, 0, 4, 4], (k + r) % 3 === 0 ? c : b)
  }
}
const ROSSO = ['#b8432f', '#e8664a', '#f58a66']
const BLU = ['#2f6f9e', '#4a97c9', '#77bbe2']
const VERDE = ['#3b8a5e', '#58ad78', '#86cf97']
const ORO = ['#c4852c', '#eeb044', '#ffd070']
const finestra = (g, x, y, w = 11, h = 12) => {
  riq(g, x - 2, y - 2, w + 4, h + 4, 3, '#8a5a3c')
  riq(g, x, y, w, h, 2, '#8fdcf2')
  riq(g, x, y, w * 0.45, h, 2, '#c9f3fb')
  linea(g, '#8a5a3c', 1.6, x + w / 2, y, x + w / 2, y + h)
  linea(g, '#8a5a3c', 1.6, x, y + h / 2, x + w, y + h / 2)
}
const porta = (g, x, y, w, h) => {
  g.fillStyle = '#7d4f36'
  g.beginPath()
  g.roundRect(x - 2, y - h - 2, w + 4, h + 2, [w / 2, w / 2, 0, 0])
  g.fill()
  g.fillStyle = '#b5794c'
  g.beginPath()
  g.roundRect(x, y - h, w, h, [w / 2, w / 2, 0, 0])
  g.fill()
  linea(g, '#94603d', 1.2, x + w / 2, y - h + 2, x + w / 2, y)
  cerchio(g, x + w - 3.5, y - h * 0.45, 1.6, '#ffd65c')
}
const muro = (g, x, y, w, h) => {
  riq(g, x, y - h, w, h, 5, '#e2c49a')
  riq(g, x, y - h, w * 0.86, h - 3, 5, '#fbe6c2')
  riq(g, x, y - 8, w, 8, 3, '#a3adc4')
  for (let k = 0; k < w / 11 - 1; k++) riq(g, x + 2 + k * 11, y - 7, 9, 5, 2.4, k % 2 ? '#cdd5e4' : '#b8c2d6')
}

function casa(g) {
  ombra(g, 50, 13, -4)
  muro(g, -36, -2, 72, 40)
  for (const x of [-36, 32]) riq(g, x, -40, 4, 34, 2, '#a5683f')
  porta(g, -8, -2, 17, 25)
  finestra(g, -29, -31)
  finestra(g, 18, -31)
  riq(g, 20, -84, 11, 24, 2, '#a3745f')
  riq(g, 18, -88, 15, 6, 2, '#c79a80')
  tetto(g, -40, -38, 80, 38, ROSSO)
  for (const x of [-24, 23]) for (let k = 0; k < 5; k++) fiore(g, x - 9 + k * 4.6, -15 + (k % 2) * 2, 1.7, ['#ff8fb0', '#fff', '#ffd84d'][k % 3], '#ff9d4d')
  riq(g, -34, -13, 21, 4, 2, '#8a5a3c')
  riq(g, 13, -13, 21, 4, 2, '#8a5a3c')
}

// Il grande albero: tre stadi, uno per ogni risveglio.
function grande(g, stadio) {
  const pal = [['#6f7f9e', '#8e9dba', '#aebbd2', '#d3dcea'], ['#3f9150', '#5fb656', '#8ed65c', '#caf07a'], ['#2f8f7a', '#4dbb83', '#83dd84', '#d0f79a']][Math.min(2, stadio)]
  ombra(g, 74, 22, -8)
  const [ts, tm, tl] = stadio ? ['#7d4f36', '#9c6848', '#c08a62'] : ['#6e6674', '#8b8391', '#a9a1ae']
  forma(g, ts, [[-44, 0], [-25, -18], [-23, -62], [23, -62], [25, -18], [46, 0], [20, -6], [0, 2], [-20, -6]], 7)
  forma(g, tm, [[-30, -4], [-20, -20], [-19, -60], [12, -60], [12, -18], [16, -6], [0, -2]], 5)
  linea(g, tl, 3, -14, -14, -15, -34, -13, -56)
  linea(g, ts, 2, 6, -10, 9, -30, 6, -52)
  const palle = [[-48, -72, 28], [48, -72, 28], [-24, -66, 28], [24, -66, 28], [-54, -100, 26], [54, -100, 26], [0, -86, 34], [-30, -118, 30], [30, -118, 30], [0, -136, 28]]
  for (const [x, y, r] of palle) cerchio(g, x, y + 4, r + 2.5, pal[0])
  for (const [x, y, r] of palle) cerchio(g, x - 1, y - 1, r, pal[1])
  for (const [x, y, r] of palle) cerchio(g, x - 7, y - 9, r * 0.6, pal[2])
  const caso = semina(stadio + 4)
  for (let k = 0; k < 70; k++) {
    const [x, y, r] = palle[(caso() * palle.length) | 0]
    ovale(g, x - 5 + (caso() - 0.5) * r * 1.5, y - 6 + (caso() - 0.5) * r * 1.5, 3.8, 2.3, k % 3 ? pal[3] : pal[1], caso() * 3)
  }
  if (stadio) for (let k = 0; k < 10 + stadio * 12; k++) {
    const [x, y, r] = palle[(caso() * palle.length) | 0]
    fiore(g, x + (caso() - 0.5) * r * 1.5, y + (caso() - 0.5) * r * 1.5, 3.2, stadio > 1 && k % 2 ? '#9fe3ff' : k % 3 ? '#ffd6e6' : '#fff', stadio > 1 && k % 2 ? '#fff' : '#ffc94a')
  }
  // Il viso: dorme, poi socchiude un occhio, poi e' sveglio.
  const col = stadio ? '#4a2c20' : '#4c4655'
  for (const x of [-9, 9]) {
    if (stadio >= 2 || (stadio === 1 && x > 0)) {
      ovale(g, x, -37, 4.6, 5.6, '#fff8e8')
      ovale(g, x, -36, 2.9, 3.8, col)
      cerchio(g, x - 1, -37.6, 1.1, '#fff')
    } else linea(g, col, 2.4, x - 5, -37, x, -33, x + 5, -37)
    linea(g, stadio ? '#eaf7c8' : '#d3dcea', 3.6, x - 6, -46 + (x > 0 ? 0 : 1), x, -49, x + 6, -46 + (x > 0 ? 1 : 0))
  }
  ovale(g, 0, -29, 3.6, 4.4, tl)
  linea(g, col, 2.4, -6, -20, 0, stadio ? -14 : -19, 6, -20)
  if (stadio) for (const x of [-15, 15]) ovale(g, x, -27, 4, 2.4, 'rgba(255,130,110,.5)')
}

const EDIFICI = {
  banco(g) {
    ombra(g, 24, 8, -2)
    for (const x of [-17, 13]) riq(g, x, -18, 5, 18, 2, '#8a5a3c')
    riq(g, -22, -24, 44, 10, 4, '#a5683f')
    riq(g, -22, -26, 44, 8, 4, '#dda168')
    linea(g, '#efc08a', 1.5, -17, -23, 14, -23)
    riq(g, -15, -31, 17, 5, 2, '#f3c98f')
    g.save()
    g.translate(11, -27)
    g.rotate(0.5)
    riq(g, -1.5, -15, 3.4, 15, 1.5, '#8a5a3c')
    riq(g, -6, -19, 12, 7, 2, '#97a2ba')
    riq(g, -6, -19, 12, 3, 1.5, '#cdd5e4')
    g.restore()
  },
  dispensa(g) {
    ombra(g, 23, 8, -2)
    assi(g, -19, -26, 38, 25, 5, '#a5683f', '#dda168')
    riq(g, -20, -12, 40, 4, 1.5, '#8a5a3c')
    tetto(g, -18, -25, 36, 17, BLU)
    cerchio(g, 0, -17, 5, '#8a5a3c')
    cerchio(g, 0, -17, 3.2, '#ffd65c')
  },
  pollaio(g) {
    ombra(g, 46, 13, -6)
    for (const x of [-27, 21]) riq(g, x, -20, 6, 18, 2, '#8a5a3c')
    assi(g, -32, -50, 64, 36, 8, '#b5562f', '#f0895a')
    g.fillStyle = '#5b3426'
    g.beginPath()
    g.roundRect(-8, -38, 16, 22, [8, 8, 0, 0])
    g.fill()
    linea(g, '#dda168', 7, 0, -15, 12, 0)
    for (let k = 0; k < 3; k++) linea(g, '#8a5a3c', 1.6, 1 + k * 4, -10 + k * 4, 6 + k * 4, -13 + k * 4)
    finestra(g, -25, -40, 10, 10)
    finestra(g, 16, -40, 10, 10)
    tetto(g, -34, -48, 68, 28, ORO)
    for (const x of [-20, 20]) for (let k = 0; k < 5; k++) linea(g, '#ffd65c', 2, x - 6 + k * 3, -17, x - 9 + k * 4.4, -12)
  },
  ruota(g) {
    ombra(g, 46, 13, -6)
    muro(g, -16, -2, 50, 38)
    porta(g, 12, -2, 14, 22)
    finestra(g, -8, -30, 10, 10)
    tetto(g, -20, -38, 56, 28, BLU)
    riq(g, -24, -34, 14, 7, 3, '#8a5a3c')
  },
  segheria(g) {
    ombra(g, 46, 13, -6)
    for (const x of [-36, 31]) riq(g, x, -44, 6, 42, 2, '#8a5a3c')
    riq(g, -34, -22, 68, 12, 3, '#a5683f')
    riq(g, -34, -24, 68, 8, 3, '#e8b27a')
    for (let k = 0; k < 3; k++) {
      cerchio(g, 21 + (k % 2) * 9 - 4, -5 - (k === 2 ? 7 : 0), 5, '#8a5a3c')
      cerchio(g, 21 + (k % 2) * 9 - 4, -5 - (k === 2 ? 7 : 0), 3.2, '#f3c98f')
    }
    tetto(g, -40, -44, 80, 24, VERDE)
  },
  macina(g) {
    ombra(g, 46, 14, -6)
    forma(g, '#d9b98d', [[-27, -3], [-20, -62], [20, -62], [27, -3]], 6)
    forma(g, '#fbe6c2', [[-26, -5], [-19, -61], [9, -61], [13, -5]], 4)
    for (const [x, y] of [[-17, -14], [-12, -34], [14, -20], [12, -44], [-14, -50]]) riq(g, x, y, 8, 5, 2, '#e6c9a0')
    porta(g, -8, -2, 16, 24)
    forma(g, '#b8432f', [[-27, -60], [0, -88], [27, -60]], 7)
    forma(g, '#f58a66', [[-23, -61], [-2, -84], [6, -61]], 4)
    riq(g, 24, -14, 14, 13, 5, '#f3e6d0')
    riq(g, 26, -17, 10, 5, 2, '#d2b48c')
  },
  forno(g) {
    ombra(g, 44, 14, -6)
    riq(g, 10, -72, 14, 34, 3, '#b5674a')
    riq(g, 7, -76, 20, 7, 3, '#d98a62')
    g.fillStyle = '#a3553c'
    g.beginPath()
    g.ellipse(0, -12, 38, 40, 0, Math.PI, T)
    g.lineTo(38, -2)
    g.lineTo(-38, -2)
    g.fill()
    g.save()
    g.clip()
    const caso = semina(8)
    for (let r = 0; r < 7; r++) for (let k = -4; k < 5; k++) riq(g, k * 13 + (r % 2 ? 6 : 0), -52 + r * 8, 11.6, 6.6, 2, ['#e39a72', '#d98a62', '#f0ae84'][(caso() * 3) | 0])
    g.restore()
    g.fillStyle = '#5b2f26'
    g.beginPath()
    g.roundRect(-16, -28, 32, 26, [16, 16, 2, 2])
    g.fill()
    riq(g, -22, -5, 44, 6, 3, '#b8c2d6')
  },
  irrigatore(g) {
    ombra(g, 14, 5, -1)
    riq(g, -9, -6, 18, 6, 3, '#8a5a3c')
    riq(g, -3, -22, 6, 18, 2, '#c4852c')
    riq(g, -3, -22, 2.6, 18, 1, '#ffd070')
    cerchio(g, 0, -23, 5, '#2f6f9e')
    cerchio(g, -1.2, -24.4, 2.6, '#9fe3ff')
  },
  alveare(g) {
    ombra(g, 17, 6, -1)
    for (const x of [-11, 8]) riq(g, x, -9, 3.6, 9, 1.5, '#8a5a3c')
    riq(g, -16, -12, 32, 5, 2, '#a5683f')
    for (const [y, a] of [[-15, 13], [-22, 14], [-29, 11.5], [-35, 7]]) {
      ovale(g, 0, y, a + 1.5, 5.6, '#d08a28')
      ovale(g, -1, y - 1, a, 4.4, '#ffca55')
      ovale(g, -4, y - 2, a * 0.45, 1.8, '#ffe59a')
    }
    ovale(g, 0, -17, 3.6, 3, '#5b3426')
  }
}

function gallina(g, passo, tinta) {
  const [a, b] = tinta ? ['#d9894a', '#f3b072'] : ['#e8e0d4', '#ffffff']
  ovale(g, 0, 0, 9, 3, 'rgba(38,70,60,.24)')
  linea(g, '#f0943a', 1.8, -2, -5, -2 - passo * 2, 0)
  linea(g, '#f0943a', 1.8, 2, -5, 2 + passo * 2, 0)
  forma(g, a, [[-9, -10], [-14, -17], [-7, -15]], 3)
  ovale(g, 0, -10, 9.5, 7, a)
  ovale(g, 0, -11.4, 8.4, 5.6, b)
  ovale(g, 7, -17, 4.8, 5.2, b)
  ovale(g, -2, -10, 4.6, 3, a, 0.2)
  cerchio(g, 6, -22, 1.9, '#e8503f')
  cerchio(g, 8.4, -21.4, 1.7, '#e8503f')
  forma(g, '#ffb03a', [[11, -18], [15.5, -16.4], [11, -15]], 1)
  cerchio(g, 8.6, -18, 1.1, '#4a2c20')
}

// ------------------------------------------------------- oggetti e attrezzi

const OGGETTI = {
  fibra(g) {
    for (let k = 0; k < 7; k++) linea(g, ['#57b64d', '#8fd65a', '#b9ea70'][k % 3], 2.8, -6 + k * 2, 11, -5 + k * 1.6, 0, -12 + k * 4, -11)
    linea(g, '#e0b060', 3.6, -7, 4, 0, 6.4, 7, 4)
  },
  legno(g) {
    for (const [x, y] of [[-5, 5], [6, 5], [0, -4]]) {
      riq(g, x - 5, y - 5, 14, 10, 5, '#8a5a3c')
      cerchio(g, x - 1, y, 5.4, '#b5794c')
      cerchio(g, x - 1, y, 3.6, '#f3c98f')
      cerchio(g, x - 1, y, 1.4, '#c98d5a')
    }
  },
  pietra(g) { sasso(g, 0, 10, 12.5, PIETRE.masso, semina(3)) },
  argilla(g) { sasso(g, 0, 10, 12.5, PIETRE.vena_argilla, semina(5)) },
  ghianda(g) {
    ovale(g, 0, 3, 7.4, 9, '#c4852c')
    ovale(g, -2, 2, 3.4, 6, '#eeb044')
    ovale(g, 0, -4.5, 9, 5, '#7d4f36')
    ovale(g, -1.5, -5.8, 6, 2.6, '#a87350')
    linea(g, '#7d4f36', 2.6, 0, -8, 2, -12)
  },
  rapa(g) {
    for (const r of [-0.7, 0, 0.7]) foglia(g, 0, -3, 12, r, '#3f9d4c', '#8fdc62')
    ovale(g, 0, 3, 10, 9, '#c94f8d')
    ovale(g, -2, 1, 7, 6, '#ee7db0')
    ovale(g, 0, 8.5, 5.6, 3.4, '#fff0f4')
    linea(g, '#fff0f4', 2, 0, 11, 0, 14)
  },
  grano(g) {
    for (const d of [-1, 0, 1]) {
      linea(g, '#d79a35', 2.2, d * 2, 13, d * 7, -4)
      for (let j = 0; j < 4; j++) for (const s of [-1, 1]) ovale(g, d * 7 + s * 2.3, -1 - j * 3.7, 2.4, 3.3, s < 0 ? '#ffd65c' : '#efae38', s * 0.5)
    }
  },
  carota(g) {
    for (const r of [-0.6, 0, 0.6]) foglia(g, 4, -5, 11, r + 0.4, '#3f9d4c', '#8fdc62')
    forma(g, '#e8691f', [[-10, 12], [-1, -7], [8, 1]], 6)
    forma(g, '#ff9b45', [[-9, 10], [0, -6], [3, -3]], 3)
    linea(g, '#e8691f', 1.6, -2, -1, 1, 2)
  },
  lavanda(g) {
    for (const d of [-1, 0, 1]) {
      linea(g, '#5aa565', 2.2, d * 2, 13, d * 7, -2)
      for (let j = 0; j < 5; j++) cerchio(g, d * 7 + (j % 2 ? 1.6 : -1.6), 1 - j * 3.2, 3.1 - j * 0.3, j % 2 ? '#8a63e0' : '#b795ff')
    }
  },
  corda(g) {
    for (const [r, c, w] of [[9, '#b98645', 6.5], [9, '#f0c27a', 3.6]]) {
      g.strokeStyle = c
      g.lineWidth = w
      g.beginPath()
      g.ellipse(0, 1, r + 1, r - 1, 0, 0, T)
      g.stroke()
    }
    linea(g, '#f0c27a', 3.6, 8, 5, 12, 9, 10, 13)
  },
  asse(g) {
    for (const [y, c] of [[5, '#c98d5a'], [-3, '#e8b27a']]) {
      forma(g, '#a5683f', [[-12, y + 3], [7, y - 6], [13, y - 2], [-6, y + 7]], 3)
      forma(g, c, [[-12, y], [7, y - 8], [13, y - 4.6], [-6, y + 4]], 2)
      linea(g, '#a5683f', 1, -6, y, 7, y - 5.4)
    }
  },
  uovo(g) {
    ovale(g, 0, 1, 9, 11.4, '#e8cfae')
    ovale(g, -1, 0, 8, 10.4, '#fff4e0')
    ovale(g, -3.4, -4, 2.6, 4, '#fff', 0.4)
  },
  ingranaggio(g) {
    for (let k = 0; k < 8; k++) {
      g.save()
      g.rotate((k * T) / 8)
      riq(g, -3, -13, 6, 8, 2, '#a5683f')
      g.restore()
    }
    cerchio(g, 0, 0, 9.4, '#a5683f')
    cerchio(g, -0.6, -0.8, 8, '#e8b27a')
    cerchio(g, 0, 0, 3.2, '#8a5a3c')
  },
  farina(g) {
    riq(g, -10, -7, 20, 20, 7, '#d9b98d')
    riq(g, -10, -7, 16.5, 18.5, 7, '#fbecd2')
    ovale(g, 0, -8, 7.6, 3.8, '#fff')
    linea(g, '#c4852c', 2.4, -8, -3, 0, -1, 8, -3)
    for (const s of [-1, 1]) for (let j = 0; j < 3; j++) ovale(g, s * 2, 8 - j * 3, 1.7, 2.4, '#efae38', s * 0.5)
  },
  pane(g) {
    ovale(g, 0, 3, 13, 8.6, '#b8692c')
    ovale(g, -0.6, 1, 12, 7.6, '#eba24d')
    for (const x of [-6, 0, 6]) linea(g, '#ffdf9f', 2.6, x - 2, 4, x + 2, -3)
  },
  miele(g) {
    riq(g, -9, -8, 18, 20, 6, '#e08e1e')
    riq(g, -7.4, -4, 14.8, 14.6, 5, '#ffc23d')
    riq(g, -6, -2, 4, 9, 2, '#ffe59a')
    riq(g, -10, -12, 20, 6, 3, '#e8664a')
    riq(g, -10, -12, 13, 3, 1.5, '#ff9b80')
  }
}

const manico = (g, x, y, x2, y2) => {
  linea(g, '#8a5a3c', 5, x, y, x2, y2)
  linea(g, '#d29a68', 2.2, x - 0.6, y - 0.6, x2 - 0.6, y2 - 0.6)
}
const ATTREZZI = {
  falce(g) {
    manico(g, 9, 14, 0, 3)
    for (const [c, w] of [['#7f8cab', 6], ['#e4ebf7', 3]]) {
      g.strokeStyle = c
      g.lineWidth = w
      g.beginPath()
      g.arc(-1, -5, 11, 0.9, 4.4, true)
      g.stroke()
    }
  },
  ascia(g) {
    manico(g, 7, 15, -4, -12)
    forma(g, '#7f8cab', [[-5, -13], [-16, -14], [-15, 0], [-2, -5]], 3)
    forma(g, '#e4ebf7', [[-12, -13], [-16, -14], [-15, 0], [-12, -2]], 2)
  },
  piccone(g) {
    manico(g, 5, 15, -2, -10)
    linea(g, '#7f8cab', 6.5, -15, -2, -5, -17, 13, -10)
    linea(g, '#e4ebf7', 2.6, -14, -4, -5, -18, 11, -12)
  },
  acqua(g) {
    g.strokeStyle = '#2f6f9e'
    g.lineWidth = 3
    g.beginPath()
    g.arc(6, 0, 9, -1.8, 1.5)
    g.stroke()
    linea(g, '#2f6f9e', 5, -5, 5, -15, -7)
    ovale(g, -15, -8, 4.4, 2.8, '#9fdcf5', 0.7)
    riq(g, -8, -6, 16, 18, 4, '#3d86b8')
    riq(g, -8, -6, 8, 18, 4, '#77bbe2')
    ovale(g, 0, -6, 8, 2.8, '#c9f3fb')
  },
  cesto(g) {
    g.strokeStyle = '#a5683f'
    g.lineWidth = 3
    g.beginPath()
    g.arc(0, 0, 11, Math.PI, T)
    g.stroke()
    forma(g, '#a5683f', [[-13, 0], [13, 0], [9, 12], [-9, 12]], 3)
    for (let r = 0; r < 3; r++) for (let k = -3; k < 3; k++) riq(g, k * 4 + (r % 2) * 1.6, 1.4 + r * 3.8, 3.6, 3, 1, (k + r) % 2 ? '#e8b27a' : '#cf9559')
  },
  zappa(g) {
    manico(g, 12, 16, 3, -13)
    // la lama larga, piegata verso chi zappa
    linea(g, '#5f6c8c', 4.5, 3, -13, -6, -14)
    forma(g, '#7f8cab', [[-6, -17], [-4, -11], [-8, 5], [-18, 3], [-14, -12]], 3)
    forma(g, '#b9c4da', [[-7, -15], [-6, -10], [-9, 2], [-16, 1], [-13, -11]], 2)
    linea(g, '#f2f6fd', 3, -17, 3.4, -8.4, 5)
  },
  mano(g) {
    for (const [c, k] of [['#d98f66', 0], ['#ffc99e', -1]]) {
      g.fillStyle = c
      g.beginPath()
      g.roundRect(-7 + k, -2 + k, 15, 15, 6)
      g.roundRect(-6 + k, -14 + k, 5.4, 18, 2.7)
      g.roundRect(-0.4 + k, -4 + k, 4.8, 9, 2.4)
      g.roundRect(4 + k, -2 + k, 4.6, 8, 2.3)
      g.roundRect(-12 + k, 0 + k, 8, 5.4, 2.7)
      g.fill()
    }
  },
  martello(g) {
    manico(g, 7, 15, -3, -8)
    g.save()
    g.translate(-4, -9)
    g.rotate(-0.4)
    riq(g, -11, -6, 22, 11, 3, '#7f8cab')
    riq(g, -11, -6, 22, 5, 2.5, '#e4ebf7')
    g.restore()
  }
}

// La nuvola che copre le terre ancora chiuse.
function nuvola(g, v) {
  const caso = semina(v + 20)
  const p = Array.from({ length: 9 }, (_, k) => [Math.cos((k / 9) * T) * 34, Math.sin((k / 9) * T) * 20, 24 + caso() * 9])
  p.push([0, 0, 38])
  for (const [x, y, r] of p) cerchio(g, x, y + 7, r, '#b3bfee')
  for (const [x, y, r] of p) cerchio(g, x, y, r, ['#d9e0fb', '#e3dcfa', '#d6e9fb'][v])
  for (const [x, y, r] of p) cerchio(g, x - 4, y - 7, r * 0.7, ['#f3f5ff', '#f8f1ff', '#f0f9ff'][v])
}

export function creaSprite(scala) {
  const S = { alberi: {}, alberelli: {}, erba: [], piante: {}, edifici: {}, oggetti: {}, attrezzi: {}, nuvole: [], vene: {}, massi: [] }
  const fa = (w, h, ox, oy, f) => tela(w, h, scala, ox, oy, f)
  for (const k of Object.keys(CHIOME)) {
    S.alberi[k] = [0, 1, 2, 3].map((v) => fa(76, 108, 38, 98, (g) => albero(g, k, v)))
    S.alberelli[k] = fa(30, 36, 15, 30, (g) => alberello(g, k))
  }
  for (let v = 0; v < 8; v++) S.erba.push(fa(64, 48, 32, 38, (g) => erbaAlta(g, v)))
  S.erbaBassa = fa(44, 14, 22, 11, erbaBassa)
  for (let v = 0; v < 3; v++) S.massi.push(fa(56, 46, 28, 34, (g) => masso(g, v)))
  for (const k of ['vena_pietra', 'vena_argilla', 'vena_rame']) S.vene[k] = [0, 1, 2, 3].map((v) => fa(68, 62, 34, 48, (g) => vena(g, k, v)))
  S.cristallo = fa(50, 60, 25, 48, cristallo)
  S.secca = fa(48, 48, 24, 46, (g) => terra(g, false))
  S.bagnata = fa(48, 48, 24, 46, (g) => terra(g, true))
  for (const k of Object.keys(PIANTE)) S.piante[k] = [0, 1, 2, 3].map((s) => fa(52, 60, 26, 50, (g) => pianta(g, k, s)))
  for (const [k, f] of Object.entries(EDIFICI)) S.edifici[k] = fa(108, 112, 54, 96, f)
  S.casa = fa(116, 112, 58, 96, casa)
  S.grande = [0, 1, 2].map((s) => fa(190, 200, 95, 172, (g) => grande(g, s)))
  S.galline = [0, 1].map((t) => [-1, 1].map((k) => fa(40, 34, 18, 28, (g) => gallina(g, k, t))))
  for (const [k, f] of Object.entries(OGGETTI)) S.oggetti[k] = fa(32, 32, 16, 16, f)
  for (const [k, f] of Object.entries(ATTREZZI)) S.attrezzi[k] = fa(42, 42, 21, 21, f)
  for (let v = 0; v < 3; v++) S.nuvole.push(fa(150, 124, 75, 60, (g) => nuvola(g, v)))
  S.ruota = fa(60, 60, 30, 30, (g) => {
    for (let k = 0; k < 8; k++) {
      g.save()
      g.rotate((k * T) / 8)
      riq(g, -2, -25, 4, 25, 1.5, '#a5683f')
      riq(g, -6, -28, 12, 6, 2, '#dda168')
      g.restore()
    }
    for (const [r, w, c] of [[21, 5, '#8a5a3c'], [21, 2.4, '#e8b27a']]) {
      g.strokeStyle = c
      g.lineWidth = w
      g.beginPath()
      g.arc(0, 0, r, 0, T)
      g.stroke()
    }
    cerchio(g, 0, 0, 5, '#8a5a3c')
    cerchio(g, -1, -1, 2.6, '#ffd65c')
  })
  S.lama = fa(36, 36, 18, 18, (g) => {
    forma(g, '#8d99b5', Array.from({ length: 24 }, (_, k) => [Math.cos((k * T) / 24) * (k % 2 ? 12 : 16), Math.sin((k * T) / 24) * (k % 2 ? 12 : 16)]), 1)
    cerchio(g, 0, 0, 11.4, '#dbe3f2')
    cerchio(g, -2, -2, 7, '#f6f9ff')
    cerchio(g, 0, 0, 3, '#7f8cab')
  })
  S.pale = fa(84, 84, 42, 42, (g) => {
    for (let k = 0; k < 4; k++) {
      g.save()
      g.rotate((k * T) / 4)
      riq(g, -1.6, -39, 3.2, 39, 1.5, '#8a5a3c')
      riq(g, 1, -38, 11, 27, 2, '#fff8e8')
      riq(g, 1, -38, 11, 5, 2, '#f58a66')
      for (let j = 0; j < 3; j++) linea(g, '#d9b98d', 1, 2, -29 + j * 7, 11, -29 + j * 7)
      g.restore()
    }
    cerchio(g, 0, 0, 4.6, '#8a5a3c')
    cerchio(g, -1, -1, 2.4, '#ffd65c')
  })
  return S
}

// Un disegno pronto per l'interfaccia, come immagine.
export function figura(s, lato) {
  // via il vuoto attorno, cosi' le cose piccole non restano piccole nei menu
  const { width: w, height: h } = s.c
  const px = s.c.getContext('2d').getImageData(0, 0, w, h).data
  let [x0, y0, x1, y1] = [w, h, 0, 0]
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (px[(y * w + x) * 4 + 3] > 90) {
    if (x < x0) x0 = x
    if (x > x1) x1 = x
    if (y < y0) y0 = y
    if (y > y1) y1 = y
  }
  const l = x1 - x0 + 1
  const a = y1 - y0 + 1
  const k = Math.min(lato / l, lato / a)
  const c = document.createElement('canvas')
  c.width = c.height = lato
  c.getContext('2d').drawImage(s.c, x0, y0, l, a, (lato - l * k) / 2, (lato - a * k) / 2, l * k, a * k)
  return c.toDataURL()
}
