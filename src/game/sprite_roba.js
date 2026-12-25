// La roba, gli attrezzi e le piante: disegni piccoli, 16x16.

import { griglia } from './pixel.js'
import { LEGNO, ASSE, PAGLIA, FERRO, INTONACO, ORO, RAME, TELA, FOGLIA, pietra } from './tinte.js'

const lingotto = (t, x, y) => t.poli([[x + 2, y], [x + 9, y], [x + 11, y + 5], [x, y + 5]], RAME[2]).r(x + 2, y, 7, 1, RAME[4]).r(x + 2, y + 1, 7, 1, RAME[3]).r(x, y + 4, 11, 1, RAME[1])
const manico = (t, x0, y0, x1, y1) => t.l(x0, y0, x1, y1, LEGNO[2], 2).l(x0, y0, x1, y1, LEGNO[4])
const dente = (t, cx, cy, r, n, c) => {
  for (let k = 0; k < n; k++) t.r(Math.round(cx - 1 + Math.cos((k * 6.283) / n) * r), Math.round(cy - 1 + Math.sin((k * 6.283) / n) * r), 2, 2, c[k > 0 && k < n / 2 ? 1 : 3])
  return t.palla(cx, cy, r - 0.6, r - 0.6, [c[1], c[2], c[3], c[4]]).r(cx - 1, cy - 1, 2, 2, '#33413f')
}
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
  legno(t) {
    const tr = (x, y) => t.r(x, y, 10, 5, LEGNO[2]).r(x, y, 10, 1, LEGNO[4]).r(x, y + 4, 10, 1, LEGNO[0]).r(x + 2, y + 2, 4, 1, LEGNO[1]).r(x + 9, y, 3, 5, ASSE[4]).r(x + 10, y + 1, 1, 3, ASSE[2])
    tr(4, 3)
    t.contorno()
    tr(1, 8)
  },
  asse(t) {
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
  pane(t) {
    t.palla(8, 9, 6.8, 4.4, ['#8a4818', '#b8692a', '#dd9340', '#f3b95f', '#ffdf96'])
    for (const x of [4, 7, 10]) t.l(x, 9, x + 2, 6, '#fff0c0')
  },
  rame(t) {
    pietra(t, 8, 8.5, 6.4, 5.6, ['#3d4a5c', '#586a78', '#7b8f96', '#a3b5b3', '#cfdad0'], 4)
    for (const [x, y] of [[5, 6], [9, 5], [7, 10], [11, 9]]) t.r(x, y, 2, 2, RAME[2]).p(x, y, RAME[4])
  },
  lino(t) {
    for (const d of [-4, -1.5, 1.5, 4]) t.l(8, 14, 8 + d, 5, FOGLIA[2]).l(8, 13, 8 + d * 0.8, 7, FOGLIA[1])
    for (const [x, y] of [[4, 4], [7, 2], [10, 3], [12, 5]]) t.r(x - 1, y, 3, 1, '#6f93d8').r(x, y - 1, 1, 3, '#a9c4f2').p(x, y, '#f7f0e0')
    t.r(6, 10, 4, 2, PAGLIA[3])
  },
  tela(t) {
    t.r(2, 4, 12, 9, TELA[3]).r(2, 4, 12, 1, TELA[4]).r(2, 12, 12, 1, TELA[1]).r(12, 4, 2, 9, TELA[2])
    t.r(2, 7, 12, 1, '#7f4a5e').r(2, 9, 12, 1, '#a06e80').palla(3, 8.5, 2, 4.5, TELA).p(3, 8, TELA[0])
  },
  torta(t) {
    t.palla(8, 11, 6.6, 3.4, ['#8a4818', '#b8692a', '#dd9340']).r(2, 7, 12, 4, '#c98236').r(2, 7, 2, 4, '#f3b95f')
    t.palla(8, 7, 6.4, 2.8, ['#e8b34a', '#f6cf6a', '#ffe8a0']).p(5, 7, '#b8412f').p(8, 6, '#b8412f').p(11, 7, '#b8412f').r(4, 9, 1, 2, '#ffe8a0').r(9, 9, 1, 3, '#ffe8a0')
  },
  lingotto(t) { lingotto(t, 4, 3); t.contorno(); lingotto(t, 1, 8) },
  ingranaggio(t) { dente(t, 8, 8, 5.8, 8, FERRO) },
  mobile(t) {
    // una poltrona
    t.r(3, 2, 10, 8, '#5b8fb9').r(3, 2, 10, 2, '#86b3d3').r(1, 7, 3, 6, '#5b8fb9').r(12, 7, 3, 6, '#3f6d96').r(1, 7, 3, 1, '#86b3d3').r(12, 7, 3, 1, '#86b3d3')
    t.r(4, 9, 8, 3, '#86b3d3').r(4, 12, 8, 1, '#3f6d96').r(2, 13, 2, 2, LEGNO[2]).r(12, 13, 2, 2, LEGNO[1])
  },
  motore(t) {
    t.r(3, 6, 10, 7, '#cf6552').r(3, 6, 10, 2, '#e58a72').r(3, 11, 10, 2, '#a8483c').r(4, 3, 2, 3, FERRO[2]).r(8, 3, 2, 3, FERRO[2]).r(3, 2, 4, 2, FERRO[3]).r(7, 2, 4, 2, FERRO[3])
    t.r(13, 8, 2, 3, FERRO[1]).r(3, 13, 3, 2, FERRO[0]).r(10, 13, 3, 2, FERRO[0])
    t.palla(8, 10, 2.4, 2.4, [FERRO[1], FERRO[2], FERRO[4]])
  }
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
  alberello(t) {
    t.r(7, 9, 2, 6, LEGNO[2]).palla(8, 6, 5.4, 5, ['#4c8f4e', '#5da35a', '#5da35a', '#79b969'])
  },
  nastro(t) {
    t.r(1, 4, 14, 8, '#d5d8e0').r(1, 4, 14, 1, '#7f869c').r(1, 11, 14, 1, '#7f869c')
    for (const x of [3, 8]) t.l(x, 5, x + 2, 7, '#7f869c', 2).l(x + 2, 8, x, 9, '#7f869c', 2)
  },
  moneta(t) { t.palla(8, 8, 6.4, 6.4, ['#c28a2c', '#e3b04a', '#f3cd78', '#ffe9a8']).r(7, 5, 2, 6, '#c28a2c') },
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
  lino(t, s) {
    const alto = [3, 7, 11, 13][s]
    for (const [x, d] of [[3, -1.4], [5, -0.6], [8, 0], [10, 0.7], [12, 1.5]]) for (let j = 0; j < alto - Math.abs(d); j++) {
      const q = x + (d * j) / 7
      t.p(q, 18 - j, FOGLIA[j < 3 ? 1 : 2])
      if (s && j % 3 === 1) t.p(q + (j % 2 ? 1 : -1), 18 - j, FOGLIA[3])
      if (s === 3 && j > alto - Math.abs(d) - 2) t.r(q - 1, 17 - j, 3, 1, '#6f93d8').p(q, 16 - j, '#a9c4f2').p(q, 17 - j, '#f7f0e0')
    }
  }
}
