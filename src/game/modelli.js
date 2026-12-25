// I modelli grandi: ogni edificio ha la sua sagoma,
// materiali veri (assi, pietra, mattoni, tegole, vetro) e cinque tinte per
// materiale. Stessa misura di oggi: una cella 16 pixel.
import { griglia, rumore, mischia } from './pixel.js'

export const R = {
  legno: ['#4a2a22', '#6e4128', '#935c34', '#b87d48', '#dba566'], assi: ['#7a5232', '#a3713f', '#c69254', '#e0b473', '#f5d79c'],
  rosso: ['#5c1f2b', '#8c2f33', '#b8453a', '#d8684a', '#f0946a'], mattone: ['#6b3230', '#94483a', '#b96148', '#d4825f', '#ecaa84'],
  pietra: ['#4a5060', '#6b7280', '#8e96a0', '#b3b9bd', '#d8dbd6'], crema: ['#a8845c', '#d0ad7c', '#ecd2a0', '#faeac4', '#fffbe8'],
  blu: ['#26405c', '#34608a', '#4a86ad', '#6fb0c9', '#a6dbe2'], paglia: ['#8a5a24', '#b98432', '#dfae48', '#f4d06a', '#ffeea0'],
  verde: ['#1f4a3c', '#2f6e46', '#4a9450', '#78b85c', '#b0da74'], pino: ['#1c4444', '#27605a', '#3b8068', '#5da27a', '#93c890'],
  ferro: ['#39425a', '#5a6680', '#8693a8', '#b6c2cd', '#e6edef'], teal: ['#1f4d50', '#2f706c', '#46958a', '#74b9a4', '#b0dcc0'],
  terra: ['#5f3a2c', '#7f5136', '#9f6c44', '#bd8a58', '#d9ab76']
}
const NOTTE = '#2b1f45'
export const scura = (t, x, y, w, h, k = 0.3) => {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (t.c(i, j)) t.p(i, j, mischia(t.c(i, j), NOTTE, k))
  return t
}
// ---------------------------------------------------------------- materiali
export const assi = (t, x, y, w, h, r = R.legno, passo = 5) => {
  for (let i = 0; i < w; i++) {
    const n = Math.floor(i / passo)
    const b = rumore(n + x, w) > 0.5 ? 3 : 2
    for (let j = 0; j < h; j++) t.p(x + i, y + j, r[i % passo === 0 ? 1 : i % passo === 1 && b === 3 ? 4 : rumore(i * 3 + x, (j >> 2) + n * 7) > 0.82 ? b - 1 : b])
  }
  return t
}
export const doghe = (t, x, y, w, h, r = R.legno, passo = 4) => {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) t.p(x + i, y + j, r[j % passo === passo - 1 ? 1 : j % passo === 0 ? 3 : rumore((i >> 2) + x, j + y * 3) > 0.8 ? 1 : 2])
  return t
}
export const blocchi = (t, x, y, w, h, r = R.pietra, a = 4, l = 7) => {
  for (let j = 0; j < h; j++) {
    const f = Math.floor(j / a)
    for (let i = 0; i < w; i++) {
      const u = i + (f % 2) * Math.floor(l / 2)
      const m = rumore(Math.floor(u / l) + x * 3, f + y * 5)
      t.p(x + i, y + j, r[j % a === a - 1 || u % l === l - 1 ? 1 : j % a === 0 && m > 0.35 ? 4 : m > 0.72 ? 3 : m < 0.2 ? 2 : a > 3 ? 3 : 2])
    }
  }
  return t
}
export const intonaco = (t, x, y, w, h, r = R.crema) => {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) t.p(x + i, y + j, r[i > w - 5 ? 2 : rumore((x + i) >> 1, y + j) > 0.93 ? 2 : 3])
  return t
}
// Tegole a file sfalsate dentro un contorno qualsiasi.
export const tegole = (t, punti, r = R.rosso) => {
  const y0 = Math.min(...punti.map((q) => q[1]))
  const y1 = Math.max(...punti.map((q) => q[1]))
  return t.poli(punti, (x, y) => {
    const f = Math.floor((y - y0) / 4)
    const j = (y - y0) % 4
    const u = (x + (f % 2) * 3 + 60) % 6
    if (j === 3) return r[u === 0 ? 0 : 1]
    if (u === 0 && j > 0) return r[1]
    const alto = (y - y0) / (y1 - y0) < 0.3
    const m = rumore(Math.floor((x + (f % 2) * 3 + 60) / 6) * 5, f * 3 + 1)
    return r[j === 0 ? (alto ? 4 : 3) : m > 0.8 ? 3 : 2]
  })
}
const finestra = (t, x, y, w = 8, h = 8, cornice = R.legno) => t.r(x - 1, y - 1, w + 2, h + 2, cornice[1]).r(x, y, w, h, '#5c9ec4').r(x, y, w, 2, '#3f7aa3').l(x + 1, y + h - 2, x + 4, y + 2, '#c4ecf4').r(x + (w >> 1), y, 1, h, cornice[2]).r(x, y + (h >> 1), w, 1, cornice[2]).r(x - 2, y + h + 1, w + 4, 2, cornice[3])
const porta = (t, x, y, w, h, r = R.legno) => { assi(t, x, y, w, h, r, 4); return t.r(x - 1, y - 1, w + 2, 1, r[0]).r(x - 1, y, 1, h, r[0]).r(x + w, y, 1, h, r[0]).p(x + w - 2, y + (h >> 1) + 1, '#f4d06a') }
const comignolo = (t, x, y, h, r = R.pietra) => { blocchi(t, x, y, 7, h, r, 3, 4); scura(t, x + 5, y, 2, h, 0.25); return t.r(x - 1, y - 1, 9, 3, r[1]).r(x - 1, y - 1, 9, 1, r[3]) }
const botte = (t, x, y) => { t.r(x, y, 8, 10, R.legno[2]).r(x + 1, y, 2, 10, R.legno[3]).r(x + 6, y, 2, 10, R.legno[1]).r(x, y + 2, 8, 1, R.ferro[1]).r(x, y + 7, 8, 1, R.ferro[1]).r(x, y, 8, 1, R.legno[4]); return t }
export const cassa = (t, x, y, w = 9, h = 8) => { doghe(t, x, y, w, h, R.assi, 4); return t.r(x, y, 1, h, R.assi[1]).r(x + w - 1, y, 1, h, R.assi[0]).r(x, y, w, 1, R.assi[4]) }
const balla = (t, x, y) => { t.r(x, y, 12, 8, R.paglia[2]).r(x, y, 12, 2, R.paglia[4]).r(x, y + 7, 12, 1, R.paglia[0]).r(x + 3, y, 1, 8, R.rosso[2]).r(x + 8, y, 1, 8, R.rosso[2]); for (let k = 0; k < 9; k++) t.p(x + rumore(k, 3) * 11, y + 2 + rumore(k, 9) * 5, R.paglia[k % 2 ? 1 : 3]); return t }
const chiudi = (t, rx, cx, cy) => t.contorno().ombra(rx, 3.4, cx, cy)

// ---------------------------------------------------------------- edifici
export const casa = (tetto = R.rosso) => {
  const t = griglia(56, 66, 28, 62)
  comignolo(t, 40, 8, 22)
  intonaco(t, 7, 34, 42, 24)
  blocchi(t, 7, 54, 42, 7, R.pietra, 4, 7)
  for (const x of [7, 26, 47]) t.r(x, 34, 2, 20, R.legno[1])
  t.r(7, 44, 20, 2, R.legno[2])
  scura(t, 7, 34, 42, 4, 0.3)
  tegole(t, [[12, 13], [44, 13], [53, 36], [3, 36]], tetto)
  t.r(11, 12, 34, 2, tetto[4]).r(3, 35, 50, 2, tetto[0])
  finestra(t, 13, 38, 9, 8)
  t.r(11, 48, 13, 3, R.legno[2]).r(12, 46, 2, 2, '#e86a6a').r(16, 46, 2, 2, '#f4d06a').r(20, 46, 2, 2, '#e86a6a').r(11, 47, 12, 1, R.verde[2])
  porta(t, 31, 42, 10, 19)
  t.r(28, 39, 16, 3, R.legno[3]).r(28, 41, 16, 1, R.legno[1]).r(29, 61, 14, 2, R.pietra[3])
  return chiudi(t, 26, 29, 61)
}
export const pollaio = () => {
  const t = griglia(56, 58, 26, 54)
  for (const x of [8, 40]) t.r(x, 42, 3, 12, R.legno[1]).r(x, 42, 1, 12, R.legno[3])
  t.r(9, 43, 33, 5, '#3b2a33')
  doghe(t, 7, 24, 38, 20, R.assi, 5)
  scura(t, 40, 24, 5, 20, 0.18)
  scura(t, 7, 24, 38, 3, 0.35)
  tegole(t, [[12, 7], [40, 7], [49, 26], [3, 26]], R.teal)
  t.r(11, 6, 30, 2, R.teal[4]).r(3, 25, 46, 2, R.teal[0])
  t.palla(16, 36, 5, 6, ['#2c1f2b']).r(11, 36, 10, 8, '#2c1f2b').r(10, 43, 12, 1, R.assi[4])
  finestra(t, 30, 31, 9, 6)
  // la rampa coi pioli
  t.poli([[11, 44], [19, 44], [12, 55], [2, 55]], R.legno[3])
  for (let k = 0; k < 4; k++) t.l(9 - k * 2, 46 + k * 2.6, 18 - k * 2, 46 + k * 2.6, R.legno[1])
  // il nido coperto di lato
  doghe(t, 45, 34, 8, 10, R.assi, 4)
  t.poli([[44, 29], [50, 31], [55, 35], [44, 35]], R.teal[2]).l(44, 29, 54, 34, R.teal[4])
  return chiudi(t, 24, 28, 53)
}
export const fienile = () => {
  const t = griglia(80, 84, 38, 80)
  // facciata col tetto spezzato
  const sagoma = [[36, 8], [54, 18], [63, 36], [63, 80], [9, 80], [9, 36], [18, 18]]
  t.poli(sagoma, (x) => R.rosso[x % 6 === 0 ? 1 : x % 6 === 1 ? 3 : 2])
  scura(t, 55, 20, 8, 60, 0.15)
  blocchi(t, 9, 75, 54, 5)
  const falda = (a, b, c, d) => { t.l(a, b, c, d, R.pietra[1], 5).l(a, b, c, d, R.pietra[3], 2) }
  falda(33, 3, 14, 15); falda(14, 15, 4, 36); falda(35, 3, 54, 15); falda(54, 15, 64, 36)
  t.r(31, 2, 10, 3, R.pietra[4])
  // soffitta col fieno
  t.r(28, 23, 16, 14, R.crema[4]).r(30, 25, 12, 12, '#3a2430').palla(36, 35, 6, 5, R.paglia).r(30, 37, 12, 2, R.crema[3]).l(36, 14, 36, 22, R.legno[0], 2)
  // porte con la croce bianca
  for (const x of [20, 37]) { t.r(x, 47, 15, 29, R.crema[4]).r(x + 2, 49, 11, 25, R.rosso[1]); for (let i = x + 2; i < x + 13; i += 4) t.r(i, 49, 1, 25, R.rosso[0]); t.l(x + 2, 49, x + 12, 73, R.crema[4], 2).l(x + 12, 49, x + 2, 73, R.crema[3], 2) }
  t.r(18, 45, 36, 2, R.crema[4]).r(18, 47, 36, 1, R.rosso[0])
  balla(t, 63, 71); balla(t, 66, 63)
  return chiudi(t, 37, 40, 79)
}
const vele = (t, cx, cy, l, giro = 0.35) => {
  for (let q = 0; q < 4; q++) {
    const a = giro + (q * Math.PI) / 2
    const u = (d, s) => [cx + Math.cos(a) * d - Math.sin(a) * s, cy + Math.sin(a) * d + Math.cos(a) * s]
    t.poli([u(6, 0), u(l, 0), u(l, 7), u(6, 6)], R.crema[4])
    for (let d = 8; d < l; d += 4) t.l(...u(d, 1), ...u(d, 6), R.crema[1])
    t.l(...u(0, 0), ...u(l, 0), R.legno[1], 2).l(...u(6, 6), ...u(l, 7), R.legno[2])
  }
  return t.palla(cx, cy, 3.4, 3.4, [R.legno[0], R.legno[2], R.legno[4]])
}
export const mulino = () => {
  const t = griglia(74, 92, 37, 88)
  t.poli([[27, 34], [47, 34], [55, 88], [19, 88]], (x, y) => R.crema[x > 47 ? 1 : x > 41 ? 2 : x < 27 ? 4 : 3])
  for (let k = 0; k < 16; k++) t.r(23 + rumore(k, 4) * 25, 48 + rumore(k, 6) * 30, 4, 2, k % 2 ? R.crema[2] : R.crema[1])
  blocchi(t, 19, 80, 36, 8, R.pietra, 4, 7)
  t.r(24, 57, 26, 2, R.legno[1])
  t.poli([[37, 12], [44, 19], [51, 35], [23, 35], [30, 19]], (x, y) => R.rosso[(y - 12) % 4 === 3 ? 1 : x > 43 ? 1 : x < 33 ? 3 : 2])
  t.r(23, 34, 28, 2, R.rosso[0])
  finestra(t, 33, 62, 8, 6)
  porta(t, 32, 74, 10, 14)
  t.contorno()
  t.palla(16, 83, 5, 5, R.crema).r(13, 78, 6, 2, R.legno[2])
  return t.ombra(24, 3.4, 37, 87)
}
export const veleMulino = (k) => vele(griglia(74, 74, 37, 37), 37, 37, 32, 0.35 + (k / 6) * (Math.PI / 2)).contorno()
export const forno = () => {
  const t = griglia(60, 66, 28, 62)
  comignolo(t, 34, 4, 26, R.mattone)
  // cupola di mattoni
  for (let y = 18; y < 58; y++) for (let x = 7; x < 49; x++) {
    const u = (x - 28) / 21
    const v = y < 38 ? (y - 38) / 20 : 0
    if (u * u + v * v > 1) continue
    const f = Math.floor(y / 4)
    const m = (x + (f % 2) * 4) % 8
    const luce = -u * 0.6 - v * 0.5
    let n = luce > 0.45 ? 4 : luce > 0 ? 3 : luce > -0.4 ? 2 : 1
    if (y % 4 === 3 || m === 7) n = Math.max(0, n - 1)
    t.p(x, y, R.mattone[n])
  }
  blocchi(t, 4, 50, 48, 11, R.pietra, 5, 8)
  t.r(4, 49, 48, 2, R.pietra[4])
  // la bocca accesa
  t.palla(28, 42, 10, 10, [R.pietra[1], R.pietra[2], R.pietra[3], R.pietra[4]]).r(18, 42, 20, 8, R.pietra[2])
  t.palla(28, 43, 7.5, 8, ['#3a1c24']).r(21, 43, 15, 7, '#3a1c24').palla(28, 49, 6.5, 5, ['#d8502a', '#f28a30', '#ffc84a', '#fff0a0']).r(20, 50, 17, 2, R.pietra[4])
  for (const [x, y] of [[50, 56], [54, 56], [52, 52]]) t.palla(x + 1, y + 1, 2.6, 2.6, [R.legno[1]]).palla(x + 1, y + 1, 1.5, 1.5, [R.assi[4]])
  return chiudi(t, 26, 30, 61)
}
export const serra = () => {
  const t = griglia(56, 58, 28, 54)
  t.poli([[14, 8], [42, 8], [51, 24], [51, 48], [5, 48], [5, 24]], '#a9dce0')
  // piante su tre piani, dietro al vetro
  for (const y of [20, 32, 44]) {
    t.r(7, y + 2, 42, 2, R.legno[2])
    for (let x = 9; x < 48; x += 6) t.palla(x + 2, y, 2.8, 3, R.verde).r(x + 1, y - 1, 2, 2, y === 32 ? '#e8583e' : y === 20 ? '#f4d06a' : '#ef8dbb')
  }
  for (let y = 8; y < 48; y++) for (let x = 5; x < 51; x++) if (t.c(x, y) && (x + y) % 23 < 4) t.p(x, y, mischia(t.c(x, y), '#ffffff', 0.55))
  const f = R.ferro
  for (const x of [5, 19, 35, 50]) t.r(x, 24, 1, 24, f[4])
  t.l(14, 8, 5, 24, f[4]).l(23, 8, 19, 24, f[4]).l(33, 8, 35, 24, f[4]).l(42, 8, 50, 24, f[4]).r(14, 7, 29, 2, f[4]).r(4, 24, 48, 2, f[3]).r(5, 36, 46, 1, f[4])
  blocchi(t, 4, 48, 48, 6, R.mattone, 3, 6)
  return chiudi(t, 25, 28, 53)
}
export const stallaNuova = () => {
  const t = griglia(66, 68, 30, 64)
  // silo d'acciaio
  t.r(48, 14, 14, 46, R.ferro[2]).r(49, 14, 3, 46, R.ferro[4]).r(58, 14, 4, 46, R.ferro[1])
  for (let y = 19; y < 60; y += 6) t.r(48, y, 14, 1, R.ferro[1])
  t.poli([[55, 6], [57, 6], [63, 15], [47, 15]], R.ferro[3]).l(56, 6, 62, 14, R.ferro[1], 2)
  doghe(t, 5, 32, 42, 28, R.crema, 6)
  scura(t, 42, 32, 5, 28, 0.15)
  t.r(5, 57, 42, 4, R.pietra[2]).r(5, 57, 42, 1, R.pietra[4])
  scura(t, 5, 32, 42, 4, 0.35)
  t.poli([[10, 14], [42, 14], [50, 34], [2, 34]], (x, y) => R.blu[(x + 60 + Math.floor((26 - x) * (y - 14) * 0.012)) % 5 === 0 ? 1 : y < 19 ? 4 : y < 26 ? 3 : 2])
  t.r(9, 13, 34, 2, R.blu[4]).r(2, 33, 48, 2, R.blu[0]).r(21, 9, 10, 5, R.ferro[2]).r(21, 9, 10, 1, R.ferro[4])
  // le mucche affacciate alla mangiatoia
  t.r(9, 41, 34, 11, '#33283a')
  for (const x of [11, 22, 33]) t.r(x, 44, 7, 7, '#fff6ea').r(x, 44, 3, 3, '#4b3a40').r(x + 1, 48, 5, 3, '#eba79c').p(x + 1, 46, '#222222').p(x + 5, 46, '#222222').r(x - 1, 43, 2, 1, '#4b3a40').r(x + 6, 43, 2, 1, '#e8d8c8')
  t.r(8, 51, 36, 3, R.ferro[3]).r(9, 50, 34, 1, R.paglia[3])
  for (const x of [8, 19, 30, 42]) t.r(x, 40, 1, 12, R.ferro[4])
  return chiudi(t, 30, 33, 63)
}
export const fabbrica = () => {
  const t = griglia(84, 86, 40, 82)
  for (const [x, y] of [[62, 4], [72, 12]]) { blocchi(t, x, y, 7, 50, R.mattone, 3, 4); scura(t, x + 5, y, 2, 50, 0.3); t.r(x, y + 4, 7, 3, R.crema[4]).r(x - 1, y - 1, 9, 2, R.mattone[0]) }
  blocchi(t, 5, 40, 74, 42, R.mattone, 3, 6)
  // tetto a denti di sega coi vetri
  for (let k = 0; k < 3; k++) {
    const x = 5 + k * 25
    t.poli([[x, 24], [x + 25, 40], [x, 40]], R.ferro[2]).r(x, 24, 3, 16, '#bfe8ee').r(x, 24, 1, 16, '#ffffff').l(x + 2, 24, x + 25, 39, R.ferro[4], 2)
  }
  t.r(4, 40, 76, 3, R.ferro[1]).r(4, 40, 76, 1, R.ferro[4])
  scura(t, 5, 43, 74, 3, 0.35)
  scura(t, 72, 43, 7, 39, 0.18)
  for (const x of [10, 24]) { t.r(x - 1, 49, 11, 13, R.pietra[4]); finestra(t, x, 50, 9, 10, R.ferro) }
  // saracinesca aperta, con la macchina dentro
  t.r(41, 48, 30, 34, R.ferro[1]).r(43, 50, 26, 32, '#2c2838')
  for (let y = 50; y < 58; y += 2) t.r(43, y, 26, 1, R.ferro[3])
  t.palla(51, 68, 6, 6, R.ferro).palla(51, 68, 2, 2, ['#2c2838']).palla(62, 73, 5, 5, R.paglia).palla(62, 73, 1.6, 1.6, ['#2c2838']).r(43, 80, 26, 2, '#f4d06a')
  for (let x = 43; x < 69; x += 6) t.r(x, 80, 3, 2, '#33283a')
  t.l(8, 70, 34, 70, R.rosso[3], 3).l(8, 72, 34, 72, R.rosso[1]).l(34, 58, 34, 72, R.rosso[2], 3).palla(20, 70, 3, 3, R.ferro)
  return chiudi(t, 38, 42, 81)
}
export const miniera = () => {
  const t = griglia(80, 72, 40, 68)
  const P = ['#4d4658', '#6a6170', '#8a8088', '#aca39f', '#cfc7b8']
  // roccia a facce
  t.poli([[4, 68], [2, 44], [10, 28], [20, 22], [27, 9], [42, 4], [54, 11], [62, 23], [73, 32], [78, 50], [76, 68]], (x, y) => {
    const f = Math.sin(x * 0.21 + y * 0.09) + Math.sin(x * 0.07 - y * 0.23)
    const l = (40 - x) / 60 + (36 - y) / 50 + f * 0.22
    return P[Math.max(0, Math.min(4, Math.floor(l * 2.2 + 2.2)))]
  })
  for (const [x, y] of [[16, 40], [62, 38], [66, 54], [30, 18]]) t.r(x, y, 3, 3, R.mattone[3]).p(x, y, R.mattone[4]).r(x + 3, y + 2, 2, 2, R.mattone[2])
  for (const [x, y, l] of [[22, 22, 9], [44, 7, 8], [10, 31, 6], [62, 26, 8]]) t.r(x, y, l, 3, R.verde[3]).r(x, y, l, 1, R.verde[4])
  t.r(26, 34, 28, 34, '#241c2c').palla(40, 36, 13, 8, ['#241c2c'])
  t.r(22, 30, 5, 38, R.legno[2]).r(22, 30, 2, 38, R.legno[4]).r(53, 30, 5, 38, R.legno[1]).r(53, 30, 2, 38, R.legno[3])
  t.r(19, 26, 42, 6, R.legno[2]).r(19, 26, 42, 2, R.legno[4]).r(19, 31, 42, 1, R.legno[0])
  t.r(30, 35, 4, 6, '#f4d06a').r(31, 36, 2, 4, '#fff6c0').r(29, 34, 6, 1, R.ferro[1])
  for (let y = 56; y < 68; y += 4) t.r(31, y, 18, 2, R.legno[1])
  t.r(33, 50, 2, 18, R.ferro[3]).r(45, 50, 2, 18, R.ferro[3])
  return t.contorno().ombra(38, 3, 40, 67)
}
export const carrello = () => {
  const t = griglia(24, 22, 12, 20)
  t.poli([[2, 7], [22, 7], [19, 16], [5, 16]], R.ferro[2]).r(2, 7, 20, 2, R.ferro[4])
  for (const [x, y] of [[7, 6], [13, 5], [17, 6], [10, 4]]) t.palla(x, y, 3.4, 3, ['#5f4a4a', '#c06a36', '#e0935a', '#fccb96'])
  t.palla(8, 17, 2.4, 2.4, R.ferro).palla(16, 17, 2.4, 2.4, R.ferro)
  return t.contorno().ombra(9, 1.6, 12, 19)
}
// ------------------------------------------------------------- vivi
export const gallina = (tinte = {}, specchio) => {
  const c = { w: '#c9783c', s: '#9c4f2c', b: '#4a3448', l: '#e8a35c', r: '#d8403a', k: '#241c2c', o: '#f0b030', ...tinte }
  const m = ['..........rr..', '.........rrr..', 'bb.......wlw..', 'bbb......wkloo', '.bbb....wwllr.', '.bbwwwwwwwll..', '..wwwwwwwwll..', '..wwsswwwwll..', '..wssssswwl...', '...wssswww....', '....wwwww.....', '.....o..o.....', '....oo.oo.....']
  return griglia(18, 17, 8, 15).testo(2, 1, m.map((r) => (specchio ? [...r].reverse().join('') : r)), c).contorno().ombra(5.5, 1.6, 8, 14)
}
export const nido = (n) => {
  const t = griglia(24, 17, 12, 15)
  t.palla(12, 9, 9, 5, [R.paglia[0], R.paglia[1], R.paglia[2], R.paglia[2]]).palla(12, 8, 6, 3, ['#4a3228'])
  for (let k = 0; k < 16; k++) { const a = k * 0.39; const [x, y] = [12 + Math.cos(a) * 8, 9 + Math.sin(a) * 4.4]; t.l(x, y, x + Math.cos(a + 1.1) * 4, y + Math.sin(a + 1.1) * 2, R.paglia[k % 3 ? 3 : 1]) }
  for (let k = 0; k < n; k++) t.palla(12 + (k - (n - 1) / 2) * 4.4, 7 + (k % 2), 2.4, 3.1, ['#d8c4a8', '#fff6e6', '#ffffff'])
  return t.contorno().ombra(9, 1.6, 12, 14)
}
export const pecora = (tosata) => {
  const t = griglia(26, 21, 13, 19)
  for (const x of [7, 10, 15, 18]) t.r(x, 14, 2, 5, '#4a3c44')
  const L = ['#b5a898', '#d9cfbf', '#f1eadb', '#fffcf2']
  if (tosata) t.palla(12, 11, 8.5, 4.4, ['#c4ab98', '#e2ccba', '#f2e2d2', '#fbf0e4'])
  else for (const [x, y, r] of [[8, 10, 5], [13, 8, 5.6], [17, 10, 4.8], [12, 12, 5], [9, 7, 4]]) t.palla(x, y, r, r, L)
  t.r(20, 6, 5, 7, '#4a3c44').r(20, 6, 2, 7, '#64525a').r(18, 7, 3, 2, '#4a3c44').p(23, 8, '#ffffff').palla(20.5, 5.5, 2.6, 2, L)
  return t.contorno().ombra(10, 1.8, 13, 18)
}
export const mucca = () => {
  const t = griglia(34, 26, 17, 24)
  const [b, o, m] = ['#fff6ea', '#dccbbd', '#5a4148']
  for (const x of [6, 10, 20, 23]) t.r(x, 16, 3, 8, x % 2 ? o : b).r(x, 22, 3, 2, m)
  t.r(4, 7, 22, 11, b).r(5, 6, 20, 1, b).r(4, 16, 22, 2, o).r(6, 6, 7, 6, m).r(8, 12, 3, 2, m).r(17, 9, 6, 6, m).r(18, 8, 3, 1, m).r(13, 18, 5, 2, '#eba79c')
  t.l(3, 7, 2, 16, o).r(1, 16, 2, 3, m)
  t.r(25, 4, 7, 9, b).r(28, 4, 4, 4, m).r(26, 10, 7, 4, '#eba79c').p(27, 12, m).p(31, 12, m).p(27, 7, '#241c2c').p(31, 7, '#ffffff').r(24, 2, 2, 2, '#e8d8a8').r(31, 2, 2, 2, '#e8d8a8').r(23, 5, 2, 2, m)
  return t.contorno().ombra(13, 2, 16, 23)
}
export const asino = (carico = 1) => {
  const t = griglia(34, 30, 17, 28)
  const [a, b, c] = ['#5d5468', '#7f7686', '#a59ca6']
  for (const x of [7, 10, 20, 23]) t.r(x, 18, 3, 10, x % 2 ? a : b).r(x, 26, 3, 2, '#33283a')
  t.palla(15, 15, 11, 6, [a, b, b, c]).poli([[21, 11], [26, 5], [31, 8], [25, 17]], b).r(25, 4, 7, 6, b).r(29, 6, 5, 5, '#d8cfcb').p(28, 6, '#241c2c').l(26, 4, 25, 0, a, 2).l(29, 4, 30, 0, a, 2).l(4, 12, 3, 19, a, 2)
  if (carico) {
    const l = carico > 1 ? 14 : 11
    cassa(t, 8, 11, l, 9)
    t.r(7, 9, l + 2, 2, R.rosso[2])
    if (carico > 1) for (const x of [10, 14, 18]) t.palla(x, 7, 2.6, 2.6, R.assi)
  }
  return t.contorno().ombra(12, 2, 16, 27)
}
// Persone: cappello, busto, gambe. Ognuno ha un mestiere che si vede.
export const persona = (che) => {
  const c = { pastore: ['#7d5a34', '#a87c48', '#4a7a5c', '#2f5a48', '#e8dcc4'], contadina: ['#c89838', '#f0cc68', '#c0504a', '#8c2f33', '#fff6ea'], minatore: ['#c08a20', '#f4d06a', '#4a6a94', '#34486c', '#8a6a4a'], operaio: ['#34608a', '#5c9ec4', '#dc8a3a', '#a85c28', '#4a4a5c'], allevatrice: ['#3f7a74', '#74b9a4', '#5a86b4', '#34608a', '#fff6ea'], garzone: ['#6e4128', '#a3713f', '#8a9a4a', '#66743a', '#dba566'] }[che]
  const t = griglia(24, 30, 11, 28)
  const f = '#f0bf94'
  t.r(7, 21, 3, 6, '#4a4258').r(12, 21, 3, 6, '#3a3448').r(6, 26, 4, 2, '#3a2a28').r(12, 26, 4, 2, '#3a2a28')
  t.r(6, 13, 10, 9, c[2]).r(6, 13, 2, 9, mischia(c[2], '#ffffff', 0.25)).r(14, 13, 2, 9, c[3]).r(6, 20, 10, 1, c[3])
  t.r(4, 13, 2, 6, c[2]).r(16, 13, 2, 6, c[3]).r(4, 19, 2, 2, f).r(16, 19, 2, 2, '#d49a72')
  t.r(7, 6, 8, 7, f).r(13, 7, 2, 6, '#d49a72').p(9, 9, '#33283a').p(12, 9, '#33283a')
  if (che === 'pastore') t.r(7, 10, 8, 4, c[4]).r(8, 14, 6, 2, c[4]).r(9, 10, 4, 1, '#c08a70').l(19, 5, 19, 27, R.legno[3], 1).l(20, 5, 20, 27, R.legno[1], 1).l(19, 4, 21, 2, R.legno[3]).l(22, 3, 22, 6, R.legno[3])
  if (che === 'garzone') t.r(8, 14, 6, 8, c[4]).r(8, 14, 6, 1, '#f5d79c')
  if (che === 'contadina' || che === 'allevatrice') t.r(6, 7, 1, 7, che === 'contadina' ? '#8a4a2c' : '#d8a040').r(15, 7, 1, 7, che === 'contadina' ? '#8a4a2c' : '#d8a040').r(8, 14, 6, 8, c[4]).r(8, 14, 6, 1, '#d8cbb8')
  if (che === 'minatore') t.r(7, 11, 8, 2, c[4]).l(18, 11, 18, 22, R.legno[3], 1).l(14, 11, 22, 11, R.ferro[3]).l(13, 12, 14, 11, R.ferro[2]).l(22, 11, 23, 13, R.ferro[2])
  if (che === 'operaio') t.r(8, 13, 2, 8, '#f4e08a').r(12, 13, 2, 8, '#f4e08a')
  if (che === 'minatore' || che === 'operaio') t.r(6, 3, 10, 4, c[1]).r(7, 2, 8, 1, c[1]).r(5, 6, 12, 1, c[0]).r(13, 3, 3, 3, c[0])
  else t.r(7, 2, 8, 4, c[1]).r(13, 2, 2, 4, c[0]).r(3, 5, 16, 2, c[1]).r(3, 6, 16, 1, c[0]).r(7, 4, 8, 1, c[che === 'pastore' ? 0 : 2])
  if (che === 'minatore') t.r(9, 3, 3, 2, '#fff6c0')
  return t.contorno().ombra(6.5, 1.8, 11, 27)
}
// ------------------------------------------------------------- natura e cose
export const albero = (n = 0) => {
  const t = griglia(34, 42, 17, 39)
  t.r(14, 26, 6, 13, R.legno[2]).r(14, 26, 2, 13, R.legno[3]).r(18, 26, 2, 13, R.legno[1]).r(12, 37, 3, 2, R.legno[2]).r(20, 37, 2, 2, R.legno[1])
  if (n === 1) {
    for (const [y, w] of [[26, 13], [19, 11], [12, 8.5], [6, 5.5]]) t.poli([[17, y - 9], [17 + w, y + 5], [17, y + 7], [17 - w, y + 5]], (x, j) => R.pino[x < 17 - w * 0.35 && j < y + 3 ? 4 : x < 17 + w * 0.05 ? 3 : x < 17 + w * 0.5 ? 2 : 1])
    return t.contorno().ombra(11, 2.6, 17, 38)
  }
  for (const [x, y, r] of [[23, 20, 8], [10, 20, 8], [17, 22, 8], [22, 11, 8], [11, 12, 8], [16, 8, 7]]) t.palla(x, y, r, r * 0.95, R.verde, 0.16, x)
  if (n === 2) for (const [x, y] of [[9, 17], [18, 12], [24, 19], [14, 24], [21, 6]]) t.r(x, y, 3, 3, '#d8403a').p(x, y, '#ff9a80')
  return t.contorno().ombra(12, 2.8, 17, 38)
}
export const rovo = (pieno) => {
  const t = griglia(24, 22, 12, 19)
  for (const [x, y, r] of [[16, 12, 6], [7, 12, 6], [12, 9, 6.6]]) t.palla(x, y, r, r * 0.9, R.verde, 0.2, x)
  if (pieno) for (const [x, y] of [[6, 10], [11, 6], [16, 9], [9, 14], [15, 14], [19, 13]]) t.r(x, y, 2, 2, '#5a3a8c').p(x, y, '#a07ad0')
  return t.contorno().ombra(10, 2, 12, 18)
}
export const alberello = (n, grande) => {
  const t = griglia(18, 22, 9, 20)
  t.r(8, 13, 2, 6, R.legno[2])
  const c = n === 1 ? R.pino : R.verde
  if (n === 1) for (const [y, w] of grande ? [[13, 6], [8, 4.5]] : [[14, 4]]) t.poli([[9, y - 7], [9 + w, y + 3], [9 - w, y + 3]], (x) => c[x < 9 ? 3 : 2])
  else t.palla(9, grande ? 9 : 12, grande ? 6 : 3.4, grande ? 5.6 : 3.2, c)
  return t.contorno().ombra(5, 1.4, 9, 19)
}
export const steccato = () => {
  const t = griglia(18, 16, 1, 14)
  t.r(0, 5, 18, 2, R.assi[3]).r(0, 6, 18, 1, R.assi[1]).r(0, 10, 18, 2, R.assi[3]).r(0, 11, 18, 1, R.assi[1]).r(1, 2, 3, 12, R.assi[3]).r(1, 2, 1, 12, R.assi[4]).r(3, 2, 1, 12, R.assi[1])
  return t.contorno(R.legno[0])
}
export const palo = () => griglia(6, 20, 3, 18).r(2, 2, 3, 16, R.assi[3]).r(2, 2, 1, 16, R.assi[4]).r(4, 2, 1, 16, R.assi[1]).contorno(R.legno[0])
// La cassetta sulla strada, in due pezzi: la roba si vede in mezzo.
export const cassettaDietro = () => {
  const t = griglia(34, 32, 17, 29)
  t.r(15, 3, 3, 14, R.legno[2]).r(15, 3, 1, 14, R.legno[4]).r(6, 2, 22, 8, R.crema[3]).r(6, 2, 22, 1, R.crema[4]).r(6, 9, 22, 1, R.crema[1]).r(9, 5, 13, 1, R.legno[2]).r(9, 7, 8, 1, R.legno[2])
  return t.r(3, 15, 28, 5, '#4a3228').contorno()
}
export const cassettaDavanti = () => {
  const t = griglia(34, 32, 17, 29)
  cassa(t, 3, 18, 28, 10)
  return t.contorno().ombra(15, 2.2, 17, 28)
}
export const pozzo = () => {
  const t = griglia(26, 32, 13, 29)
  t.r(4, 9, 2, 14, R.legno[2]).r(20, 9, 2, 14, R.legno[1])
  tegole(t, [[8, 2], [18, 2], [24, 11], [2, 11]], R.blu)
  t.r(8, 1, 10, 1, R.blu[4]).r(6, 14, 14, 2, R.legno[3]).r(12, 15, 1, 5, R.assi[3]).r(11, 19, 4, 3, R.ferro[2])
  t.palla(13, 22, 9, 3.4, [R.pietra[4]]).palla(13, 22, 6.6, 2, ['#2d6796', '#4a9fd8'])
  blocchi(t, 4, 23, 18, 6, R.pietra, 3, 5)
  return chiudi(t, 11, 13, 28)
}
export const tramoggia = () => {
  const t = griglia(40, 46, 19, 42)
  for (const x of [6, 29]) t.r(x, 20, 3, 21, R.legno[1]).r(x, 20, 1, 21, R.legno[3])
  // l'imbuto di assi
  t.poli([[4, 6], [34, 6], [24, 25], [14, 25]], (x) => R.assi[x % 5 === 0 ? 1 : x > 25 ? 2 : 3]).r(3, 4, 32, 3, R.assi[4]).r(3, 7, 32, 1, R.assi[0])
  t.palla(19, 5, 13, 3, R.paglia, 0.4)
  t.r(15, 25, 8, 4, R.ferro[2]).r(15, 25, 8, 1, R.ferro[4])
  t.palla(30, 27, 5, 5, R.ferro).palla(30, 27, 1.6, 1.6, [R.ferro[0]]).l(30, 27, 35, 31, R.legno[3], 2)
  // il sacco sotto, pieno
  t.palla(19, 37, 8, 6, R.crema).r(13, 31, 12, 3, R.paglia[2]).r(13, 31, 12, 1, R.paglia[4]).r(16, 36, 6, 3, R.crema[1])
  return chiudi(t, 17, 20, 41)
}
export const setaccio = () => {
  const t = griglia(40, 42, 20, 38)
  for (const x of [5, 32]) t.r(x, 8, 3, 29, R.legno[2]).r(x, 8, 1, 29, R.legno[4])
  t.r(3, 6, 34, 3, R.legno[3]).r(3, 6, 34, 1, R.legno[4])
  for (const x of [11, 28]) t.l(x, 9, x - 1, 17, R.assi[4])
  // il vaglio appeso
  t.poli([[6, 17], [34, 17], [32, 23], [8, 23]], R.legno[2]).r(6, 16, 28, 2, R.assi[4]).palla(20, 16, 11, 3, R.paglia, 0.5)
  for (let x = 12; x < 30; x += 4) t.p(x, 25 + (x % 3), R.paglia[4]).p(x + 1, 28 + (x % 2), R.paglia[3])
  // tre sacchetti di semi, ognuno del suo colore
  for (const [x, c] of [[7, R.verde], [17, R.rosso], [27, R.blu]]) t.palla(x + 3, 33, 4.4, 4.4, R.crema).r(x, 32, 7, 3, c[3]).r(x + 1, 28, 5, 1, c[1])
  return chiudi(t, 17, 20, 37)
}
export const carretto = () => {
  const t = griglia(40, 30, 20, 27)
  doghe(t, 4, 9, 28, 10, R.assi, 4)
  t.r(4, 8, 28, 1, R.assi[4]).r(4, 18, 28, 2, R.legno[1]).l(31, 15, 39, 13, R.legno[2], 2)
  for (const x of [8, 15, 22, 28]) t.palla(x, 7, 3.6, 3.4, x % 2 ? R.crema : R.assi)
  t.palla(17, 20, 6.5, 6.5, [R.legno[1], R.legno[2], R.legno[3]]).palla(17, 20, 4.4, 4.4, ['#5a3a2c']).l(12, 20, 22, 20, R.legno[3]).l(17, 15, 17, 25, R.legno[3]).palla(17, 20, 1.6, 1.6, [R.assi[4]])
  return t.contorno().ombra(16, 2, 19, 26)
}
export const bue = () => {
  const t = griglia(34, 26, 17, 24)
  const [b, o, m] = ['#b8784c', '#8f5638', '#5e3828']
  for (const x of [6, 10, 20, 23]) t.r(x, 16, 3, 8, x % 2 ? o : b).r(x, 22, 3, 2, m)
  t.r(4, 6, 22, 12, b).r(5, 5, 20, 1, '#d69a68').r(4, 15, 22, 3, o).r(19, 4, 5, 13, R.legno[1]).r(19, 4, 2, 13, R.legno[3])
  t.r(25, 5, 8, 9, b).r(26, 10, 7, 4, '#e8c8a8').p(27, 12, m).p(31, 12, m).p(27, 8, '#241c2c').p(31, 8, '#241c2c').l(24, 5, 22, 1, '#f0e4c8', 2).l(32, 5, 33, 1, '#f0e4c8', 2)
  return t.contorno().ombra(13, 2, 16, 23)
}
export const carro = () => {
  const t = griglia(56, 38, 28, 35)
  doghe(t, 3, 12, 46, 14, R.teal, 5)
  t.r(3, 11, 46, 2, R.teal[4]).r(3, 25, 46, 2, R.legno[0]).l(48, 22, 55, 20, R.legno[2], 2)
  for (const [x, y, c] of [[9, 9, R.paglia], [19, 8, R.crema], [29, 9, R.assi], [39, 8, R.paglia], [14, 4, R.crema], [25, 3, R.assi], [35, 4, R.crema]]) t.palla(x, y, 5.6, 4.6, c)
  for (const x of [13, 39]) t.palla(x, 27, 7, 7, [R.legno[1], R.legno[2], R.legno[3]]).palla(x, 27, 4.8, 4.8, ['#5a3a2c']).l(x - 5, 27, x + 5, 27, R.legno[3]).l(x, 22, x, 32, R.legno[3]).palla(x, 27, 1.8, 1.8, [R.assi[4]])
  return t.contorno().ombra(24, 2.4, 27, 34)
}
// --------------------------------------------------------------- il paese
export const mercato = () => {
  const t = griglia(56, 48, 28, 44)
  t.r(6, 16, 3, 28, R.legno[2]).r(46, 16, 3, 28, R.legno[1])
  cassa(t, 5, 31, 46, 12)
  for (const [x, c] of [[12, ['#9a3574', '#cf5a98', '#ef8dbb']], [18, ['#cf5a98', '#ef8dbb', '#ffc4dc']], [27, R.paglia], [33, R.paglia], [42, ['#e8cbaa', '#fff7e8']], [47, ['#e8cbaa', '#fff7e8']]]) t.palla(x, 29, 3.4, 3.4, c)
  for (let k = 0; k < 8; k++) t.r(2 + k * 6.5, 5, 7, 12, k % 2 ? R.crema[4] : R.rosso[2]).r(3 + k * 6.5, 17, 5, 2, k % 2 ? R.crema[2] : R.rosso[1])
  t.r(2, 4, 52, 2, R.rosso[4])
  return chiudi(t, 25, 28, 43)
}
export const fontana = () => {
  const t = griglia(38, 34, 19, 31)
  t.palla(19, 23, 17, 7, R.pietra).palla(19, 21, 14, 5, ['#2d6796', '#4a9fd8', '#7cc4e8'])
  t.r(17, 9, 4, 13, R.pietra[3]).r(17, 9, 1, 13, R.pietra[4]).palla(19, 9, 7, 2.6, R.pietra).palla(19, 5, 2.4, 2.6, R.pietra)
  for (const d of [-1, 1]) t.l(19 + d * 5, 9, 19 + d * 7, 19, '#c8f2fa')
  return chiudi(t, 17, 19, 29)
}
export const campanile = () => {
  const t = griglia(36, 88, 18, 84)
  blocchi(t, 8, 26, 20, 58, R.crema, 5, 7)
  scura(t, 23, 26, 5, 58, 0.16)
  t.r(6, 38, 24, 2, R.pietra[3]).r(6, 24, 24, 3, R.pietra[3]).r(8, 79, 20, 5, R.pietra[2])
  t.r(13, 28, 10, 10, '#33283a').palla(18, 32, 3.4, 4, R.paglia).r(15, 35, 7, 1, R.paglia[1])
  tegole(t, [[18, 3], [20, 3], [31, 25], [5, 25]], R.rosso)
  t.r(18, 0, 1, 4, R.ferro[1]).palla(18, 50, 5, 5, [R.crema[4]]).l(18, 50, 18, 47, '#33283a').l(18, 50, 20, 51, '#33283a')
  porta(t, 14, 69, 9, 15)
  return chiudi(t, 14, 19, 83)
}
export const locanda = () => {
  const t = griglia(78, 76, 38, 72)
  comignolo(t, 56, 6, 22)
  intonaco(t, 8, 34, 60, 37)
  blocchi(t, 8, 65, 60, 6, R.pietra, 3, 7)
  for (const x of [8, 27, 46, 66]) t.r(x, 34, 2, 31, R.legno[1])
  t.r(8, 48, 60, 2, R.legno[1])
  scura(t, 8, 34, 60, 4, 0.3)
  tegole(t, [[15, 12], [61, 12], [73, 36], [3, 36]], R.teal)
  t.r(14, 11, 48, 2, R.teal[4]).r(3, 35, 70, 2, R.teal[0])
  for (const x of [13, 32, 51]) finestra(t, x, 39, 9, 7)
  finestra(t, 13, 53, 9, 7); finestra(t, 51, 53, 9, 7)
  porta(t, 32, 52, 12, 19)
  t.r(66, 44, 9, 1, R.ferro[1]).r(68, 46, 8, 7, R.legno[3]).r(69, 47, 6, 5, R.paglia[3])
  return chiudi(t, 34, 39, 71)
}
export const camion = () => {
  const t = griglia(58, 36, 29, 33)
  t.r(2, 5, 36, 21, R.crema[3]).r(2, 5, 36, 2, R.crema[4]).r(2, 23, 36, 3, R.crema[1])
  for (let x = 6; x < 38; x += 6) t.r(x, 7, 1, 16, R.crema[2])
  t.r(2, 12, 36, 6, R.teal[2]).r(2, 12, 36, 1, R.teal[3]).r(2, 17, 36, 1, R.teal[1])
  t.poli([[40, 8], [48, 8], [53, 16], [55, 18], [55, 27], [40, 27]], R.rosso[2]).r(40, 8, 8, 2, R.rosso[4]).poli([[43, 11], [48, 11], [51, 17], [43, 17]], '#a8dcea').l(44, 16, 47, 12, '#ffffff').r(40, 20, 15, 1, R.rosso[1]).r(53, 20, 2, 3, '#fff0a0').r(40, 25, 16, 2, R.ferro[1]).r(38, 10, 2, 14, R.ferro[1])
  for (const x of [10, 19, 47]) t.palla(x, 28, 4.6, 4.6, ['#2c2838', '#3f3c4c', '#565468']).palla(x, 28, 2, 2, [R.ferro[2], R.ferro[4]])
  return t.contorno().ombra(26, 2.4, 29, 33)
}
export const treno = () => {
  const t = griglia(118, 44, 0, 41)
  for (const [x, r, m] of [[0, R.teal, 'casse'], [42, R.paglia, 'grano']]) {
    if (m === 'casse') for (const k of [4, 14, 24]) cassa(t, x + k, 11, 9, 9)
    else t.palla(x + 19, 15, 16, 6, R.paglia, 0.4)
    t.r(x + 1, 17, 38, 15, r[2]).r(x + 1, 17, 38, 2, r[4]).r(x + 1, 29, 38, 3, r[1])
    for (let k = 6; k < 38; k += 7) t.r(x + k, 19, 2, 10, r[1])
    for (const k of [9, 30]) t.palla(x + k, 34, 4, 4, ['#2c2838', '#4a485c']).palla(x + k, 34, 1.6, 1.6, [R.ferro[3]])
    t.r(x + 39, 29, 4, 2, R.ferro[1])
  }
  t.r(84, 6, 18, 26, R.rosso[2]).r(84, 6, 18, 2, R.rosso[4]).r(82, 3, 22, 4, R.ferro[1]).r(82, 3, 22, 1, R.ferro[3]).r(88, 11, 10, 8, '#a8dcea').l(89, 17, 93, 12, '#ffffff').r(102, 16, 16, 16, R.rosso[2]).r(102, 16, 16, 2, R.rosso[4]).r(84, 24, 34, 2, R.paglia[3]).r(84, 30, 34, 3, R.ferro[1])
  for (const x of [91, 104, 114]) t.palla(x, 34, 4.4, 4.4, ['#2c2838', '#4a485c']).palla(x, 34, 1.8, 1.8, [R.ferro[3]])
  return t.contorno()
}
