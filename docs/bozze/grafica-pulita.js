import { griglia, copia, rumore } from './src/game/pixel.js'
import { creaSprite } from './src/game/sprite.js'
const V = new URLSearchParams(location.search).get('v') || 'inizio'
const w = 195, h = 422
const S = creaSprite()
const T = griglia(w, h, 0, 0)
const NERO = '#33413f'
// ---- terreno: una tinta sola, qualche ciuffo raro
const P = { base: '#93c46c', scuro: '#86b861', chiaro: '#a1cf7a' }
T.r(0, 0, w, h, P.base)
const rett = (c, r, a, b, col, bordo, raggio = 3) => {
  const x0 = c * 16, y0 = r * 16, W = a * 16, H = b * 16
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = Math.min(x, W - 1 - x), dy = Math.min(y, H - 1 - y)
    if (dx + dy < raggio) continue
    T.p(x0 + x, y0 + y, dx === 0 || dy === 0 || dx + dy === raggio ? bordo : col)
  }
}
for (let r = 0; r < 27; r++) for (let c = 0; c < 13; c++) if (rumore(c + 3, r + 8) > 0.86) {
  const x = c * 16 + 5, y = r * 16 + 7
  T.p(x, y, P.scuro).p(x + 1, y + 1, P.scuro).p(x + 3, y + 1, P.scuro).p(x + 4, y, P.scuro).p(x + 2, y + 1, P.scuro)
}
const cose = []
const metti = (t, c, r) => cose.push([t, c, r])
// ---- alberi semplici: tre tinte, niente foglie
const albero = (v) => {
  const t = griglia(22, 28, 11, 26)
  t.r(9, 19, 4, 7, '#8a5f3c').r(9, 19, 1, 7, '#a5764d')
  const [a, b, c] = v === 1 ? ['#3f8060', '#4d9470', '#66ab82'] : ['#4c8f4e', '#5da35a', '#79b969']
  if (v === 1) for (let y = 0; y < 20; y++) { const l = 1 + y * 0.42; for (let x = -Math.floor(l); x <= l; x++) t.p(11 + x, 2 + y, x < -l * 0.3 ? c : x < l * 0.5 ? b : a) }
  else t.palla(11, 11, 9.5, 9.5, [a, b, b, c])
  return t.contorno('#2f5a48').ombra(8, 2.4, 11, 25)
}
const sasso = (col = ['#7f8a99', '#a3adb8', '#c6cdd3']) => griglia(18, 14, 9, 13).palla(9, 8, 7.5, 5.5, [col[0], col[1], col[1], col[2]]).contorno('#4b5666')
const zolle = (c, r, a, b) => rett(c, r, a, b, '#b98555', '#9c6c42')
const solchi = (c, r, a, b) => { zolle(c, r, a, b); for (let j = 0; j < b * 2; j++) T.r(c * 16 + 3, r * 16 + 6 + j * 8, a * 16 - 6, 1, '#a57347') }
// ---- edifici: una famiglia sola, tetto di colore diverso, insegna con quello che esce
const scala = (icona, k = 1) => icona
function capannone(tetto, muro, icona, extra) {
  const t0 = griglia(48, 58, 24, 54)
  const t = t0
  const [ts, tm, tc] = tetto
  const [ms, mm] = muro
  t.r(4, 30, 40, 24, mm).r(38, 30, 6, 24, ms).r(4, 51, 40, 3, '#a9adb5').r(38, 51, 6, 3, '#8b909b')
  extra?.(t)
  t.poli([[8, 14], [40, 14], [46, 31], [2, 31]], tm).r(2, 30, 44, 3, ts).r(9, 14, 30, 2, tc)
  for (const y of [20, 25]) t.l(9 - (y - 14) * 0.3, y, 39 + (y - 14) * 0.3, y, ts)
  // insegna
  if (icona) t.r(14, 33, 20, 19, ms).r(15, 34, 18, 17, '#fff6dc')
  else if (icona === null) {
    t.r(20, 37, 9, 17, '#7d5636').r(21, 38, 7, 16, '#a5764d').p(26, 46, '#f3cd78')
    for (const x of [8, 33]) t.r(x, 36, 8, 8, '#fff6dc').r(x + 1, 37, 6, 6, '#8fc4e0')
  } else t.r(9, 34, 26, 20, '#6d7480').r(9, 34, 26, 2, '#8d949f').r(13, 44, 9, 10, '#d3a56c').r(13, 44, 9, 2, '#ecc68f').r(22, 47, 8, 7, '#d3a56c').r(22, 47, 8, 2, '#ecc68f')
  t.contorno(NERO)
  if (icona) t.incolla(icona, 16, 35)
  return t.ombra(21, 3, 25, 53)
}
const M = { crema: ['#d9c39a', '#f3e3bf'], mattone: ['#c08a72', '#dcab90'], grigio: ['#aab4bf', '#cdd5db'] }
const R = { rosso: ['#a8483c', '#cf6552', '#e58a72'], blu: ['#3f6d96', '#5b8fb9', '#86b3d3'], giallo: ['#c28a2c', '#e3b04a', '#f3cd78'], verde: ['#3f8064', '#5aa283', '#86c2a4'], viola: ['#6c5a8c', '#8d79ae', '#b3a2cc'] }
const camino = (x, col = ['#8d6a5e', '#ab8577']) => (t) => t.r(x, 4, 7, 16, col[1]).r(x + 5, 4, 2, 16, col[0]).r(x - 1, 3, 9, 3, '#7a5a50')
const ic = (id) => {
  const s = S.oggetti[id].c, g = s.getContext('2d'), d = g.getImageData(0, 0, s.width, s.height).data, t = griglia(s.width, s.height, 8, 16)
  for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) t.d[i / 4] = '#' + [d[i], d[i + 1], d[i + 2]].map((v) => v.toString(16).padStart(2, '0')).join('')
  return t
}
const pale = (t) => {}
const mulino = () => {
  const t = griglia(60, 74, 30, 70).incolla(capannone(R.giallo, M.crema, ic('farina')), 6, 16)
  const p = griglia(60, 74, 30, 70)
  for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { p.l(30, 26, 30 + a * 15, 26 + b * 13, '#8a5f3c', 2); p.poli([[30 + a * 5, 26 + b * 2], [30 + a * 17, 26 + b * 12], [30 + a * 13, 26 + b * 16], [30 + a * 2, 26 + b * 6]], '#fffaf0') }
  p.palla(30.5, 26.5, 3, 3, ['#8a5f3c']).contorno(NERO)
  return t.incolla(p, 0, 0)
}
// ---- nastri: chiari, stretti, una freccia ogni cella
const nastro = (via) => {
  const F = '#d5d8e0', B = '#7f869c', K = '#a3a9bb'
  via.forEach(([c, r], k) => {
    const d = via[k + 1] ? [via[k + 1][0] - c, via[k + 1][1] - r] : [c - via[k - 1][0], r - via[k - 1][1]]
    const a = via[k - 1] ? [c - via[k - 1][0], r - via[k - 1][1]] : d
    const x = c * 16, y = r * 16
    T.r(x + 2, y + 2, 12, 12, F)
    if (a[0] || d[0]) { const da = a[0] === 1 || d[0] === -1 ? 0 : 8, fi = d[0] === 1 || a[0] === -1 ? 16 : 8; T.r(x + da, y + 2, fi - da, 12, F).r(x + da, y + 2, fi - da, 1, B).r(x + da, y + 13, fi - da, 1, B) }
    if (a[1] || d[1]) { const da = a[1] === 1 || d[1] === -1 ? 0 : 8, fi = d[1] === 1 || a[1] === -1 ? 16 : 8; T.r(x + 2, y + da, 12, fi - da, F).r(x + 2, y + da, 1, fi - da, B).r(x + 13, y + da, 1, fi - da, B) }
    if (a[0] !== d[0]) { // curva
      T.r(x + 3, y + 3, 10, 10, F)
      const sx = d[0] === 1 || a[0] === -1, gi = d[1] === 1 || a[1] === -1
      if (sx) T.r(x + 2, y + 2, 1, 12, B); else T.r(x + 13, y + 2, 1, 12, B)
      if (gi) T.r(x + 2, y + 2, 12, 1, B); else T.r(x + 2, y + 13, 12, 1, B)
      T.p(x + (sx ? 13 : 2), y + (gi ? 13 : 2), B)
    }
    const m = [x + 8, y + 8]
    for (let j = -2; j <= 2; j++) { const q = 1 - Math.abs(j); d[0] ? T.p(m[0] + q * d[0] - (d[0] > 0 ? 1 : 0), m[1] + j - 0, K).p(m[0] + q * d[0], m[1] + j, K) : T.p(m[0] + j, m[1] + q * d[1], K).p(m[0] + j, m[1] + q * d[1] - 1, K) }
  })
}
const roba = (id, punti) => { for (const [c, r] of punti) metti(ic(id), c, r - 0.02) }
const strada = (r) => { T.r(0, r * 16, w, 32, '#c9c3b4').r(0, r * 16, w, 1, '#a8a192').r(0, r * 16 + 31, w, 1, '#a8a192'); for (let x = 4; x < w; x += 16) T.r(x, r * 16 + 15, 8, 2, '#ece7da') }
const camion = () => {
  const t = griglia(44, 28, 22, 26)
  t.r(2, 5, 27, 16, '#fff6dc').r(2, 17, 27, 4, '#d9c39a').r(6, 9, 19, 4, '#cf6552').r(30, 9, 11, 12, '#5b8fb9').r(34, 11, 6, 5, '#cfeaf5').r(30, 18, 12, 3, '#3f6d96')
  for (const x of [9, 24, 36]) t.palla(x, 22, 3.6, 3.6, ['#3f464f', '#59626d']).palla(x, 22, 1.4, 1.4, ['#cdd5db'])
  return t.contorno(NERO).ombra(19, 2, 22, 26)
}
const aereo = () => {
  const t = griglia(84, 52, 42, 44)
  t.poli([[34, 24], [46, 24], [30, 47], [20, 47]], '#aab4bf').poli([[36, 20], [46, 20], [38, 4], [31, 4]], '#cdd5db')
  t.palla(42, 23, 36, 7.5, ['#cdd5db', '#eef1f2', '#ffffff', '#ffffff'])
  t.poli([[4, 4], [13, 4], [22, 19], [8, 19]], '#cf6552').poli([[2, 22], [14, 22], [8, 30], [1, 30]], '#aab4bf')
  t.r(8, 23, 66, 2, '#cf6552')
  for (let k = 0; k < 7; k++) t.r(28 + k * 5, 18, 3, 3, '#5b8fb9')
  t.poli([[68, 17], [74, 19], [75, 22], [68, 22]], '#5b8fb9').r(29, 33, 9, 5, '#7f8a99')
  return t.contorno(NERO)
}
const bancarella = () => {
  const t = griglia(48, 46, 24, 42)
  t.r(5, 14, 3, 28, '#8a5f3c').r(40, 14, 3, 28, '#8a5f3c').r(4, 29, 40, 11, '#d3a56c').r(4, 29, 40, 2, '#ecc68f').r(4, 38, 40, 2, '#a5764d')
  for (let k = 0; k < 6; k++) { t.r(2 + k * 7.4, 4, 8, 13, k % 2 ? '#fff6dc' : '#cf6552'); t.r(3 + k * 7.4, 17, 6, 2, k % 2 ? '#d9c39a' : '#a8483c') }
  t.contorno(NERO)
  t.incolla(ic('rapa'), 8, 15).incolla(ic('rapa'), 17, 16)
  return t.ombra(20, 3, 24, 41)
}
const carretto = () => {
  const t = griglia(34, 24, 17, 22)
  t.r(5, 9, 20, 8, '#d3a56c').r(5, 9, 20, 1, '#ecc68f').r(5, 13, 20, 1, '#a5764d').l(25, 12, 32, 8, '#8a5f3c', 2)
  t.palla(14, 18, 4.6, 4.6, ['#8a5f3c', '#a5764d']).palla(14, 18, 1.5, 1.5, ['#ecc68f'])
  return t.contorno(NERO).ombra(12, 2, 15, 22)
}
const fumetto = (id, testo) => {
  const t = griglia(40, 26, 20, 26)
  t.r(1, 1, 38, 20, '#fffaf0').poli([[16, 20], [24, 20], [20, 25]], '#fffaf0').contorno(NERO)
  t.incolla(ic(id), 3, 3)
  t.testo; return t
}
const pianta = (id, s) => { const s0 = S.piante[id][s].c, g = s0.getContext('2d'), d = g.getImageData(0, 0, s0.width, s0.height).data, t = griglia(s0.width, s0.height, 8, 20); for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) t.d[i / 4] = '#' + [d[i], d[i + 1], d[i + 2]].map((v) => v.toString(16).padStart(2, '0')).join(''); return t }
const pad = (c, r, n = 3) => rett(c, r, n, n, '#d9d3bf', '#bdb69f', 4)

if (V === 'inizio') {
  for (let x = 0; x < w; x++) { }
  strada(19)
  rett(1.7, 9, 1, 8.2, '#e2cc9c', '#d0b884', 0); rett(1.7, 16.2, 5.9, 1, '#e2cc9c', '#d0b884', 0); T.r(28, 260, 14, 14, '#e2cc9c'); rett(8.5, 17.4, 1, 1.7, '#e2cc9c', '#d0b884', 0)
  metti(capannone(R.rosso, M.crema, null, camino(31)), 2.2, 9)
  solchi(5, 6, 4, 3)
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) if (r * 4 + c < 10) metti(pianta('rapa', r === 0 ? 3 : r === 1 ? 2 : 1), 5.5 + c, 6.95 + r)
  for (const [c, r, v] of [[10.8, 5, 0], [11.7, 6.2, 1], [10.6, 7.4, 0], [11.6, 9, 0], [0.6, 5, 1], [11.5, 11, 1]]) metti(albero(v), c, r)
  for (const [c, r] of [[4.6, 12.6], [5.8, 13.2]]) metti(sasso(), c, r)
  pad(7.4, 14.6, 3.2)
  metti(bancarella(), 9, 17.6); metti(carretto(), 4.6, 17)
} else {
  strada(17.6)
  T.r(0, 20 * 16, w, 40, '#8d949f').r(0, 20 * 16, w, 1, '#6d7480').r(0, 20 * 16 + 39, w, 1, '#6d7480'); for (let x = 2; x < w; x += 24) T.r(x, 20 * 16 + 19, 13, 2, '#f3f0e4')
  solchi(0, 5, 3, 3)
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) metti(pianta('grano', 3), 0.5 + c, 5.95 + r)
  nastro([[3, 6], [4, 6]]); pad(5, 5); nastro([[8, 6], [9, 6], [9, 7], [9, 8]]); pad(8, 9)
  { const v = griglia(28, 26, 14, 24); v.palla(9, 10, 8, 8, ['#66717f', '#8b96a3', '#8b96a3', '#b4bdc6']).palla(18, 15, 9, 8, ['#66717f', '#8b96a3', '#8b96a3', '#b4bdc6']); for (const [x, y] of [[6, 7], [11, 12], [16, 11], [21, 15], [15, 18]]) v.r(x, y, 3, 3, '#e07a34').r(x, y, 2, 1, '#ffc07a'); metti(v.contorno('#3d4753'), 0.7, 11.2) }
  nastro([[1, 10], [2, 10], [3, 10]]); pad(4, 9)
  nastro([[9, 12], [9, 13], [9, 14], [8, 14], [7, 14], [6, 14], [5, 14], [4, 14], [3, 14]])
  T.r(82, 224, 12, 8, '#d5d8e0'); nastro([[5, 12], [5, 13]]); T.r(83, 222, 10, 6, '#d5d8e0'); 
  pad(0, 13.4, 3)
  metti(mulino(), 6.5, 7.8)
  metti(capannone(R.rosso, M.mattone, ic('pane'), camino(32)), 9.5, 11.8)
  metti(capannone(R.blu, M.grigio, ic('lingotto'), camino(9)), 5.5, 11.8)
  metti(capannone(R.verde, M.crema, undefined), 1.5, 16.2)
  roba('grano', [[3.6, 6.9]]); roba('farina', [[8.6, 6.9], [9.5, 8.3]]); roba('pane', [[9.5, 13.4], [8.4, 14.9], [6.9, 14.9]]); roba('lingotto', [[5.5, 13.6], [4.6, 14.9]]); roba('rame', [[2.6, 10.9]])
  metti(camion(), 5.6, 19.2); metti(camion(), 10, 19.2)
  for (const [c, r, v] of [[11.5, 5.4, 0], [10.8, 4.4, 1], [11.7, 15, 0], [10.9, 16.4, 1]]) metti(albero(v), c, r)
  metti(aereo(), 6.4, 22.3)
}
cose.sort((a, b) => a[2] - b[2])
for (const [t, c, r] of cose) T.incolla(t, Math.round(c * 16 - t.ox), Math.round(r * 16 - t.oy))
const im = T.immagine()
const cv = document.querySelector('canvas'); cv.width = w; cv.height = h
const g = cv.getContext('2d'); g.fillStyle = P.base; g.fillRect(0, 0, w, h); g.drawImage(im, 0, 0)
const url = (id) => { const c = S.oggetti[id]?.c || S.attrezzi[id]?.c; return c.toDataURL() }
const I = (id, n = 32) => `<img src="${url(id)}" style="width:${n}px;height:${n}px">`
const D = V === 'inizio'
  ? { soldi: '24', fase: 'Il banchetto', testo: 'Porta 10 rape al mercato', id: 'rapa', n: 4, su: 10, b: [['zappa', 'Zappa'], ['rapa', 'Semi'], ['martello', 'Costruisci']] }
  : { soldi: '18.400', fase: 'Il campo di volo', testo: 'Spedisci 400 pani in città', id: 'pane', n: 260, su: 400, b: [['zappa', 'Campi'], ['nastro', 'Nastri'], ['martello', 'Costruisci'], ['cesto', 'Mezzi']] }
document.querySelector('#ui').innerHTML = `
<div class="su"><div class="ord">${I(D.id, 40)}<div><small>${D.fase}</small><b>${D.testo}</b><div class="asta"><i style="width:${(100 * D.n) / D.su}%"></i></div></div><strong>${D.n}/${D.su}</strong></div>
<div class="soldi"><i></i>${D.soldi}</div></div>
<div class="giu">${D.b.map(([i, n], k) => `<div class="${k === D.b.length - 1 && V !== 'inizio' ? '' : ''}">${I(i, 36)}<span>${n}</span></div>`).join('')}</div>`
document.title = 'pronta'
