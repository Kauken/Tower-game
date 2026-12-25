// La roba, gli attrezzi e le piante: disegni piccoli, 16x16.

import { griglia } from './pixel.js'
import { LEGNO, ASSE, PAGLIA, FERRO, INTONACO, ORO, FOGLIA } from './tinte.js'

const manico = (t, x0, y0, x1, y1) => t.l(x0, y0, x1, y1, LEGNO[2], 2).l(x0, y0, x1, y1, LEGNO[4])
export const OGGETTI = {
  rapa(t) {
    t.palla(8, 9.5, 5, 4.4, ['#9a3574', '#cf5a98', '#ef8dbb', '#ffc4dc', '#ffffff'])
    t.r(5, 12, 6, 1, '#fff3f6').r(6, 13, 4, 1, '#ead5de').r(7, 14, 2, 1, '#ead5de')
    t.l(7, 5, 4, 1, FOGLIA[2], 2).l(8, 5, 11, 1, FOGLIA[3], 2).l(8, 5, 8, 1, FOGLIA[4])
  },
  grano(t) {
    for (const [x, d] of [[6, -3], [8, 0], [10, 3]]) {
      t.l(8 + d * 0.2, 14, x + d * 0.4, 6, PAGLIA[1])
      for (let j = 0; j < 6; j++) t.p(x + d * 0.6, 2 + j, PAGLIA[4]).p(x + d * 0.6 - 1, 2 + j, PAGLIA[j % 2 ? 3 : 2]).p(x + d * 0.6 + 1, 2 + j, PAGLIA[j % 2 ? 2 : 3])
    }
    t.r(6, 10, 4, 2, '#c74a30')
  },
  legna(t) {
    const tr = (x, y) => t.r(x, y, 10, 5, LEGNO[2]).r(x, y, 10, 1, LEGNO[4]).r(x, y + 4, 10, 1, LEGNO[0]).r(x + 2, y + 2, 4, 1, LEGNO[1]).r(x + 9, y, 3, 5, ASSE[4]).r(x + 10, y + 1, 1, 3, ASSE[2])
    tr(4, 3)
    t.contorno()
    tr(1, 8)
  },
  assi(t) {
    // due tavole dritte, una sull'altra, con la testa chiara e i chiodi
    const a = (x, y) => t.r(x, y, 12, 4, ASSE[3]).r(x, y, 12, 1, ASSE[4]).r(x, y + 3, 12, 1, ASSE[1]).r(x + 3, y + 1, 4, 1, ASSE[2]).r(x + 6, y + 2, 4, 1, ASSE[2]).p(x + 1, y + 1, LEGNO[0]).p(x + 10, y + 1, LEGNO[0])
    a(3, 2)
    a(1, 7)
    a(3, 11)
  },
  uovo(t) { t.palla(8, 8.5, 4.6, 5.8, ['#c9a184', '#e8cbaa', '#f8e6cd', '#fff7e8', '#ffffff']) },
  farina(t) {
    t.palla(8, 10, 5.6, 5, INTONACO).r(5, 4, 6, 3, INTONACO[3]).r(4, 3, 8, 1, INTONACO[4]).r(5, 6, 6, 1, LEGNO[2])
    t.l(8, 8, 8, 12, PAGLIA[2]).p(7, 9, PAGLIA[2]).p(9, 9, PAGLIA[2]).p(7, 11, PAGLIA[2]).p(9, 11, PAGLIA[2])
  },
  more(t) {
    for (const [x, y] of [[5, 7], [10, 7], [8, 11]]) t.palla(x, y, 3.4, 3.2, ['#3a2468', '#5a3a8c', '#7c58b4', '#b69ae0'])
    t.r(6, 3, 4, 1, FOGLIA[2]).r(7, 2, 2, 3, FOGLIA[3]).r(4, 4, 3, 1, FOGLIA[3]).r(10, 4, 3, 1, FOGLIA[2])
  },
  carota(t) {
    t.poli([[4, 6], [10, 5], [12, 8], [3, 15], [2, 14]], '#ef7d2c').l(5, 7, 3, 13, '#ffa552').l(8, 7, 10, 8, '#c85a1c').l(6, 10, 7, 11, '#c85a1c')
    t.l(9, 5, 9, 1, FOGLIA[2], 2).l(10, 5, 13, 2, FOGLIA[3], 2).l(10, 6, 14, 6, FOGLIA[1])
  },
  patata(t) {
    t.palla(6, 6, 4.6, 3.8, ['#9a6a3c', '#c08c54', '#dcae74', '#f2cf9c']).p(5, 6, '#7a5230').p(8, 7, '#7a5230')
    t.contorno()
    t.palla(9.5, 10.5, 5, 4, ['#9a6a3c', '#c08c54', '#dcae74', '#f2cf9c']).p(8, 10, '#7a5230').p(11, 11, '#7a5230').p(11, 8, '#7a5230')
  },
  mais(t) {
    t.palla(8, 7, 3.6, 6.4, ORO)
    for (let y = 2; y < 13; y += 2) for (let x = 6; x < 11; x += 2) t.p(x, y, ORO[1])
    t.poli([[3, 5], [7, 14], [7, 15], [4, 13]], FOGLIA[3]).poli([[13, 5], [9, 14], [9, 15], [12, 13]], FOGLIA[1]).r(7, 12, 3, 3, FOGLIA[2])
  },
  zucca(t) {
    for (const [x, c] of [[4.5, 0], [11.5, 0], [8, 1]]) t.palla(x, 9.5, c ? 4 : 3.8, 5, ['#a84a18', '#d86a20', '#f28c34', '#ffb868'])
    t.r(7, 2, 2, 3, FOGLIA[1]).r(9, 2, 3, 1, FOGLIA[3])
  },
  mela(t) {
    t.palla(6, 9, 4.4, 5, ['#8c1f2c', '#c8323a', '#e6574c', '#ff9a86']).palla(10, 9, 4.2, 5, ['#8c1f2c', '#c8323a', '#dc4a44']).r(4, 7, 2, 2, '#ffc4b4')
    t.l(8, 5, 9, 1, LEGNO[1]).r(10, 2, 3, 2, FOGLIA[3])
  },
  lana(t) {
    for (const [x, y, r] of [[5, 9, 4], [11, 9, 4], [8, 6, 4.4], [8, 11, 3.6]]) t.palla(x, y, r, r, ['#c4b6a4', '#e2d8c8', '#f6f0e2', '#ffffff'])
    t.l(4, 10, 7, 8, '#c4b6a4').l(9, 11, 12, 9, '#c4b6a4').l(6, 5, 9, 4, '#c4b6a4')
  },
  latte(t) {
    t.r(4, 6, 8, 8, FERRO[2]).r(4, 6, 2, 8, FERRO[4]).r(10, 6, 2, 8, FERRO[1]).r(5, 3, 6, 3, FERRO[2]).r(5, 3, 1, 3, FERRO[4]).r(4, 2, 8, 2, FERRO[3]).r(4, 9, 8, 3, '#fffaf0').r(4, 13, 8, 1, FERRO[0]).l(2, 6, 2, 9, FERRO[1]).l(13, 6, 13, 9, FERRO[1])
  },
  fieno(t) {
    t.r(2, 4, 12, 10, PAGLIA[2]).r(2, 4, 12, 2, PAGLIA[4]).r(2, 13, 12, 1, PAGLIA[0]).r(5, 4, 1, 10, '#b8453a').r(10, 4, 1, 10, '#b8453a')
    for (const [x, y] of [[3, 8], [7, 7], [8, 11], [12, 9], [3, 11]]) t.l(x, y, x + 1, y + 1, PAGLIA[1])
    t.l(4, 3, 3, 1, PAGLIA[3]).l(9, 3, 10, 1, PAGLIA[3])
  },
  becchime(t) {
    t.palla(8, 11, 6.4, 4, LEGNO).palla(8, 9, 6, 2.8, PAGLIA)
    for (const [x, y] of [[4, 9], [7, 8], [10, 9], [9, 10], [6, 10]]) t.p(x, y, PAGLIA[4]).p(x + 1, y, PAGLIA[1])
    t.p(3, 4, PAGLIA[3]).p(7, 3, PAGLIA[2]).p(11, 5, PAGLIA[3])
  },
  concime(t) {
    t.palla(8, 11, 6.6, 3.6, ['#3f2a20', '#5e3f2c', '#7a5438', '#94694a']).palla(7.5, 7, 3.8, 3.4, ['#5e3f2c', '#7a5438', '#94694a']).l(8, 5, 11, 1, FOGLIA[3], 2).l(8, 5, 5, 2, FOGLIA[4])
  },
  alberello(t) { t.r(7, 9, 2, 5, LEGNO[2]).palla(8, 6, 5.4, 5, ['#2f6e46', '#4a9450', '#78b85c', '#b0da74']).r(4, 13, 8, 2, LEGNO[1]) }
}
// I semi: un sacchetto chiaro con la pianta disegnata sopra.
export const sacchetto = (frutto) => {
  const t = griglia(18, 18, 9, 9)
  t.palla(9, 11, 6.6, 6, INTONACO).r(5, 3, 8, 3, INTONACO[3]).r(5, 5, 8, 1, '#b8453a').r(4, 2, 10, 1, INTONACO[4])
  t.contorno()
  if (frutto) {
    const f = griglia(16, 16, 8, 8)
    frutto(f)
    // la figura a meta' misura, un pixel ogni due
    for (let y = 0; y < 16; y += 2) for (let x = 0; x < 16; x += 2) {
      const c = f.c(x, y) || f.c(x + 1, y) || f.c(x, y + 1) || f.c(x + 1, y + 1)
      if (c) t.p(5 + x / 2, 7 + y / 2, c)
    }
  }
  return t
}
export const ATTREZZI = {
  ascia(t) { manico(t, 12, 13, 6, 3); t.poli([[6, 1], [8, 6], [3, 10], [1, 4]], FERRO[2]).l(2, 4, 3, 9, FERRO[4]).l(6, 2, 7, 5, FERRO[0]) },
  piccone(t) { manico(t, 11, 14, 7, 4); t.l(1, 6, 6, 2, FERRO[2], 2).l(7, 2, 13, 4, FERRO[2], 2).l(1, 6, 6, 2, FERRO[4]).l(7, 2, 13, 4, FERRO[3]) },
  acqua(t) {
    t.r(6, 6, 7, 8, '#4a93c4').r(6, 6, 2, 8, '#9bdcf0').r(11, 6, 2, 8, '#2d6796').r(6, 6, 7, 1, '#cdf4fb').r(6, 13, 7, 1, '#2d6796')
    t.l(6, 11, 2, 6, '#4a93c4', 2).r(0, 4, 4, 2, '#9bdcf0').l(7, 4, 11, 4, FERRO[1]).l(12, 5, 14, 8, FERRO[1]).l(14, 9, 13, 11, FERRO[1])
  },
  cesto(t) {
    for (let a = 0; a <= 16; a++) t.p(Math.round(7.5 + Math.cos((a / 16) * Math.PI) * 5), Math.round(7 - Math.sin((a / 16) * Math.PI) * 5), LEGNO[3])
    for (let y = 7; y < 14; y++) for (let x = 2 + (y > 10 ? 1 : 0); x < 14 - (y > 10 ? 1 : 0); x++) t.p(x, y, y === 7 ? ASSE[4] : ASSE[((x >> 1) + (y >> 1)) % 2 ? 3 : 1])
  },
  zappa(t) { manico(t, 12, 14, 6, 3); t.poli([[7, 1], [8, 4], [4, 7], [2, 11], [0, 9], [2, 4]], FERRO[2]).l(1, 9, 2, 10, FERRO[4]).l(6, 2, 2, 5, FERRO[3]) },
  mano(t) {
    t.testo(2, 0, ['...##.......', '..#ff#......', '..#ff#......', '..#ff#......', '..#ff###....', '..#ff#ff##..', '..#ff#ff#f#.', '.##ff#ff#ff#', '#f#ffffffff#', '#ffffffffff#', '.#fffffffff#', '.#ffffffffs#', '..#fffffss#.', '..#ffffsss#.', '...#ssss##..', '....####....'], { '#': '#5a2a22', f: '#ffd2a0', s: '#e0a070' })
    t.gia = true
  },
  martello(t) { manico(t, 12, 14, 6, 6); t.poli([[2, 6], [8, 0], [11, 3], [5, 9]], FERRO[2]).l(2, 6, 7, 1, FERRO[4]).l(5, 8, 10, 3, FERRO[0]) },
  moneta(t) { t.palla(8, 8, 6.4, 6.4, ['#c28a2c', '#e3b04a', '#f3cd78', '#ffe9a8']).r(7, 5, 2, 6, '#c28a2c') },
  forbici(t) {
    t.l(4, 14, 11, 2, FERRO[3], 2).l(11, 14, 4, 2, FERRO[2], 2)
    for (const x of [3.5, 11.5]) t.palla(x, 13, 2.8, 2.6, ['#b8453a', '#e0684a']).palla(x, 13, 1.1, 1, ['#fffaf0'])
  },
  sacca(t) {
    t.palla(8, 10, 6.4, 5.2, ['#7a451f', '#a2652c', '#c5873f', '#dea55a']).poli([[2, 6], [14, 6], [12, 10], [4, 10]], '#a2652c').r(3, 6, 10, 1, '#f2c882').r(7, 9, 2, 3, ORO[3])
    for (let a = 0; a <= 12; a++) t.p(8 + Math.cos((a / 12) * Math.PI) * 5, 5 - Math.sin((a / 12) * Math.PI) * 4, LEGNO[1])
  },
  secchio(t) {
    t.poli([[3, 6], [13, 6], [12, 14], [4, 14]], FERRO[2]).r(3, 6, 10, 2, '#fffaf0').l(4, 8, 5, 13, FERRO[4]).r(4, 13, 8, 1, FERRO[0])
    for (let a = 0; a <= 12; a++) t.p(8 + Math.cos((a / 12) * Math.PI) * 5, 6 - Math.sin((a / 12) * Math.PI) * 4, FERRO[0])
  },
  stella(t) { t.poli([[8, 1], [10, 6], [15, 6], [11, 9], [13, 14], [8, 11], [3, 14], [5, 9], [1, 6], [6, 6]], ORO[3]).l(8, 2, 6, 7, ORO[4]).l(11, 9, 12, 13, ORO[1]).l(8, 11, 12, 13, ORO[2]) },
  lettera(t) { t.r(1, 4, 14, 9, '#fff6dc').r(1, 12, 14, 1, '#d9c39a').l(1, 4, 7, 9, '#b08a66').l(14, 4, 8, 9, '#b08a66').palla(8, 9, 2.2, 2.2, ['#b8453a', '#e0684a']) },
  cartello(t) { t.r(7, 9, 2, 6, LEGNO[2]).r(2, 2, 12, 8, '#fff6dc').r(2, 8, 12, 2, '#d9c39a').r(4, 4, 8, 1, '#cf6552').r(4, 6, 5, 1, '#cf6552') }
}
export const PIANTE = {
  rapa(t, s) {
    if (s === 3) {
      t.palla(8, 17, 4.2, 3.6, ['#a03a78', '#cf5a98', '#ef8dbb', '#ffd9e8', '#ffffff'])
      t.r(5, 18, 6, 1, '#f7e3ea')
    }
    // foglie larghe che si aprono a ventaglio
    const alto = [3, 5, 7, 7][s]
    const y = s === 3 ? 14 : 18
    for (const [a, n] of [[-1.05, 1], [1.05, 1], [-0.55, 2], [0.55, 2], [0, 3]]) for (let j = 0; j < alto; j++) {
      const x = 7.5 + a * j * 0.95
      const l = j > alto * 0.35 && s ? 2 : 1
      t.r(x, y - j + (j > alto - 2 && a ? 1 : 0), l, l, FOGLIA[n]).p(x, y - j, FOGLIA[Math.min(4, n + 1)])
    }
  },
  grano(t, s) {
    const alto = [3, 7, 11, 14][s]
    for (const [x, d, k] of [[3, -1, 0], [6, 0, 1], [9, 0, 2], [12, 1, 3], [7, 1, 4]]) {
      const h = alto - (k % 2) * 2
      const piede = 18 - (k === 4 ? 0 : k % 2)
      for (let j = 0; j < h; j++) t.p(x + (d * j) / 9, piede - j, s === 3 ? PAGLIA[j < 4 ? 1 : 2] : FOGLIA[2 + (j > h / 2 ? 1 : 0)])
      if (s === 3) for (let j = 0; j < 5; j++) {
        const y = piede - h + 1 - j + 2
        const q = x + (d * h) / 9
        t.p(q, y, PAGLIA[4]).p(q - 1, y, PAGLIA[j % 2 ? 3 : 2]).p(q + 1, y, PAGLIA[j % 2 ? 2 : 3])
      } else if (s) t.p(x - 1, piede - h / 2, FOGLIA[3]).p(x + 1, piede - h / 2 - 2, FOGLIA[4])
    }
  },
  carota(t, s) {
    const alto = [3, 6, 8, 8][s]
    for (const [x, d, n] of [[8, -0.5, 1], [8, 0.5, 2], [8, -0.15, 3], [8, 0.2, 2]]) for (let j = 0; j < alto; j++) {
      const y = (s === 3 ? 14 : 18) - j
      t.p(x + d * j, y, FOGLIA[n]).p(x + d * j + (j % 2 ? 1 : -1), y, FOGLIA[n + 1])
    }
    if (s === 3) t.palla(8, 17, 3.2, 3.4, ['#c85a1c', '#ef7d2c', '#ffa552']).r(6, 18, 4, 1, '#c85a1c')
  },
  patata(t, s) {
    const r = [2, 3.4, 4.8, 5.2][s]
    t.palla(8, 18 - r, r, r * 0.8, [FOGLIA[0], FOGLIA[1], FOGLIA[2], FOGLIA[3]], 0.35, 5)
    if (s > 1) for (const [x, y] of [[5, 12], [9, 10], [11, 14]]) t.r(x, y, 2, 2, '#f6f0ff').p(x, y, '#f5cc55')
    if (s === 3) for (const [x, y] of [[4, 18], [11, 18]]) t.palla(x, y, 2.6, 2, ['#c08c54', '#dcae74', '#f2cf9c'])
  },
  mais(t, s) {
    const alto = [4, 9, 15, 18][s]
    for (let j = 0; j < alto; j++) t.r(7, 18 - j, 2, 1, FOGLIA[j % 5 === 4 ? 1 : 2])
    for (let j = 3; j < alto - 1; j += 4) {
      const v = j % 8 === 3 ? 1 : -1
      t.l(8, 18 - j, 8 + v * 3, 15 - j, FOGLIA[3]).l(8 + v * 3, 15 - j, 8 + v * 5, 17 - j, FOGLIA[1])
    }
    if (s > 1) t.l(8, 18 - alto, 7, 16 - alto, PAGLIA[2]).p(9, 17 - alto, PAGLIA[3])
    if (s === 3) t.palla(11, 10, 2, 3.4, ORO).palla(5, 13, 2, 3.2, ORO).p(11, 6, PAGLIA[1]).p(5, 9, PAGLIA[1])
  },
  zucca(t, s) {
    const r = [2.4, 4, 6, 6.6][s]
    t.palla(8, 17.5 - r * 0.45, r, r * 0.5, [FOGLIA[1], FOGLIA[2], FOGLIA[3]], 0.4, 9)
    if (s === 2) t.r(5, 14, 2, 2, ORO[3]).r(10, 15, 2, 2, ORO[3])
    if (s === 3) {
      for (const x of [5, 11, 8]) t.palla(x, 14.5, 3.6, 4.4, ['#a84a18', '#d86a20', '#f28c34', '#ffb868'])
      t.r(7, 9, 2, 2, FOGLIA[1])
    }
  },
  fieno(t, s) {
    const alto = [3, 5, 8, 10][s]
    for (let x = 2; x < 15; x += 2) for (let j = 0; j < alto - (x % 3); j++) t.p(x + Math.round(j * (x % 4 ? 0.15 : -0.15)), 18 - j, FOGLIA[j > alto * 0.6 ? 3 : 2])
    if (s === 3) for (const [x, y] of [[3, 8], [7, 9], [11, 8], [14, 10]]) t.r(x - 1, y, 2, 2, '#b07ad0').p(x - 1, y, '#dcb4f0')
  }
}
