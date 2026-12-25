// Quattro momenti del gioco come potrebbe diventare. ?v=1..4, oppure ?v=modelli
import { griglia, rumore, mischia } from '../../src/game/pixel.js'
import { creaSprite } from '../../src/game/sprite.js'
import '../../src/ui/stile.css'
import * as M from './modelli.js'

const V = new URLSearchParams(location.search).get('v') || '1'
const S = creaSprite()
const { R } = M
const w = V === 'modelli' ? 390 : 195
const h = V === 'modelli' ? 300 : 422
const T = griglia(w, h, 0, 0)
const da = (s, ox, oy) => {
  const d = s.c.getContext('2d').getImageData(0, 0, s.c.width, s.c.height).data
  const t = griglia(s.c.width, s.c.height, ox ?? s.ox / 3, oy ?? s.oy / 3)
  for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) t.d[i / 4] = '#' + [d[i], d[i + 1], d[i + 2]].map((v) => v.toString(16).padStart(2, '0')).join('')
  return t
}
const cose = []
const metti = (t, x, y, sopra = 0) => cose.push([t, x, y, sopra])
const velo = (x, y, a, b, col, k) => { for (let j = y; j < y + b; j++) for (let i = x; i < x + a; i++) if (T.c(i, j)) T.p(i, j, mischia(T.c(i, j), col, k)) }
const base = () => {
  T.r(0, 0, w, h, '#8fc268')
  for (let r = 0; r < 27; r++) for (let c = 0; c < 13; c++) {
    const n = rumore(c + 3, r + 8)
    const [x, y] = [c * 16 + 3 + Math.floor(n * 7), r * 16 + 7]
    if (n > 0.84) T.l(x, y, x + 1, y + 3, '#79ae56').l(x + 3, y - 1, x + 3, y + 3, '#79ae56').l(x + 6, y, x + 5, y + 3, '#79ae56').p(x + 3, y - 1, '#b3dc86')
  }
}
const sentiero = (x, y, a, b) => { for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) { const d = Math.min(a > b ? j : i, a > b ? b - 1 - j : a - 1 - i); if (d === 0 && rumore((x + i) >> 1, (y + j) >> 1) > 0.5) continue; T.p(x + i, y + j, d <= 1 ? '#c9a873' : rumore((x + i) >> 1, y + j) > 0.9 ? '#cfae7a' : '#dfc08c') } }
const strada = (y) => { T.r(0, y, w, 34, '#b9b4ac').r(0, y, w, 3, '#d9d5ca').r(0, y + 3, w, 1, '#8c8880').r(0, y + 31, w, 3, '#d9d5ca').r(0, y + 30, w, 1, '#8c8880'); for (let x = 6; x < w; x += 20) T.r(x, y + 16, 10, 2, '#f1ecdc') }
const binari = (y) => { T.r(0, y, w, 14, '#a99f92'); for (let k = 0; k < 160; k++) T.p(rumore(k, 1) * w, y + rumore(k, 2) * 14, k % 2 ? '#8c8276' : '#c2b8a8'); for (let x = 1; x < w; x += 8) T.r(x, y + 1, 4, 12, R.legno[1]).r(x, y + 1, 4, 1, R.legno[3]); for (const j of [3, 9]) T.r(0, y + j, w, 2, R.ferro[3]).r(0, y + j + 1, w, 1, R.ferro[1]) }
// zolle con tre solchi in rilievo per riga
const campo = (x, y, c, r, bagnato) => {
  const t = bagnato ? ['#5f3a2c', '#7a4c34', '#94623f', '#a87448'] : ['#8a5c3a', '#a97548', '#c39060', '#dcae7c']
  const [a, b] = [c * 16, r * 16]
  for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) {
    const m = Math.min(i, a - 1 - i) + Math.min(j, b - 1 - j)
    if (m < 2) continue
    const bordo = i === 0 || j === 0 || i === a - 1 || j === b - 1
    const k = j % 8
    T.p(x + i, y + j, bordo ? t[0] : rumore((x + i) >> 1, y + j) > 0.93 ? t[3] : t[k < 2 ? 3 : k < 5 ? 2 : k < 7 ? 1 : 0])
  }
}
const semina = (id, x, y, c, r, st = () => 3) => { for (let j = 0; j < r; j++) for (let i = 0; i < c; i++) { const s = st(i, j); if (s >= 0) metti(da(S.piante[id][s]), x + i * 16 + 8, y + j * 16 + 14) } }
const recinto = (x, y, c, r, apre = -1) => {
  for (let i = 0; i < c; i++) { metti(M.steccato(), x + i * 16, y); if (i !== apre) metti(M.steccato(), x + i * 16, y + r * 16) }
  for (let j = 0; j <= r * 2; j++) { metti(M.palo(), x, y + j * 8); metti(M.palo(), x + c * 16, y + j * 8) }
}
const pezzi = (via) => via.forEach(([c, r], k) => {
  const v = [via[k - 1], via[k + 1]].filter(Boolean)
  let m = 0
  for (const [a, b] of v) m |= a > c ? 1 : b > r ? 2 : a < c ? 4 : 8
  if (v.length < 2) m |= { 1: 4, 4: 1, 2: 8, 8: 2 }[m]
  T.incolla(da(S.nastri[m]), c * 16, r * 16)
  const n = via[k + 1] || [2 * c - via[k - 1][0], 2 * r - via[k - 1][1]]
  T.incolla(da(S.frecce[n[0] > c ? 0 : n[1] > r ? 1 : n[0] < c ? 2 : 3]), c * 16 + 4, r * 16 + 4)
})
const roba = (id, ...p) => p.forEach(([x, y]) => metti(da(S.oggetti[id], 8, 8), x, y, 1))

const ui = (h1, faseN, icona, n, soldi, scorte, tasti, dica) => {
  const fig = (t, l) => { const c = t.immagine ? t.immagine() : t.c; return `<img src="${c.toDataURL()}" style="width:${(c.width * l) / Math.max(c.width, c.height)}px" alt="">` }
  const o = (x) => (typeof x === 'string' ? S.oggetti[x] || S.attrezzi[x] : x)
  const d = document.createElement('div')
  d.innerHTML = `<header style="padding:10px 12px 0"><div class="meta">${fig(o(icona), 40)}<span class="dice"><small>${faseN}</small><b>${h1}</b><span class="asta"><i style="width:${n[0] / n[1] * 100}%"></i></span></span><strong>${n[0]}/${n[1]}</strong></div>
  <div class="riga"><div class="pillola">${scorte.map(([k, q]) => `<span>${fig(o(k), 24)}${q}</span>`).join('')}</div><div class="pillola soldi">${fig(S.attrezzi.moneta, 24)}${soldi}</div></div></header>
  <footer style="padding:0 12px 14px">${dica ? `<div class="sopraBarra"><p class="consiglio">${dica}</p></div>` : ''}${Array.isArray(tasti) ? `<nav class="barra">${tasti.map(([k, t, q]) => `<div class="presa${q ? ' scelta' : ''}">${fig(o(k), 34)}<span>${t}</span></div>`).join('')}</nav>` : tasti}</footer>`
  document.querySelector('.gioco').append(d)
}

if (V === '1') {
  base()
  velo(0, 0, w, 116, '#3f6f5c', 0.34); velo(0, 116, 12, 184, '#3f6f5c', 0.34); velo(150, 116, 45, 184, '#3f6f5c', 0.34); velo(0, 352, w, 70, '#3f6f5c', 0.34)
  sentiero(0, 306, w, 30); sentiero(48, 196, 14, 112)
  for (const [n, x, y] of [[0, 14, 96], [1, 178, 104], [0, 176, 200], [1, 172, 266], [1, 4, 226], [2, 118, 92], [0, 26, 398], [1, 160, 392], [0, 92, 400]]) metti(M.albero(n), x, y)
  metti(M.casa(), 54, 200)
  for (let i = 0; i < 3; i++) metti(M.steccato(), 92 + i * 16, 176)
  metti(M.palo(), 140, 176)
  metti(M.gallina(), 112, 222)
  for (const [x, y] of [[122, 226], [126, 222], [119, 230], [130, 227], [124, 231], [133, 223]]) T.r(x, y, 2, 1, '#f4d06a').p(x, y + 1, '#b98432')
  metti(M.nido(2), 104, 254); metti(M.nido(1), 134, 262)
  metti(M.cassetta(4), 96, 304)
  metti(M.persona('pastore'), 146, 326); metti(M.asino(), 174, 330)
  ui('Metti 6 uova nella cassetta', 'La gallina selvatica', 'uovo', [4, 6], 3, [['uovo', 1]], [[S.oggetti.grano, 'Becchime', 1], [M.gallina(), 'Compra']], 'Spargi il becchime: la gallina si fida')
}
if (V === '2') {
  base()
  sentiero(0, 342, w, 26); sentiero(92, 84, 12, 260); sentiero(92, 224, 60, 11)
  metti(M.casa(), 40, 128)
  metti(M.mulino(), 150, 212)
  campo(4, 150, 5, 5, true); semina('grano', 4, 150, 5, 3); semina('rapa', 4, 198, 5, 2, (i, j) => (i + j * 2 < 4 ? 3 : 2))
  metti(M.persona('contadina'), 78, 208)
  recinto(112, 236, 5, 5, 0); metti(M.pollaio(), 158, 294)
  metti(M.gallina(), 126, 268); metti(M.gallina({ w: '#fff6ea', s: '#dccbbd', b: '#b8a898', l: '#ffffff' }, true), 124, 296); metti(M.gallina({ w: '#7a5a50', s: '#5a3f3c', l: '#a07a68' }), 146, 312)
  recinto(4, 256, 5, 4, 4); metti(M.pecora(), 24, 286); metti(M.pecora(), 52, 304); metti(M.pecora(), 66, 280)
  metti(M.albero(2), 178, 116); metti(M.albero(0), 118, 108); metti(M.albero(1), 8, 108)
  metti(M.cassetta(4), 102, 340); metti(M.persona('pastore'), 34, 360); metti(M.asino(), 62, 364)
  metti(M.albero(0), 20, 418); metti(M.albero(1), 176, 412)
  ui('Lana e farina per il paese', 'La fattoria', 'farina', [14, 30], 186, [['uovo', 12], ['grano', 24], ['farina', 6]], [['zappa', 'Campi'], [M.gallina(), 'Animali'], ['martello', 'Costruisci'], [M.persona('contadina'), 'Persone']])
}
if (V === '3') {
  base()
  // roccia in alto
  for (let x = 0; x < w; x++) { const a = 96 + Math.floor(Math.sin(x * 0.07) * 6 + Math.sin(x * 0.23) * 3); for (let y = 0; y < a; y++) { const f = Math.sin(x * 0.09 + y * 0.11) + Math.sin(x * 0.19 - y * 0.05); T.p(x, y, y > a - 2 ? '#3d3648' : y > a - 5 ? '#5a5264' : y > a - 16 ? (x + (y >> 1)) % 13 === 0 ? '#5a5264' : '#756c7a' : y > a - 18 ? '#c3bbb0' : f > 1 ? '#a8a09c' : '#988f92') } }
  metti(M.miniera(), 58, 160)
  T.r(51, 158, 2, 60, R.ferro[2]).r(63, 158, 2, 60, R.ferro[2]); for (let y = 160; y < 218; y += 6) T.r(48, y, 20, 2, R.legno[1])
  T.r(51, 158, 2, 60, R.ferro[3]).r(63, 158, 2, 60, R.ferro[3])
  metti(M.carrello(), 58, 206); metti(M.persona('minatore'), 100, 176)
  // la griglia: si vede solo mentre si costruisce
  const g = (c, r, col, k) => velo(c * 16 + 3 + 1, r * 16 + 1, 14, 14, col, k)
  for (let r = 7; r < 23; r++) for (let c = 0; c < 12; c++) { const [x, y] = [c * 16 + 3, r * 16]; if (y > 118 && (y > 164 || x > 110)) for (const [i, j] of [[0, 0], [1, 0], [2, 0], [0, 1], [0, 2], [15, 0], [14, 0], [0, 15], [0, 14]]) T.p(x + i, y + j, mischia(T.c(x + i, y + j) || '#8fc268', '#ffffff', 0.6)) }
  for (let r = 14; r < 19; r++) for (let c = 0; c < 5; c++) if (r < 18) g(c, r, '#ffffff', 0.66)
  for (let r = 14; r < 18; r++) for (let c = 7; c < 12; c++) g(c, r, '#e0483a', 0.55)
  const f = M.forno(); f.d.forEach((c, i) => c && c.length < 8 && (f.d[i] = mischia(c, '#ffffff', 0.18)))
  metti(f, 42, 282)
  metti(M.fienile(), 152, 286)
  metti(M.mucca(), 122, 324); metti(M.mucca(), 160, 338); metti(M.persona('contadina'), 92, 312)
  metti(M.albero(1), 180, 168); metti(M.albero(0), 14, 372); metti(M.albero(0), 176, 366)
  ui('Porta 20 pietre al muratore', 'La miniera', 'rame', [8, 20], '1.240', [['rame', 8], ['farina', 40], ['asse', 22]], '<div class="inMano"><p><b>Forno</b>Trascina sulla griglia: bianco si può, rosso no</p><div class="tasto chiaro" style="background:#f1ead9">Lascia</div><div class="tasto">Metti</div></div>')
}
if (V === '4') {
  base()
  strada(288); binari(334)
  pezzi([[2, 11], [2, 12], [3, 12], [4, 12], [5, 12], [5, 13], [5, 14], [5, 15]]); pezzi([[9, 11], [9, 12], [8, 12], [7, 12], [6, 12]]); pezzi([[6, 17], [6, 18]].slice(0, 0)); pezzi([[3, 17], [4, 17], [5, 17], [6, 17]].slice(0, 3))
  metti(M.serra(), 36, 178); metti(M.serra(), 36, 118); metti(M.stallaNuova(), 158, 178); metti(M.stallaNuova(), 158, 112); metti(M.serra(), 98, 118)
  metti(M.fabbrica(), 110, 282); metti(M.forno(), 32, 282)
  roba('rapa', [40, 200], [72, 200]); roba('uovo', [136, 200], [152, 190]); roba('farina', [88, 216]); roba('pane', [62, 280])
  metti(M.persona('operaio'), 172, 226); metti(M.persona('contadina'), 98, 176)
  metti(M.camion(), 60, 315); metti(M.camion(), 150, 315); metti(M.treno(), 50, 346)
  metti(M.albero(1), 184, 288)
  ui('Spedisci 300 torte', 'L\'industria', 'torta', [212, 300], '48.310', [['torta', 88], ['pane', 240], ['uovo', 512]], [['zappa', 'Campi'], ['nastro', 'Nastri'], ['martello', 'Costruisci'], [S.mezzi.camion, 'Mezzi']])
}
if (V === 'modelli') {
  T.r(0, 0, w, h, '#8fc268')
  const v = [['Casa', S.edifici.casa, M.casa()], ['Pollaio', S.edifici.pollaio, M.pollaio()], ['Mulino', S.edifici.mulino, M.mulino()], ['Forno', S.edifici.forno, M.forno()], ['Fabbrica', S.edifici.officina, M.fabbrica()]]
  v.forEach(([, a, b], k) => { metti(da(a), 36 + k * 74, 72); metti(b, 34 + k * 74 + (k === 2 ? 4 : k === 4 ? 6 : 0), 186) })
  metti(M.albero(0), 20, 284); metti(M.albero(2), 52, 284); metti(M.gallina(), 82, 284); metti(M.pecora(), 108, 284); metti(M.mucca(), 142, 284); metti(M.asino(), 180, 284)
  ;['pastore', 'contadina', 'minatore', 'operaio'].forEach((k, i) => metti(M.persona(k), 214 + i * 24, 284))
  metti(M.camion(), 342, 284)
  const d = document.createElement('div')
  d.innerHTML = [['Oggi: lo stesso capannone, ridipinto', 6], ['Nuovi: ognuno ha la sua forma', 158], ['Animali, persone e mezzi', 398]].map(([t, y]) => `<b style="position:absolute;left:12px;top:${y}px;background:#fffaf0;border-radius:10px;padding:3px 10px;font-size:15px">${t}</b>`).join('')
  document.querySelector('.gioco').append(d)
}
cose.sort((a, b) => a[2] + a[3] - b[2] - b[3])
for (const [t, x, y] of cose) t.d.forEach((c, i) => {
  if (!c) return
  const [a, b] = [Math.round(x - t.ox) + (i % t.w), Math.round(y - t.oy) + Math.floor(i / t.w)]
  T.p(a, b, c.length > 7 ? mischia(T.c(a, b) || '#8fc268', c.slice(0, 7), 0.32) : c)
})
const c = document.querySelector('canvas')
c.width = w
c.height = h
c.getContext('2d').drawImage(T.immagine(), 0, 0)
c.style.cssText = `position:absolute;inset:0;width:${w * 2}px;height:${h * 2}px;image-rendering:pixelated`
document.title = 'pronto'
