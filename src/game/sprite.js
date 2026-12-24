// Tutte le figure del gioco. Si disegnano **una volta sola** dentro tele
// nascoste, alla risoluzione dello schermo, e poi si copiano: cosi' ogni goblin
// puo' avere orecchie, occhi e tunica senza pesare sul telefono.

import { grafica, scuole, guardiani } from './config.js'

const K = grafica.contorno
const TAU = Math.PI * 2

export function tela(larghezza, altezza, scala) {
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.ceil(larghezza * scala))
  c.height = Math.max(1, Math.ceil(altezza * scala))
  const x = c.getContext('2d')
  x.scale(scala, scala)
  x.lineJoin = 'round'
  x.lineCap = 'round'
  return [c, x]
}

function forma(x, colore, spessore = 1.5) {
  x.fillStyle = colore
  x.fill()
  if (spessore) {
    x.strokeStyle = K
    x.lineWidth = spessore
    x.stroke()
  }
}
const palla = (x, cx, cy, rx, ry, colore, s) => { x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, TAU); forma(x, colore, s) }
const poli = (x, punti, colore, s) => {
  x.beginPath()
  for (let i = 0; i < punti.length; i += 2) i ? x.lineTo(punti[i], punti[i + 1]) : x.moveTo(punti[0], punti[1])
  x.closePath()
  forma(x, colore, s)
}
const linea = (x, punti, colore, s) => {
  x.beginPath()
  for (let i = 0; i < punti.length; i += 2) i ? x.lineTo(punti[i], punti[i + 1]) : x.moveTo(punti[0], punti[1])
  x.strokeStyle = colore
  x.lineWidth = s
  x.stroke()
}
const asta = (x, x1, y1, x2, y2, colore, s) => { linea(x, [x1, y1, x2, y2], K, s + 2); linea(x, [x1, y1, x2, y2], colore, s) }
const occhio = (x, cx, cy, r, colore = '#ffe95c') => { x.fillStyle = colore; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill() }
const pieno = (x, colore, cx, cy, rx, ry) => { x.fillStyle = colore; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, TAU); x.fill() }
const fiamma = (x, cx, cy, s) => {
  x.beginPath(); x.moveTo(cx, cy - s * 1.6); x.quadraticCurveTo(cx + s * 1.2, cy - s * 0.2, cx + s * 0.6, cy + s * 0.6); x.quadraticCurveTo(cx, cy + s, cx - s * 0.6, cy + s * 0.6); x.quadraticCurveTo(cx - s * 1.2, cy - s * 0.2, cx, cy - s * 1.6)
  forma(x, '#ff7b2b', 1)
  pieno(x, '#ffe07a', cx, cy + s * 0.1, s * 0.4, s * 0.6)
}

// Ogni figura guarda a destra, ha i piedi a y = 10 e raggio 10.
const FIGURE = {
  goblin(x, c = '#7cc04a', tunica = '#8a5a35') {
    pieno(x, K, -3, 9.5, 3, 1.8); pieno(x, K, 3.5, 9.5, 3, 1.8)
    poli(x, [-5.5, 0, 5.5, 0, 6.5, 8.5, -6.5, 8.5], tunica)
    linea(x, [-6, 4.5, 6, 4.5], '#4b2f1d', 1.6)
    poli(x, [-7, -9, -16, -13, -8, -4], c); poli(x, [7, -9, 15, -14, 8, -4], c)
    palla(x, 0, -7, 8.6, 7.4, c)
    pieno(x, 'rgba(255,255,255,0.22)', -2.5, -10.5, 3.6, 2)
    occhio(x, 1.2, -7.6, 1.9); occhio(x, 6, -7.6, 1.7); occhio(x, 1.9, -7.4, 0.8, K); occhio(x, 6.5, -7.4, 0.8, K)
    linea(x, [1, -3.2, 5.5, -3.6], K, 1.2); linea(x, [3.2, -3.4, 3.5, -2], '#fff', 1.1)
    asta(x, 7, 4, 11.5, -5, '#9c7447', 2.6)
  },
  predone(x) {
    FIGURE.goblin(x, '#8fae3c', '#3f3a48')
    x.beginPath(); x.moveTo(-9, -4); x.quadraticCurveTo(-10, -17, 1, -16.5); x.quadraticCurveTo(9, -16, 9, -10.5); x.quadraticCurveTo(0, -13, -4, -4); x.closePath(); forma(x, '#c23a34')
    asta(x, 7, 5, 12, -7, '#7b5a37', 2.2); fiamma(x, 12.5, -11, 4)
  },
  lupo(x, c = '#8b95a5', scuro = '#5b6474', o = '#ffe95c') {
    poli(x, [-11, -2, -19, -8, -13, 3], scuro)
    for (const a of [-8, -4, 4, 8]) asta(x, a, 3, a + 0.5, 9, scuro, 2.6)
    palla(x, -1, 0, 11.5, 6, c); poli(x, [3, -7, 1, -13, 8, -9], scuro); poli(x, [8, -8, 9, -14, 13, -7], c)
    palla(x, 9, -4, 6.2, 5.4, c); poli(x, [12, -4.5, 18.5, -2, 12.5, 1], c)
    occhio(x, 10.5, -5.4, 1.5, o); occhio(x, 18, -2, 1.2, K); pieno(x, 'rgba(255,255,255,0.18)', -3, -3, 7, 2)
  },
  orco(x) {
    pieno(x, K, -4, 10, 4, 2); pieno(x, K, 4, 10, 4, 2)
    asta(x, 9, 6, 15, -13, '#8b683f', 2.6); poli(x, [10, -17, 20, -15, 19, -6, 13, -8], '#cfd6de')
    palla(x, 0, 1, 10.5, 9, '#5c8a3f'); poli(x, [-9, 3, 9, 3, 8, 10, -8, 10], '#6d4528')
    palla(x, -9, -4, 4.6, 4, '#7a818c'); palla(x, 9, -3, 4.2, 3.8, '#7a818c')
    palla(x, 1, -8, 6.6, 6, '#6fa34a'); occhio(x, 1.5, -9, 1.3, '#ff5f45'); occhio(x, 5, -9, 1.2, '#ff5f45')
    poli(x, [0, -5, 0.8, -8, 2, -5], '#fff', 0.8); poli(x, [4, -5, 5.2, -8, 6, -5], '#fff', 0.8); linea(x, [-1, -4.6, 6.4, -4.8], K, 1.2)
  },
  sciamano(x) {
    asta(x, 10, 9, 10, -13, '#7b5a37', 2.2); palla(x, 10, -15, 3.8, 3.8, '#62f0c8')
    poli(x, [-4, -4, 4, -4, 8, 10, -8, 10], '#395a9c'); linea(x, [0, -3, 0, 9], '#ffd76a', 1.4)
    palla(x, 0, -7, 7, 6.2, '#7cc04a'); occhio(x, 1.5, -7, 1.5, '#62f0c8'); occhio(x, 5, -7, 1.4, '#62f0c8')
    palla(x, -0.5, -13, 6.2, 4, '#efe6d2'); occhio(x, -2, -12.6, 1.2, K); occhio(x, 2, -12.6, 1.2, K)
    linea(x, [-6, -15, -10, -20], '#e2574c', 2.4); linea(x, [5, -16, 7, -21], '#e2574c', 2.4)
  },
  scheletro(x) {
    asta(x, -2.5, 4, -3.5, 9.5, '#e9e3d3', 1.8); asta(x, 2.5, 4, 3.5, 9.5, '#e9e3d3', 1.8)
    palla(x, 0, 0.5, 5, 5, '#3a3444'); for (const a of [-2, 0.6, 3.2]) linea(x, [-3.6, a, 3.6, a], '#e9e3d3', 1.3)
    asta(x, 5, 1, 9, -1, '#e9e3d3', 1.6); asta(x, 9, 2, 14, -11, '#b9c4d0', 2)
    palla(x, 0.5, -8.5, 6.8, 6.4, '#f1ebdc'); occhio(x, 1, -8.8, 1.9, K); occhio(x, 5, -8.8, 1.7, K); occhio(x, 1.3, -8.8, 0.8, '#7ce8ff'); occhio(x, 5.3, -8.8, 0.8, '#7ce8ff')
    linea(x, [1, -4.4, 5.4, -4.6], K, 1)
  },
  arciere(x) {
    FIGURE.scheletro(x)
    x.beginPath(); x.moveTo(-7, -3); x.quadraticCurveTo(-9, -17, 2, -16.5); x.quadraticCurveTo(8, -16, 8, -12); x.quadraticCurveTo(-1, -13, -3, -3); x.closePath(); forma(x, '#4c6a8f')
    x.beginPath(); x.arc(8, -1, 10, -1.2, 1.2); x.strokeStyle = K; x.lineWidth = 3.6; x.stroke(); x.strokeStyle = '#b98a4e'; x.lineWidth = 1.8; x.stroke()
    linea(x, [11.6, -10.3, 11.6, 8.3], '#efe6d2', 0.8)
  },
  zombi(x) {
    pieno(x, K, -3.5, 10, 3.6, 1.8); pieno(x, K, 4, 10, 3.6, 1.8)
    poli(x, [-6.5, -2, 6, -2, 7, 9, 3, 7.5, 0, 9.5, -3, 7.5, -7, 9], '#6a5a7a')
    asta(x, 4, 0, 13, -1.5, '#9fb58a', 3); asta(x, 2, 2.5, 11, 2.5, '#9fb58a', 3)
    palla(x, 0.5, -8, 7.4, 6.8, '#a9bf93'); pieno(x, '#7c9168', -3, -10, 2.6, 2); occhio(x, 2, -8.5, 2, '#fff'); occhio(x, 6, -8, 1.4, '#fff'); occhio(x, 2.4, -8.3, 0.8, K); occhio(x, 6.2, -8, 0.7, K)
    linea(x, [1.5, -3.6, 6, -4.2], '#5b2430', 1.8)
  },
  spettro(x) {
    x.globalAlpha = 0.86
    x.beginPath(); x.moveTo(-8, 8); x.quadraticCurveTo(-10, -14, 1, -14); x.quadraticCurveTo(11, -14, 9, 6); x.lineTo(6, 3.5); x.lineTo(3, 9); x.lineTo(-0.5, 4); x.lineTo(-4, 10); x.closePath(); forma(x, '#bfe6f5', 1.3)
    x.globalAlpha = 1
    occhio(x, 1, -6, 2.1, '#16304a'); occhio(x, 6, -6, 1.9, '#16304a'); pieno(x, '#16304a', 3.6, -0.8, 1.6, 2.4)
  },
  ariete(x) {
    pieno(x, K, -5, 10, 4.6, 2); pieno(x, K, 5, 10, 4.6, 2)
    poli(x, [-10, -6, -4, -12, 7, -11, 11, -4, 9, 8, -9, 8], '#8a8f9c'); poli(x, [-4, -12, 7, -11, 4, -5, -5, -5], '#a7adba', 0.8)
    linea(x, [-6, -1, -2, 2, -4, 6], '#565b68', 1.4); poli(x, [8, -9, 18, -5, 18, 3, 8, 4], '#5d6270'); palla(x, 17, -1, 3.4, 4.4, '#b7793e')
    occhio(x, 3, -5, 2, '#ff9d3d'); occhio(x, 7.4, -5, 1.6, '#ff9d3d')
  },
  diavoletto(x) {
    linea(x, [-5, 5, -11, 3, -12, -3], K, 3.4); linea(x, [-5, 5, -11, 3, -12, -3], '#d8432f', 1.8)
    pieno(x, K, -3, 9.6, 2.8, 1.6); pieno(x, K, 3, 9.6, 2.8, 1.6); palla(x, 0, 3.5, 5.4, 5.4, '#b8322a')
    poli(x, [-6, -10, -8, -18, -1, -13], '#f0dcb0'); poli(x, [3, -13, 9, -18, 7, -9], '#f0dcb0')
    palla(x, 0, -7, 7.6, 6.6, '#e2503a'); occhio(x, 1.4, -7.6, 1.8); occhio(x, 5.6, -7.6, 1.6); occhio(x, 1.9, -7.4, 0.8, K); occhio(x, 6, -7.4, 0.7, K)
    poli(x, [0.5, -3.6, 6, -4, 3.5, -1.6], '#fff', 0.8); asta(x, 8, 8, 11, -8, '#3a3444', 1.8); linea(x, [8.6, -8, 9, -12], K, 1.8); linea(x, [11, -8, 11.6, -13], K, 1.8); linea(x, [13.4, -7.4, 14.4, -11.6], K, 1.8)
  },
  segugio(x) {
    for (const [a, b] of [[-10, -7], [-5, -9], [0, -9], [4, -11]]) fiamma(x, a, b, 3.4)
    FIGURE.lupo(x, '#5a2430', '#38151f', '#ffb13d')
    linea(x, [-6, -1, -2, 2, 3, 0], '#ff7b2b', 1.4)
  },
  folle(x) {
    poli(x, [-4, -5, 4, -5, 8, 10, -8, 10], '#7a3b8c'); x.beginPath(); x.moveTo(-7, -3); x.quadraticCurveTo(-7, -17, 1, -18); x.quadraticCurveTo(9, -15, 8, -3); x.closePath(); forma(x, '#8f48a3')
    palla(x, 2.5, -8, 4.6, 5, '#23182c', 1); occhio(x, 1.4, -8.6, 1.4, '#fff'); occhio(x, 5, -8.6, 1.4, '#fff')
    palla(x, 8, 2, 6.2, 6.2, '#30303c'); pieno(x, 'rgba(255,255,255,0.35)', 6, -0.4, 1.8, 1.4); linea(x, [11, -3, 13.5, -7], '#d8b98a', 1.6); fiamma(x, 14, -9, 2.4)
  },
  gargolla(x) {
    poli(x, [-4, -4, -19, -14, -17, -4, -13, -2, -11, 4], '#6b6f82'); poli(x, [4, -4, 17, -15, 16, -4, 12, -2, 10, 4], '#7f8499')
    palla(x, 0, 2, 6.4, 7.4, '#8d92a8'); poli(x, [-5, -10, -7, -16, -1, -12], '#5b5f70'); poli(x, [3, -12, 8, -16, 7, -9], '#5b5f70')
    palla(x, 1, -7, 6.2, 5.6, '#9ba0b6'); occhio(x, 2, -7.6, 1.5, '#ff4f4f'); occhio(x, 5.6, -7.6, 1.3, '#ff4f4f'); linea(x, [1.6, -3.8, 5.8, -4.2], K, 1.2)
  },
  re_troll(x) {
    pieno(x, K, -4.5, 10, 4, 1.8); pieno(x, K, 4.5, 10, 4, 1.8)
    asta(x, 8.5, 4, 15, -10, '#7b5a37', 2.4); palla(x, 15.5, -12, 4.2, 5, '#9c7447', 1); for (const [a, b] of [[12.4, -15], [18.6, -14], [19, -9.6]]) occhio(x, a, b, 0.9, '#e9e3d3')
    palla(x, -0.5, 1, 10, 9, '#4d8f86', 1.1); pieno(x, '#72b5a5', 1.5, 3, 6, 5.6); poli(x, [-8, 6, 8, 6, 7, 10, -7, 10], '#7a4b2b', 1)
    palla(x, -8.6, -1, 3.4, 4.6, '#5ba096', 1); palla(x, 8.6, 1, 3, 4, '#5ba096', 1)
    palla(x, 2, -7.4, 6, 5.2, '#5fa99e', 1.1); palla(x, 6.4, -6, 2.6, 2, '#4d8f86', 0.9); occhio(x, 2.6, -8.8, 1.1); occhio(x, 6, -9, 1); poli(x, [2, -4, 2.8, -7, 4, -4], '#fff', 0.6)
    poli(x, [-3.4, -11, -4, -17, -1, -14, 1.6, -18.4, 3.8, -14.2, 7, -17, 7, -11], '#ffcf4a', 1); occhio(x, 1.7, -12.8, 0.9, '#e2574c')
  },
  lich(x) {
    asta(x, 10, 10, 10, -14, '#3a3444', 1.6); palla(x, 10, -16, 3, 3, '#9cff6a', 0.9)
    poli(x, [-4.5, -6, 4.5, -6, 9, 10, 4, 8, 0, 10.4, -4, 8, -9, 10], '#4a2f78', 1.1); poli(x, [-1.6, -5, 1.6, -5, 3, 8.6, -3, 8.6], '#7a4fc0', 0.7)
    poli(x, [-9, -5.4, -4, -8.6, 4, -8.6, 8, -5.4, 4, -3, -4.5, -3], '#2f1e50', 1); asta(x, 6, -2, 10, -1, '#e9e3d3', 1.2)
    palla(x, 0.6, -10.4, 4.9, 4.7, '#f1ebdc', 1); occhio(x, 1, -10.6, 1.4, K); occhio(x, 4, -10.6, 1.3, K); occhio(x, 1.2, -10.6, 0.7, '#9cff6a'); occhio(x, 4.2, -10.6, 0.7, '#9cff6a'); linea(x, [1, -7.4, 4, -7.5], K, 0.7)
    poli(x, [-4, -13.4, -5, -19, -2, -16, 0.4, -20.6, 2.6, -16, 5.6, -19, 5, -13.4], '#d9b13b', 0.9)
  },
  drago(x) {
    x.beginPath(); x.moveTo(-3, -3); x.quadraticCurveTo(-8, -20, -20, -17); x.quadraticCurveTo(-16, -12, -17, -8); x.quadraticCurveTo(-13, -9, -11.5, -4); x.quadraticCurveTo(-8, -5, -6, 1); x.closePath(); forma(x, '#8e2330', 0.9)
    linea(x, [-3, -3, -17, -8], '#5a1420', 0.7); linea(x, [-3, -3, -11.5, -4], '#5a1420', 0.7)
    x.beginPath(); x.moveTo(-6, 3); x.quadraticCurveTo(-14, 9, -20, 3); x.quadraticCurveTo(-14, 5, -8, -1); x.closePath(); forma(x, '#c23a34', 0.9); poli(x, [-20, 4.6, -23.4, 1.4, -18.6, 1.2], '#ffb13d', 0.7)
    palla(x, -1, 1.6, 8, 5.4, '#d14838', 0.9); pieno(x, '#f0a35a', 0.6, 3.8, 5.6, 2.7)
    x.beginPath(); x.moveTo(2, -1); x.quadraticCurveTo(6, -4, 6, -9); x.lineTo(11, -7); x.quadraticCurveTo(11, -1, 5, 4); x.closePath(); forma(x, '#d14838', 0.9)
    palla(x, 10, -9, 4.4, 3.4, '#d14838', 0.9); poli(x, [12, -11.4, 19, -8.6, 12.6, -5.8], '#d14838', 0.9); poli(x, [6.6, -11, 2.6, -16, 8.8, -12], '#f0dcb0', 0.7); poli(x, [9, -12, 6.6, -17.4, 11.4, -12], '#f0dcb0', 0.7)
    occhio(x, 11.2, -9.8, 1.1); occhio(x, 11.6, -9.7, 0.45, K); occhio(x, 17.4, -8.8, 0.5, K)
    x.beginPath(); x.moveTo(1, -3); x.quadraticCurveTo(0, -20, 12, -22); x.quadraticCurveTo(9, -16, 11, -13); x.quadraticCurveTo(7, -12, 6.4, -6); x.quadraticCurveTo(4, -6, 4, -1); x.closePath(); forma(x, '#b02d35', 0.9)
    linea(x, [1.4, -3, 11, -13], '#6d1a26', 0.7); asta(x, -4, 6, -5, 9.6, '#a83030', 1.3); asta(x, 3, 6, 4, 9.6, '#a83030', 1.3)
  }
}

// --------------------------------------------------------------- gli edifici
// Origine al centro del posto (0,0), larghi 44: la base sta a y = 18.

const PIETRA = '#a7a4ad'
const mattoni = (x, x1, y1, x2, y2, colore) => {
  x.strokeStyle = colore; x.lineWidth = 0.8; x.beginPath()
  let riga = 0
  for (let y = y1 + 5; y < y2; y += 5) {
    x.moveTo(x1, y); x.lineTo(x2, y)
    for (let a = x1 + (riga % 2 ? 4 : 8); a < x2; a += 8) { x.moveTo(a, y - 5); x.lineTo(a, y) }
    riga++
  }
  x.stroke()
}
const rett = (x, a, b, l, h, colore, s) => { x.beginPath(); x.rect(a, b, l, h); forma(x, colore, s) }
const finestra = (x, a, b, l = 5, h = 6) => { rett(x, a, b, l, h, '#ffd36b', 1.2); linea(x, [a + l / 2, b, a + l / 2, b + h], '#7a4b2b', 0.8) }
const merli = (x, a, b, l, n, h, colore) => { const w = l / (n * 2 - 1); for (let i = 0; i < n; i++) rett(x, a + i * w * 2, b - h, w, h, colore, 1.2) }

const TETTI = [['#c4523e', '#97392d'], ['#c98a3a', '#996424'], ['#5f7fa8', '#446085'], ['#8f5a8c', '#6c4069']]

const EDIFICI = {
  casa(x, v) {
    const [t, t2] = TETTI[v % 4]
    rett(x, 7, -27, 5, 12, '#8a8088', 1.2)
    rett(x, -16, -6, 32, 23, '#ecdcb8'); linea(x, [-16, 5, 16, 5], '#7a4b2b', 2); linea(x, [-6, -6, -6, 17], '#7a4b2b', 2); linea(x, [6, -6, 6, 17], '#7a4b2b', 2)
    rett(x, -4, 7, 8, 10, '#6d4528', 1.3); occhio(x, 2, 12, 0.8, '#ffcf4a'); finestra(x, -14, -3); finestra(x, 9, -3)
    poli(x, [-20, -4, -12, -23, 12, -23, 20, -4], t); poli(x, [-20, -4, -19, -7, 19, -7, 20, -4], t2, 0)
    x.strokeStyle = t2; x.lineWidth = 1; x.beginPath(); for (const y of [-19, -15, -11]) { x.moveTo(-12 - (y + 23) * 0.42, y); x.lineTo(12 + (y + 23) * 0.42, y) } x.stroke()
    pieno(x, 'rgba(255,255,255,0.16)', -4, -19, 7, 2)
  },
  arcieri(x, liv) {
    asta(x, -11, 17, -8, -10, '#7b5a37', 3); asta(x, 11, 17, 8, -10, '#7b5a37', 3); asta(x, -10, 8, 10, 0, '#7b5a37', 2); asta(x, 10, 8, -10, 0, '#7b5a37', 2)
    rett(x, -13, -18, 26, 10, '#a87a49'); linea(x, [-13, -13, 13, -13], '#7b5a37', 1); poli(x, [-16, -24, 0, -38, 16, -24], '#4c6a8f'); rett(x, -10, -24, 20, 6, '#2a2030', 1)
    occhio(x, -4, -21, 1.6, '#f3cfa6'); occhio(x, 4, -21, 1.6, '#f3cfa6'); if (liv > 1) linea(x, [0, -38, 0, -46], K, 1.4), poli(x, [0, -46, 9, -43, 0, -40], '#e2574c', 1)
  },
  braciere(x, liv) {
    rett(x, -10, 8, 20, 9, PIETRA); poli(x, [-14, -4, 14, -4, 9, 8, -9, 8], '#5d5562'); linea(x, [-12, -1, 12, -1], '#8a8088', 1.2)
    fiamma(x, -6, -7, 5.4); fiamma(x, 7, -7, 5); fiamma(x, 0, -10, 7 + liv)
  },
  obelisco(x, liv) {
    rett(x, -11, 10, 22, 7, '#6f7d90'); poli(x, [-7, 10, -4.5, -26, 0, -33, 4.5, -26, 7, 10], '#7fc4e8'); poli(x, [0, -33, 4.5, -26, 7, 10, 1.5, 10], '#5499c4', 0.6)
    linea(x, [-1.5, -18, -1.5, -10, 1.5, -6, -1.5, -2], '#e8fbff', 1.4)
    for (let i = 0; i < liv; i++) poli(x, [-13 + i * 9, 10, -11 + i * 9, 1, -8 + i * 9, 10], '#cdf2ff', 1)
  },
  spira(x, liv) {
    rett(x, -9, -8, 18, 25, '#8b86a0'); mattoni(x, -9, -8, 9, 17, 'rgba(40,30,60,0.35)'); finestra(x, -2.5, 0); poli(x, [-13, -8, 0, -32, 13, -8], '#5b4a94')
    linea(x, [0, -32, 0, -37], K, 1.4); palla(x, 0, -40, 4 + liv * 0.6, 4 + liv * 0.6, '#ffe14d', 1.2); pieno(x, '#fff', -1.2, -41.4, 1.3, 1.1)
  },
  alambicco(x, liv) {
    rett(x, -12, 8, 24, 9, '#7b5a37'); palla(x, -2, -3, 11, 11, '#cfe6d2'); x.save(); x.beginPath(); x.arc(-2, -3, 9.8, 0, TAU); x.clip(); x.fillStyle = '#8fd13c'; x.fillRect(-14, -4 - liv, 26, 16); x.restore()
    for (const [a, b, r] of [[-5, 1, 1.6], [1, 3, 1.2], [-1, -2, 1]]) occhio(x, a, b, r, '#d8ff9a')
    rett(x, -5, -21, 6, 8, '#cfe6d2', 1.2); rett(x, -6, -24, 8, 3.4, '#7b5a37', 1); linea(x, [1, -18, 10, -20, 13, -8], K, 3.4); linea(x, [1, -18, 10, -20, 13, -8], '#d8b98a', 1.6); pieno(x, 'rgba(255,255,255,0.5)', -6, -8, 2, 3.4)
  },
  cappella(x, liv) {
    rett(x, -14, -4, 28, 21, '#e4e0ea'); poli(x, [-18, -3, 0, -18, 18, -3], '#8c6fb0'); rett(x, -5, -29, 10, 14, '#e4e0ea'); poli(x, [-8, -28, 0, -42, 8, -28], '#8c6fb0')
    linea(x, [0, -42, 0, -49], '#ffcf4a', 1.8); linea(x, [-2.8, -46.6, 2.8, -46.6], '#ffcf4a', 1.8); palla(x, 0, -22, 2.6, 2.6, '#ffcf4a', 1); x.beginPath(); x.moveTo(-4, 17); x.lineTo(-4, 9); x.arc(0, 9, 4, Math.PI, 0); x.lineTo(4, 17); x.closePath(); forma(x, '#6d4528', 1.2)
    finestra(x, -12, 2, 4, 7); finestra(x, 8, 2, 4, 7); if (liv > 1) palla(x, 0, -6, 3, 3, '#ffb7e4', 1)
  },
  mercato(x, liv) {
    rett(x, -15, 2, 30, 15, '#a87a49'); asta(x, -15, 16, -15, -14, '#7b5a37', 2); asta(x, 15, 16, 15, -14, '#7b5a37', 2)
    for (let i = 0; i < 6; i++) poli(x, [-18 + i * 6, -8, -15 + i * 5, -21, -10 + i * 5, -21, -12 + i * 6, -8], i % 2 ? '#fff3d6' : '#d8574a', 1)
    for (const [a, c] of [[-9, '#e2503a'], [-3, '#8fd13c'], [3, '#ffcf4a'], [9, '#e2873a']]) palla(x, a, 1, 3, 3, c, 1)
    for (let i = 0; i < liv; i++) palla(x, -7 + i * 7, 10, 3, 2.6, '#ffcf4a', 1)
  },
  spine(x, liv) {
    pieno(x, 'rgba(20,12,18,0.55)', 0, 2, 20, 17); pieno(x, '#3b2c26', 0, 3, 17, 14)
    for (const [a, b] of [[-10, -3], [-2, -6], [7, -3], [-12, 6], [-4, 4], [4, 5], [11, 6], [-7, 13], [1, 14], [8, 13]]) poli(x, [a - 2.6, b + 2, a, b - 7 - liv, a + 2.6, b + 2], '#cfd6de', 1)
  },
  macerie(x) {
    pieno(x, 'rgba(20,12,18,0.45)', 0, 9, 19, 9)
    for (const [a, b, r, c] of [[-10, 8, 5, '#7a747e'], [-2, 5, 6, '#8d8791'], [8, 8, 5.4, '#6c6670'], [3, 12, 4.6, '#9a949e'], [-6, 13, 4, '#837d87']]) poli(x, [a - r, b + r * 0.6, a - r * 0.5, b - r * 0.7, a + r * 0.6, b - r * 0.6, a + r, b + r * 0.5], c, 1.2)
    asta(x, -12, 4, -4, -8, '#4b3226', 2.4); asta(x, 6, 5, 13, -5, '#4b3226', 2.4)
  }
}

function torre(x, guardiano) {
  const s = scuole[guardiani[guardiano].scuola]
  pieno(x, 'rgba(15,10,20,0.35)', 0, 22, 32, 10)
  rett(x, -26, 2, 52, 20, '#8f8b98'); mattoni(x, -26, 2, 26, 22, 'rgba(40,30,60,0.3)'); merli(x, -27, 2, 54, 5, 6, '#a7a4ad')
  poli(x, [-17, 6, -14, -44, 14, -44, 17, 6], '#b7b4c0', 1.8); x.save(); x.beginPath(); x.moveTo(-17, 6); x.lineTo(-14, -44); x.lineTo(14, -44); x.lineTo(17, 6); x.clip(); mattoni(x, -18, -44, 18, 8, 'rgba(50,40,70,0.28)'); x.fillStyle = 'rgba(30,20,50,0.18)'; x.fillRect(4, -46, 16, 56); x.restore()
  x.beginPath(); x.moveTo(-6, 22); x.lineTo(-6, 11); x.arc(0, 11, 6, Math.PI, 0); x.lineTo(6, 22); x.closePath(); forma(x, '#5d3a22', 1.6); linea(x, [0, 6, 0, 22], '#3a2214', 1)
  for (const [a, b] of [[-8, -8], [5, -20], [-8, -32]]) { x.beginPath(); x.moveTo(a, b + 8); x.lineTo(a, b + 2); x.arc(a + 2.5, b + 2, 2.5, Math.PI, 0); x.lineTo(a + 5, b + 8); x.closePath(); forma(x, '#ffd36b', 1.2) }
  rett(x, -19, -52, 38, 9, '#a7a4ad', 1.6); merli(x, -19, -52, 38, 4, 6, '#c3c0cc')
  poli(x, [-12, -56, 0, -82, 12, -56], s.scuro, 1.7); poli(x, [-12, -56, 0, -82, -2, -56], s.colore, 0.6)
  linea(x, [0, -82, 0, -96], K, 1.8); poli(x, [-14, -40, -7, -40, -7, -22, -10.5, -26, -14, -22], s.colore, 1.2)
}

const OSTACOLI = [
  (x) => { asta(x, 0, 16, 0, 4, '#6d4a30', 4); palla(x, -7, -2, 9, 8, '#3f7a4c'); palla(x, 7, -1, 9, 8, '#3a7047'); palla(x, 0, -11, 10, 9, '#4f9159'); pieno(x, 'rgba(255,255,255,0.14)', -3, -15, 4.5, 2.6) },
  (x) => { palla(x, 0, 8, 14, 9, '#8d8791'); pieno(x, '#a7a4ad', -3, 4, 8, 4); palla(x, 10, 13, 5, 4, '#7a747e') },
  (x) => { rett(x, -11, 4, 22, 13, PIETRA); mattoni(x, -11, 4, 11, 17, 'rgba(40,30,60,0.35)'); pieno(x, '#1f3b55', 0, 4, 10, 3.4); asta(x, -10, 4, -10, -14, '#7b5a37', 2); asta(x, 10, 4, 10, -14, '#7b5a37', 2); poli(x, [-15, -13, 0, -24, 15, -13], '#c4523e'); linea(x, [0, -14, 0, -2], '#d8b98a', 1); rett(x, -3, -4, 6, 5, '#7b5a37', 1) },
  (x) => { for (const [a, b, l] of [[-13, 8, 26], [-10, 0, 20]]) { rett(x, a, b, l, 8, '#d8ab4e', 1.3); linea(x, [a + l * 0.3, b, a + l * 0.3, b + 8], '#a87a2f', 1.2); linea(x, [a + l * 0.7, b, a + l * 0.7, b + 8], '#a87a2f', 1.2) } palla(x, 0, -4, 7, 5, '#e2b95c'); }
]

const AMPOLLE = { fuoco: '#ff8a3d', gelo: '#7fd8ff', furia: '#ffcf4a', cura: '#ff6d8d', oro: '#ffcf4a' }

function ampolla(x, tipo) {
  const c = AMPOLLE[tipo]
  if (tipo === 'oro') { palla(x, 0, 2, 9, 8, '#a87a49'); poli(x, [-4, -5, 4, -5, 6, -10, -6, -10], '#a87a49'); linea(x, [-5, -5, 5, -5], '#ffcf4a', 2); palla(x, 0, 3, 3.6, 3.6, '#ffcf4a', 1); return }
  if (tipo === 'furia') { x.beginPath(); x.moveTo(-10, -6); x.quadraticCurveTo(-6, 8, 8, 7); x.lineTo(11, 0); x.quadraticCurveTo(0, 2, -5, -9); x.closePath(); forma(x, '#e9d3a2'); linea(x, [-2, 0, -5, 4], '#a87a2f', 2.4); linea(x, [3, 2.4, 2, 6.6], '#a87a2f', 2.4); return }
  palla(x, 0, 2, 8.6, 8.4, '#e8f4f6'); x.save(); x.beginPath(); x.arc(0, 2, 7.4, 0, TAU); x.clip(); x.fillStyle = c; x.fillRect(-9, 0, 18, 12); x.restore()
  rett(x, -3, -11, 6, 6, '#e8f4f6', 1.2); rett(x, -4, -14, 8, 3.6, '#7b5a37', 1); pieno(x, 'rgba(255,255,255,0.75)', -3.4, -0.6, 1.6, 2.6)
}

function sagoma(sorgente, colore) {
  const c = document.createElement('canvas')
  c.width = sorgente.width
  c.height = sorgente.height
  const x = c.getContext('2d')
  x.drawImage(sorgente, 0, 0)
  x.globalCompositeOperation = 'source-in'
  x.fillStyle = colore
  x.fillRect(0, 0, c.width, c.height)
  return c
}

export function creaSprite(scala, guardiano) {
  const s = { nemici: {}, edifici: {}, case: [], ostacoli: [], ampolle: {}, proiettili: {}, scala }
  const cuoci = (larg, alt, ox, oy, fa) => {
    const [c, x] = tela(larg, alt, scala)
    x.translate(ox, oy)
    fa(x)
    return { c, larg, alt, ox, oy }
  }
  const nemico = (id, raggio) => {
    const k = raggio / 10
    const lato = 56 * k
    const d = (verso) => cuoci(lato, lato, lato / 2, lato * 0.58, (x) => { x.scale(k * verso, k); FIGURE[id](x) })
    const destra = d(1)
    const sinistra = d(-1)
    const con = (colore) => ({ d: sagoma(destra.c, colore), s: sagoma(sinistra.c, colore) })
    return { lato, dy: lato * 0.58, d: destra.c, s: sinistra.c, bianco: con('#ffffff'), gelo: con('#8fe0ff'), veleno: con('#8fd13c') }
  }
  s.nemico = (n) => {
    const chiave = n.id + (n.campione ? '+' : '')
    return s.nemici[chiave] || (s.nemici[chiave] = nemico(n.id, n.raggio))
  }
  for (const id in EDIFICI) {
    if (id === 'casa') for (let v = 0; v < 4; v++) s.case.push(cuoci(48, 56, 24, 34, (x) => EDIFICI.casa(x, v)))
    else s.edifici[id] = [1, 2, 3].map((liv) => cuoci(52, 76, 26, 54, (x) => EDIFICI[id](x, liv)))
  }
  const M = '#9d99a6'
  const M2 = '#c3c0cc'
  s.muro = [1, 2, 3].map((liv) => {
    const c = ['#9d99a6', '#8c93a8', '#7a86a8'][liv - 1]
    return {
      nodo: cuoci(34, 44, 17, 24, (x) => { rett(x, -13, -12, 26, 28, c); mattoni(x, -13, -12, 13, 16, 'rgba(40,30,60,0.32)'); merli(x, -14, -12, 28, 3, 6, M2); if (liv > 1) linea(x, [-13, 6, 13, 6], '#4c5664', 2.4); if (liv > 2) linea(x, [-13, -4, 13, -4], '#4c5664', 2.4) }),
      largo: cuoci(48, 36, 24, 18, (x) => { rett(x, -22, -8, 44, 22, c); mattoni(x, -22, -8, 22, 14, 'rgba(40,30,60,0.32)'); merli(x, -21, -8, 42, 4, 5, M2) }),
      alto: cuoci(26, 60, 13, 30, (x) => { rett(x, -9, -24, 18, 48, M2); linea(x, [-9, -24, -9, 24], K, 1.4); x.fillStyle = M; for (let y = -22; y < 22; y += 11) { x.fillRect(-8, y, 4, 6); x.fillRect(4, y, 4, 6) } })
    }
  })
  s.torre = cuoci(80, 136, 40, 104, (x) => torre(x, guardiano))
  s.ostacoli = OSTACOLI.map((f) => cuoci(48, 56, 24, 32, f))
  for (const t in AMPOLLE) s.ampolle[t] = cuoci(34, 38, 17, 20, (x) => ampolla(x, t))
  s.forziere = cuoci(36, 32, 18, 18, (x) => { rett(x, -13, -3, 26, 14, '#9a6233'); x.beginPath(); x.moveTo(-13, -3); x.quadraticCurveTo(-13, -13, 0, -13); x.quadraticCurveTo(13, -13, 13, -3); x.closePath(); forma(x, '#b8763e'); linea(x, [-13, -3, 13, -3], '#ffcf4a', 2.4); rett(x, -3, -6, 6, 8, '#ffcf4a', 1.2); linea(x, [-8, -10, -8, 11], '#ffcf4a', 1.6); linea(x, [8, -10, 8, 11], '#ffcf4a', 1.6) })

  const P = s.proiettili
  P.freccia = cuoci(24, 12, 12, 6, (x) => { linea(x, [-8, 0, 7, 0], K, 3.6); linea(x, [-8, 0, 7, 0], '#e2c79a', 1.8); poli(x, [6, -3.4, 11, 0, 6, 3.4], '#eef3f7', 1); poli(x, [-10, -3, -5, 0, -10, 3], '#e2574c', 0.8) })
  P.sasso = cuoci(12, 12, 6, 6, (x) => palla(x, 0, 0, 3.6, 3.2, '#a7a4ad', 1.2))
  P.fuoco = cuoci(30, 20, 18, 10, (x) => { x.beginPath(); x.moveTo(-16, 0); x.quadraticCurveTo(0, -9, 7, -4); x.arc(4, 0, 6, -0.9, 0.9); x.quadraticCurveTo(0, 9, -16, 0); forma(x, '#ff7b2b', 1.2); pieno(x, '#ffe07a', 3.4, 0, 4, 3.4) })
  P.ghiaccio = cuoci(32, 14, 16, 7, (x) => { poli(x, [-14, 0, 2, -4.6, 14, 0, 2, 4.6], '#a9e8ff', 1.2); poli(x, [-12, 0, 2, -3.4, 13, 0], '#effcff', 0) })
  P.corvo = cuoci(28, 22, 14, 11, (x) => { poli(x, [-10, 1, 0, -2, 7, 0, 0, 4], '#2b2436', 1); poli(x, [-2, -1, -6, -10, 4, -1], '#3d3350', 1); poli(x, [-2, 2, -6, 10, 4, 1], '#3d3350', 1); poli(x, [7, -1.6, 12, 0, 7, 1.6], '#ffcf4a', 0.8); occhio(x, 5.4, -0.6, 1, '#a4e34a') })
  P.luce = cuoci(44, 12, 22, 6, (x) => { pieno(x, 'rgba(255,217,242,0.55)', 0, 0, 20, 4.6); pieno(x, '#ffffff', 2, 0, 17, 2) })
  P.nemico = cuoci(20, 10, 10, 5, (x) => { linea(x, [-8, 0, 6, 0], K, 3); linea(x, [-8, 0, 6, 0], '#b9c4d0', 1.4) })
  s.ascia = cuoci(36, 36, 18, 18, (x) => { asta(x, -10, 10, 8, -8, '#9c7447', 2.6); x.beginPath(); x.moveTo(1, -13); x.quadraticCurveTo(14, -15, 14, -1); x.lineTo(6, -5); x.closePath(); forma(x, '#dfe6ec', 1.3); poli(x, [1, -13, 0, -5, 6, -5], '#aab4c0', 1) })
  s.globo = cuoci(40, 40, 20, 20, (x) => { pieno(x, 'rgba(255,225,77,0.25)', 0, 0, 18, 18); palla(x, 0, 0, 9, 9, '#ffe14d', 1.2); pieno(x, '#fffbe0', -2, -2, 5, 5); linea(x, [-12, 4, -6, 0, -8, -4, 0, -8], '#fff', 1.4); linea(x, [12, -5, 6, 0, 9, 4, 2, 9], '#fff', 1.4) })

  const bagliore = (rgb) => {
    const [c, x] = tela(64, 64, 1)
    const g = x.createRadialGradient(32, 32, 0, 32, 32, 32)
    g.addColorStop(0, 'rgba(' + rgb + ',0.85)'); g.addColorStop(0.4, 'rgba(' + rgb + ',0.28)'); g.addColorStop(1, 'rgba(' + rgb + ',0)')
    x.fillStyle = g
    x.fillRect(0, 0, 64, 64)
    return c
  }
  s.bagliori = { caldo: bagliore(grafica.luce_calda), fuoco: bagliore('255,110,40'), gelo: bagliore('110,210,255'), fulmine: bagliore('255,225,90'), veleno: bagliore('150,230,60'), sacro: bagliore('255,205,240'), rosso: bagliore('255,60,50') }
  return s
}

export function copia(ctx, s, x, y) {
  ctx.drawImage(s.c, x - s.ox, y - s.oy, s.larg, s.alt)
}

// Per i ritratti nei pannelli.
export function ritratto(id, lato) {
  const [c, x] = tela(lato, lato, 2)
  const k = lato / 44
  x.translate(lato / 2, lato * 0.6)
  x.scale(k, k)
  if (FIGURE[id]) FIGURE[id](x)
  return c.toDataURL()
}
