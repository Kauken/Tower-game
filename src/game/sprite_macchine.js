// Le macchine del vapore e dei cristalli, i mezzi, gli abbellimenti.
// Stesse regole di sprite.js: griglia 48x60, piedi a (24, 54), luce da sinistra.

import { griglia, rumore } from './pixel.js'
import { LEGNO, ASSE, PAGLIA, TEGOLA, ARDESIA, VERDE, SASSO, FERRO, COCCIO, MATTONE, INTONACO, ORO, RAME, TELA, LUCE, FOGLIA, pietra, parete, pietre, tetto, finestra, porta } from './tinte.js'

const X = 24
const PRUGNA = ['#3a2440', '#573558', '#7a4c74', '#a06e92', '#c99ab4']
const mattoni = (t, x, y, w, h) => {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const fila = Math.floor(j / 3)
    const q = (i + (fila % 2) * 3) % 6
    t.p(x + i, y + j, MATTONE[j % 3 === 2 || q === 0 ? 1 : i < w * 0.3 ? 3 : i > w * 0.75 ? 1 : 2 + (rumore(Math.floor((i + (fila % 2) * 3) / 6), fila + x) > 0.6 ? 1 : 0)])
  }
}
// Un cilindro in piedi: chiaro a sinistra, scuro a destra, con le fasce.
const botte = (t, x, y, w, h, c, fasce = []) => {
  for (let i = 0; i < w; i++) {
    const q = i / (w - 1)
    t.r(x + i, y, 1, h, c[q < 0.12 ? 2 : q < 0.34 ? 4 : q < 0.6 ? 3 : q < 0.84 ? 2 : 1])
  }
  for (const f of fasce) for (let i = 0; i < w; i++) t.p(x + i, y + f, i % 3 ? c[1] : c[4])
}

export const EDIFICI = {
  trivella(t) {
    t.l(17, 53, 23, 27, LEGNO[1], 2).l(30, 53, 24, 27, LEGNO[1], 2).l(17, 53, 23, 27, LEGNO[3]).l(30, 53, 24, 27, LEGNO[2])
    t.r(19, 44, 11, 1, LEGNO[3]).r(20, 36, 8, 1, LEGNO[3])
    botte(t, 19, 45, 10, 5, RAME, [2])
    t.r(23, 30, 2, 15, FERRO[1]).r(23, 30, 1, 15, FERRO[3])
    t.poli([[20, 50], [28, 50], [24, 56]], FERRO[1]).l(20, 50, 27, 50, FERRO[4]).l(21, 51, 26, 52, FERRO[3]).l(22, 53, 25, 53, FERRO[3])
    t.r(21, 25, 6, 3, RAME[2]).r(21, 25, 6, 1, RAME[4])
    return [9, 3]
  },
  fonderia(t) {
    mattoni(t, 30, 12, 7, 26)
    t.r(29, 10, 9, 2, SASSO[3]).r(29, 12, 9, 1, SASSO[1])
    for (let j = 0; j < 26; j++) {
      const m = 10 + Math.round(j * 0.28)
      mattoni(t, 23 - m, 26 + j, m * 2, 1)
      for (let i = 0; i < m * 2; i++) if (j % 3 === 2 || (i + Math.floor(j / 3) * 3) % 6 === 0) t.p(23 - m + i, 26 + j, MATTONE[1])
      else t.p(23 - m + i, 26 + j, MATTONE[i < m * 0.5 ? 3 : i > m * 1.6 ? 1 : 2])
    }
    t.r(12, 25, 22, 2, SASSO[3]).r(12, 27, 22, 1, SASSO[0]).r(7, 38, 33, 1, FERRO[1]).r(7, 37, 33, 1, FERRO[2])
    pietre(t, 5, 50, 37, 4)
    t.palla(21, 45, 7, 7, [SASSO[1], SASSO[2], SASSO[3], SASSO[4]]).r(14, 45, 14, 6, SASSO[2]).palla(21, 46, 5, 5, ['#2a1016']).r(16, 46, 10, 5, '#2a1016')
    // la colata
    t.r(30, 45, 9, 2, FERRO[1]).r(30, 44, 9, 1, '#ffb03a').r(38, 45, 2, 6, '#ff8a2a').r(35, 51, 8, 3, FERRO[1]).r(36, 51, 6, 1, '#ffd45c')
    return [21, 5]
  },
  caldaia(t) {
    pietre(t, 8, 48, 32, 6)
    botte(t, 30, 8, 6, 16, FERRO, [3, 12])
    t.r(29, 7, 8, 2, FERRO[3]).r(29, 9, 8, 1, FERRO[0])
    t.palla(23, 25, 13, 7, RAME)
    botte(t, 10, 25, 27, 23, RAME, [3, 19])
    t.r(16, 38, 11, 10, FERRO[1]).r(17, 39, 9, 8, '#2a1016').r(18, 43, 7, 4, '#f0642c').r(19, 44, 5, 3, '#ffb52e').r(16, 38, 11, 1, FERRO[3])
    for (const x of [19, 22]) t.r(x, 39, 1, 8, FERRO[0])
    t.palla(23, 31, 4, 4, [FERRO[1], TELA[3], TELA[4], TELA[4]]).l(23, 31, 25, 29, '#b8321f')
    t.r(36, 32, 6, 2, RAME[3]).r(40, 34, 2, 15, RAME[2]).r(40, 34, 1, 15, RAME[4])
    return [20, 5]
  },
  officina(t) {
    pietre(t, 7, 50, 34, 4)
    parete(t, 7, 33, 34, 18, ASSE, 6)
    t.r(7, 33, 2, 18, LEGNO[2]).r(39, 33, 2, 18, LEGNO[1])
    botte(t, 34, 8, 4, 16, FERRO, [2])
    // tetto a denti di sega, col vetro sul lato in ombra
    for (const x of [5, 17, 29]) {
      t.poli([[x, 33], [x, 21], [x + 14, 33]], (a, b) => ARDESIA[(b + a) % 4 === 0 ? 1 : a < x + 4 ? 3 : 2])
      t.r(x, 21, 2, 12, LUCE[2]).r(x, 21, 1, 12, LUCE[3]).l(x, 20, x + 13, 32, ARDESIA[4])
    }
    t.r(4, 32, 40, 2, LEGNO[1])
    porta(t, 11, 41, 8, 11)
    // l'ingranaggio sul muro
    for (let k = 0; k < 8; k++) t.r(Math.round(30 + Math.cos(k * 0.785) * 7), Math.round(42 + Math.sin(k * 0.785) * 7), 2, 2, RAME[k > 0 && k < 4 ? 1 : 3])
    t.palla(31, 43, 6, 6, RAME).palla(31, 43, 2, 2, [LEGNO[0]])
    return [20, 5]
  },
  telaio(t) {
    t.r(8, 24, 3, 30, LEGNO[2]).r(8, 24, 1, 30, LEGNO[4]).r(37, 24, 3, 30, LEGNO[1]).r(37, 24, 1, 30, LEGNO[3])
    t.r(5, 52, 9, 2, LEGNO[1]).r(34, 52, 9, 2, LEGNO[1])
    t.r(6, 25, 36, 3, LEGNO[3]).r(6, 25, 36, 1, LEGNO[4]).r(11, 47, 26, 3, LEGNO[3]).r(11, 47, 26, 1, LEGNO[4])
    for (let x = 12; x < 37; x += 2) t.r(x, 28, 1, 8, TELA[3]).r(x + 1, 28, 1, 8, TELA[1])
    for (let y = 36; y < 47; y++) for (let x = 12; x < 37; x++) t.p(x, y, y % 5 === 1 ? '#7f4a5e' : (x + y) % 4 === 0 ? TELA[1] : x < 20 ? TELA[4] : TELA[3])
    t.r(11, 35, 26, 2, LEGNO[1]).r(20, 34, 8, 2, LEGNO[4])
    t.palla(15, 21, 3.5, 3.5, TELA).palla(24, 21, 3.5, 3.5, ['#5a3044', '#7f4a5e', '#a06e80', '#c99aa6']).palla(33, 21, 3.5, 3.5, TELA)
    return [19, 4]
  },
  cucina(t) {
    pietre(t, 7, 49, 34, 5)
    parete(t, 7, 33, 34, 16, INTONACO, 2)
    for (const x of [7, 23, 39]) t.r(x, 33, 2, 16, LEGNO[1])
    t.r(7, 33, 34, 2, LEGNO[1]).l(9, 47, 21, 36, LEGNO[1])
    mattoni(t, 9, 8, 8, 16)
    t.r(8, 7, 10, 2, SASSO[3])
    tetto(t, 4, 16, 40, 19, 8, PRUGNA)
    finestra(t, 28, 38, 8, 7)
    t.r(27, 46, 11, 2, LEGNO[3]).r(29, 43, 6, 3, '#c98236').r(29, 43, 6, 1, '#f3b95f')
    porta(t, 12, 41, 8, 11)
    return [20, 5]
  },
  rimessa(t) {
    parete(t, 6, 32, 36, 22, ['#4a211d', '#6b3029', '#8a4234', '#a85a42', '#c67e5c'], 7)
    t.r(6, 32, 2, 22, TELA[3]).r(40, 32, 2, 22, TELA[2]).r(6, 32, 36, 1, TELA[2])
    tetto(t, 3, 14, 42, 19, 9, ARDESIA)
    t.r(12, 37, 24, 17, '#23151d').r(11, 36, 26, 1, TELA[3]).r(11, 36, 1, 18, TELA[3]).r(36, 36, 1, 18, TELA[2])
    t.r(13, 52, 22, 2, '#3a2622')
    t.r(20, 24, 8, 6, LEGNO[1]).r(21, 25, 6, 5, PAGLIA[2]).r(21, 25, 6, 1, PAGLIA[4])
    return [21, 5]
  },
  cristalleria(t) {
    pietre(t, 7, 46, 34, 8)
    parete(t, 9, 34, 30, 13, SASSO, 3)
    for (const x of [9, 23, 37]) t.r(x, 33, 2, 14, SASSO[0]).r(x, 33, 1, 14, SASSO[3])
    // la cupola di cristallo, a facce
    t.poli([[8, 33], [14, 19], [24, 9], [24, 33]], LUCE[3]).poli([[24, 9], [34, 19], [40, 33], [24, 33]], LUCE[1])
    t.poli([[16, 33], [19, 20], [24, 9], [24, 33]], LUCE[4]).poli([[24, 9], [29, 20], [32, 33], [24, 33]], LUCE[2])
    t.l(8, 33, 14, 19, '#ffffff').l(14, 19, 24, 9, '#ffffff').r(7, 32, 35, 2, RAME[2]).r(7, 32, 35, 1, RAME[4])
    t.r(12, 37, 9, 8, '#1c2238').r(27, 37, 9, 8, '#1c2238')
    for (const x of [14, 29]) t.poli([[x, 42], [x + 2.5, 38], [x + 5, 42], [x + 2.5, 45]], LUCE[3]).p(x + 2, 40, LUCE[4])
    return [20, 5]
  },
  distilleria(t) {
    pietre(t, 6, 48, 36, 6)
    mattoni(t, 8, 41, 20, 8)
    t.r(14, 43, 7, 6, '#2a1016').r(15, 46, 5, 3, '#f0642c').r(16, 47, 3, 2, '#ffd45c')
    t.palla(18, 32, 11, 10, RAME).r(9, 39, 19, 2, RAME[1]).r(9, 39, 19, 1, RAME[4])
    t.r(15, 17, 6, 8, RAME[3]).r(15, 17, 2, 8, RAME[4]).r(20, 17, 1, 8, RAME[1]).palla(18, 16, 5, 4, RAME)
    t.l(21, 14, 32, 18, RAME[3], 2).l(32, 18, 35, 27, RAME[2], 2)
    botte(t, 29, 27, 12, 21, LEGNO, [3, 16])
    t.r(30, 28, 10, 2, '#5fb8d6').r(30, 28, 10, 1, '#c8f2fa')
    t.palla(43, 47, 4, 4, ['#5a8ab0', '#8fdcf0', '#c8fff4', '#ffffff']).r(42, 40, 3, 4, '#c8f2fa')
    return [21, 5]
  },
  // il basamento da cui parte il custode
  custode(t) {
    t.r(16, 49, 16, 5, SASSO[1]).r(16, 49, 16, 1, SASSO[3]).r(18, 46, 12, 3, SASSO[2]).r(18, 46, 12, 1, SASSO[4]).r(16, 52, 16, 2, SASSO[0])
    t.r(22, 50, 4, 1, LUCE[3]).r(21, 51, 1, 1, LUCE[2]).r(26, 51, 1, 1, LUCE[2]).p(23, 47, LUCE[3]).p(24, 47, LUCE[3])
    return [9, 3]
  },
  attracco(t) {
    pietre(t, 9, 49, 30, 5)
    for (const [a, b] of [[12, 19], [35, 28]]) t.l(a, 50, b, 16, LEGNO[1], 2).l(a, 50, b, 16, LEGNO[3])
    for (const y of [24, 32, 40]) t.r(14, y, 20, 1, LEGNO[2]).l(14, y + 7, 33, y, LEGNO[1])
    t.r(12, 14, 24, 3, LEGNO[3]).r(12, 14, 24, 1, LEGNO[4]).r(12, 17, 24, 1, LEGNO[0])
    for (let y = 18; y < 50; y += 3) t.r(22, y, 5, 1, ASSE[4])
    t.r(22, 18, 1, 32, ASSE[2]).r(26, 18, 1, 32, ASSE[2]).r(33, 4, 1, 10, FERRO[2]).poli([[34, 4], [42, 6], [34, 9]], '#b8412f')
    return [17, 5]
  },
  aiuola(t) {
    t.r(16, 47, 16, 7, SASSO[2]).r(16, 47, 16, 1, SASSO[4]).r(16, 53, 16, 1, SASSO[0]).r(18, 48, 12, 4, '#5a3524')
    for (const [x, y, c] of [[19, 43, '#f7f0e0'], [23, 41, '#c6708f'], [27, 43, '#e8b34a'], [21, 46, '#8a6fc4'], [26, 47, '#f7f0e0']]) t.r(x, y + 2, 1, 5, FOGLIA[1]).r(x - 1, y, 3, 1, c).r(x, y - 1, 1, 3, c).p(x, y, '#7a4a16').p(x + 1, y + 4, FOGLIA[2])
    return [9, 2]
  },
  lanterna(t) {
    t.r(23, 36, 2, 18, FERRO[0]).r(23, 36, 1, 18, FERRO[2]).r(21, 52, 6, 2, FERRO[0]).r(21, 52, 6, 1, FERRO[2])
    t.r(20, 28, 8, 9, FERRO[0]).r(21, 29, 6, 7, '#ffcf6a').r(22, 30, 3, 5, '#fff3c0').r(24, 29, 1, 7, FERRO[1]).r(19, 27, 10, 1, FERRO[2]).r(22, 25, 4, 2, FERRO[1])
    return [5, 2]
  },
  fontana(t) {
    t.palla(24, 48, 9, 5, [SASSO[1], SASSO[2], SASSO[3], SASSO[4]]).palla(24, 46.5, 7, 3, ['#3d83b8', '#5aa6d2', '#8fd0e8'])
    t.r(23, 36, 3, 11, SASSO[2]).r(23, 36, 1, 11, SASSO[4]).palla(24.5, 36, 5, 2.4, SASSO).r(21, 35, 7, 1, '#a4e0f0')
    return [10, 3]
  }
}

export const PIANTE = {
  lino(t, s) {
    const alto = [3, 7, 11, 13][s]
    for (const [x, d] of [[3, -1.4], [5, -0.6], [8, 0], [10, 0.7], [12, 1.5]]) for (let j = 0; j < alto - Math.abs(d); j++) {
      const q = x + (d * j) / 7
      t.p(q, 18 - j, FOGLIA[j < 3 ? 1 : 2])
      if (s && j % 3 === 1) t.p(q + (j % 2 ? 1 : -1), 18 - j, FOGLIA[3])
      if (s === 3 && j > alto - Math.abs(d) - 2) t.r(q - 1, 17 - j, 3, 1, '#6f93d8').p(q, 16 - j, '#a9c4f2').p(q, 17 - j, '#f7f0e0')
    }
  },
  fiordiluna(t, s) {
    const alto = [2, 5, 8, 9][s]
    t.r(7, 18 - alto, 1, alto + 1, FOGLIA[1]).r(8, 18 - alto, 1, alto + 1, FOGLIA[2])
    for (const [a, y] of [[-1, 17], [1, 17], [-1, 14], [1, 14]].slice(0, s * 2 || 1)) for (let j = 1; j < 4 + Math.min(1, s); j++) t.p(7.5 + a * j, y - j * 0.5, FOGLIA[j > 2 ? 3 : 2])
    if (s === 2) t.palla(8, 9, 2.4, 3, LUCE)
    if (s === 3) {
      t.poli([[2, 6], [6, 8], [8, 1], [10, 8], [14, 6], [11, 11], [5, 11]], LUCE[3]).poli([[5, 7], [8, 3], [11, 7], [8, 11]], LUCE[4])
      t.r(7, 8, 2, 2, '#ffe27a').p(2, 6, LUCE[2]).p(13, 6, LUCE[2])
    }
  }
}

const lingotto = (t, x, y) => t.poli([[x + 2, y], [x + 9, y], [x + 11, y + 5], [x, y + 5]], RAME[2]).r(x + 2, y, 7, 1, RAME[4]).r(x + 2, y + 1, 7, 1, RAME[3]).r(x, y + 4, 11, 1, RAME[1])
export const OGGETTI = {
  rame(t) {
    pietra(t, 8, 8.5, 6.4, 5.6, ['#3d4a5c', '#586a78', '#7b8f96', '#a3b5b3', '#cfdad0'], 4)
    for (const [x, y] of [[5, 6], [9, 5], [7, 10], [11, 9]]) t.r(x, y, 2, 2, RAME[2]).p(x, y, RAME[4])
  },
  lingotto(t) { lingotto(t, 4, 3); t.contorno(); lingotto(t, 1, 8) },
  nastro(t) {
    t.r(1, 5, 14, 6, '#4f4038').r(1, 5, 14, 1, LEGNO[3]).r(1, 10, 14, 1, LEGNO[1])
    for (const x of [2, 6, 10]) t.l(x, 6, x + 2, 8, ORO[3]).l(x + 2, 8, x, 9, ORO[3])
    for (const x of [2, 12]) t.r(x, 11, 2, 3, LEGNO[2])
  },
  pistone(t) {
    t.r(4, 7, 8, 7, RAME[2]).r(4, 7, 2, 7, RAME[4]).r(10, 7, 2, 7, RAME[1]).r(3, 7, 10, 1, RAME[3]).r(3, 13, 10, 1, RAME[0])
    t.r(7, 3, 2, 4, FERRO[2]).p(7, 4, FERRO[4]).r(4, 1, 8, 2, FERRO[3]).r(4, 2, 8, 1, FERRO[1])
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
  cristallo(t) {
    t.poli([[4, 13], [4, 7], [7, 1], [7, 13]], LUCE[3]).poli([[7, 13], [7, 1], [10, 6], [10, 13]], LUCE[1]).l(4, 7, 7, 1, '#ffffff')
    t.poli([[10, 14], [10, 9], [12, 6], [14, 9], [14, 14]], LUCE[2]).l(10, 9, 12, 6, LUCE[4])
  },
  lume(t) {
    t.r(6, 1, 4, 1, RAME[2]).p(5, 2, RAME[2]).p(10, 2, RAME[2]).r(4, 3, 8, 2, RAME[3]).r(4, 3, 8, 1, RAME[4])
    t.r(4, 5, 8, 7, '#26344f').poli([[5, 9], [8, 5], [11, 9], [8, 12]], LUCE[3]).r(7, 7, 2, 3, LUCE[4])
    t.r(4, 5, 1, 7, RAME[3]).r(11, 5, 1, 7, RAME[1]).r(3, 12, 10, 2, RAME[2]).r(3, 13, 10, 1, RAME[0])
  },
  fiordiluna(t) {
    t.r(7, 9, 2, 6, FOGLIA[2]).p(5, 12, FOGLIA[3]).p(6, 13, FOGLIA[3])
    t.poli([[1, 5], [6, 6], [8, 0], [10, 6], [15, 5], [11, 11], [5, 11]], LUCE[2]).poli([[4, 6], [8, 2], [12, 6], [8, 10]], LUCE[4]).r(7, 6, 2, 2, '#ffe27a')
  },
  elisir(t) {
    t.palla(8, 10, 5, 4.6, ['#2f6a94', '#45a0ac', '#86d6bf', '#c8fff4']).r(6, 3, 4, 4, '#c8f2fa').r(6, 1, 4, 2, LEGNO[3]).r(5, 6, 6, 1, '#c8f2fa').p(6, 9, '#ffffff').p(6, 10, '#ffffff').p(10, 12, '#ffe27a').p(9, 9, '#ffe27a')
  }
}

// ------------------------------------------------ nastri, mezzi, dettagli
const LATI = [[1, 0], [0, 1], [-1, 0], [0, -1]]
// Un pezzo di nastro: entra andando verso a, esce andando verso b.
function pezzo(a, b, f) {
  const t = griglia(16, 16, 8, 16)
  const [ax, ay] = LATI[a]
  const [bx, by] = LATI[b]
  // la curva gira attorno all'angolo fra il lato d'ingresso e quello d'uscita
  const px = 7.5 + (bx - ax) * 8
  const py = 7.5 + (by - ay) * 8
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    let u
    let s
    if (a === b) {
      u = ax ? y : x
      s = ax ? (ax > 0 ? x : 15 - x) : ay > 0 ? y : 15 - y
    } else {
      u = Math.hypot(x - px, y - py)
      // quanta curva e' gia' fatta: dalla parte d'ingresso verso quella d'uscita
      s = Math.abs(Math.atan2(Math.abs((x - px) * ax + (y - py) * ay), Math.abs((x - px) * bx + (y - py) * by))) * 7.6
      s = 12 - s
    }
    const m = Math.abs(u - 7.5)
    if (m > 6) continue
    const luce = u < 7.5
    let c = m > 5 ? LEGNO[0] : m > 4 ? LEGNO[luce ? 4 : 2] : '#5a4a42'
    if (m <= 4) {
      const v = (((Math.floor(s - f + m * 0.8) % 8) + 8) % 8)
      c = v === 0 ? '#c9a05a' : v === 1 ? '#8a7258' : v === 4 ? '#4c3e38' : '#5a4a42'
    }
    t.p(x, y, c)
  }
  return t.fine()
}
function mietitrice(verso, passo) {
  const t = griglia(34, 30, 17, 26)
  if (verso === 'lato') {
    // guarda a destra: rullo davanti, caldaia, ruota grande dietro
    t.r(5, 12, 18, 9, RAME[2]).r(5, 12, 18, 2, RAME[4]).r(5, 19, 18, 2, RAME[0]).r(10, 12, 1, 9, RAME[1]).r(17, 12, 1, 9, RAME[1])
    t.r(18, 4, 3, 8, FERRO[1]).r(18, 4, 1, 8, FERRO[3]).r(17, 3, 5, 2, FERRO[2])
    t.r(3, 3, 9, 2, TEGOLA[2]).r(3, 3, 9, 1, TEGOLA[4]).r(4, 5, 1, 7, LEGNO[1]).r(10, 5, 1, 7, LEGNO[1]).r(5, 9, 5, 3, LEGNO[2])
    t.palla(8, 20, 6, 6, LEGNO).palla(8, 20, 3.5, 3.5, [ASSE[3]]).palla(8, 20, 1.5, 1.5, [FERRO[1]])
    for (let k = 0; k < 4; k++) t.p(8 + Math.cos(k * 1.57 + passo * 0.8) * 4.6, 20 + Math.sin(k * 1.57 + passo * 0.8) * 4.6, ORO[3])
    t.palla(19, 23, 3, 3, LEGNO).p(19, 23, FERRO[3])
    t.palla(27, 20, 5, 5, [FERRO[0], FERRO[1], FERRO[2]])
    for (let k = 0; k < 5; k++) t.l(27, 20, 27 + Math.cos(k * 1.256 + passo * 0.6) * 5, 20 + Math.sin(k * 1.256 + passo * 0.6) * 5, ORO[k % 2 ? 2 : 4])
    t.l(22, 16, 27, 20, FERRO[2])
  } else {
    const su = verso === 'su'
    t.r(7, 15, 4, 10, LEGNO[1]).r(23, 15, 4, 10, LEGNO[0])
    for (let k = passo * 2; k < 10; k += 4) t.r(7, 15 + k, 4, 1, ORO[2]).r(23, 15 + k, 4, 1, ORO[1])
    t.palla(17, 15, 7, 7, RAME)
    if (!su) t.palla(17, 15, 4, 4, [RAME[1]]).palla(17, 15, 2, 2, [ORO[3]])
    t.r(15, 3, 4, 7, FERRO[1]).r(15, 3, 1, 7, FERRO[3]).r(14, 2, 6, 2, FERRO[2])
    if (su) t.r(10, 8, 14, 3, TEGOLA[2]).r(10, 8, 14, 1, TEGOLA[4]).r(12, 11, 10, 8, LEGNO[2]).r(12, 11, 10, 1, LEGNO[4])
    else {
      t.r(4, 21, 26, 5, FERRO[1]).r(4, 21, 26, 1, FERRO[3])
      for (let k = 0; k < 8; k++) t.r(5 + k * 3 + passo, 22, 1, 4, ORO[k % 2 ? 2 : 4])
    }
  }
  return t.contorno().ombra(13, 3, 17, 25).fine()
}
function golem(passo) {
  const t = griglia(22, 26, 11, 23)
  const g = passo ? 1 : 0
  t.r(5, 18 + g, 4, 5 - g, SASSO[1]).r(13, 18 + 1 - g, 4, 4 + g, SASSO[1]).r(5, 18 + g, 4, 1, SASSO[3]).r(13, 19 - g, 4, 1, SASSO[3])
  t.r(1, 10 + g, 4, 8, SASSO[1]).r(1, 10 + g, 2, 8, SASSO[2]).r(17, 11 - g, 4, 8, SASSO[0]).r(17, 11 - g, 2, 8, SASSO[1])
  pietra(t, 11, 12, 7.5, 7, SASSO, 2)
  t.r(7, 2, 8, 6, SASSO[2]).r(7, 2, 8, 2, SASSO[4]).r(13, 4, 2, 4, SASSO[1]).r(8, 5, 2, 1, LUCE[3]).r(12, 5, 2, 1, LUCE[3])
  t.r(10, 11, 3, 4, '#26344f').r(10, 12, 3, 2, LUCE[3]).p(11, 12, LUCE[4])
  for (const [x, y] of [[4, 9], [5, 8], [6, 8], [15, 9], [16, 10], [8, 2], [9, 1]]) t.p(x, y, VERDE[(x + y) % 2 ? 3 : 2])
  return t.contorno().ombra(8, 2.4, 11.5, 22).fine()
}
function dirigibile(v) {
  const t = griglia(60, 44, 30, 40)
  for (let y = 0; y < 26; y++) for (let x = 0; x < 52; x++) {
    const u = (x + 0.5 - 26) / 26
    const w = (y + 0.5 - 13) / 12.5
    const q = Math.abs(u) ** 2.4 + w * w
    if (q > 1) continue
    const costa = Math.abs(((u / Math.sqrt(Math.max(0.05, 1 - w * w * 0.6))) * 3.2) % 1)
    const luce = -w * 0.8 - u * 0.25
    let n = luce > 0.5 ? 4 : luce > 0 ? 3 : luce > -0.5 ? 2 : 1
    t.p(4 + x, 2 + y, (costa < 0.09 ? RAME : TELA)[Math.max(0, n - (costa < 0.09 ? 1 : 0))])
  }
  t.poli([[2, 6], [11, 13], [2, 21]], '#9c4b3c').poli([[2, 6], [9, 12], [3, 12]], '#c26a4e')
  t.r(6, 14, 48, 1, RAME[2])
  for (const x of [22, 38]) t.r(x, 27, 1, 5, LEGNO[1])
  t.r(19, 32, 23, 7, LEGNO[2]).r(19, 32, 23, 1, LEGNO[4]).r(20, 38, 21, 1, LEGNO[0]).r(19, 35, 23, 1, LEGNO[1])
  for (const x of [23, 29, 35]) t.r(x, 33, 3, 2, '#ffd98a')
  if (v) t.r(15, 31, 1, 9, FERRO[3])
  else t.r(15, 34, 1, 3, FERRO[2])
  t.r(16, 35, 3, 1, FERRO[1])
  return t.contorno().fine()
}

export function altri(S, serie) {
  S.nastro = LATI.map((_, a) => LATI.map((_, b) => ((a + 2) % 4 === b ? null : serie(8, (f) => pezzo(a, b, f)))))
  S.mietitrice = { lato: serie(2, (f) => mietitrice('lato', f)), su: serie(2, (f) => mietitrice('su', f)), giu: serie(2, (f) => mietitrice('giu', f)) }
  S.golem = serie(2, golem)
  S.dirigibile = serie(2, dirigibile)
  const segno = (f) => {
    const t = griglia(16, 16, 8, 8)
    f(t)
    return t.contorno().fine()
  }
  S.attrezzi.lente = segno((t) => {
    t.l(10, 10, 14, 14, LEGNO[2], 2).palla(6.5, 6.5, 5.6, 5.6, [FERRO[1], FERRO[2], FERRO[3]]).palla(6.5, 6.5, 4, 4, ['#8fcfe4', '#c8f2fa'])
  })
  S.attrezzi.quaderno = segno((t) => {
    t.r(2, 2, 12, 12, '#7f3b34').r(2, 2, 2, 12, '#5a2826').r(4, 2, 10, 1, '#a65a4c').r(5, 12, 9, 2, TELA[3]).r(5, 13, 9, 1, TELA[1]).r(6, 5, 6, 1, ORO[3]).r(6, 7, 4, 1, ORO[2])
  })
  S.attrezzi.sacca = segno((t) => {
    t.palla(8, 10, 5.6, 5, TELA).r(5, 3, 6, 3, TELA[2]).r(5, 5, 6, 1, '#7f4a5e').r(4, 2, 8, 1, TELA[4]).p(7, 10, PAGLIA[1]).p(9, 9, PAGLIA[1]).p(8, 12, PAGLIA[1])
  })
  // la staccionata si unisce ai lati: 1 destra, 2 sinistra, 4 sopra, 8 sotto
  S.staccionata = serie(16, (m) => {
    const t = griglia(16, 22, 8, 19)
    const asta = (x, y, w) => t.r(x, y, w, 2, ASSE[3]).r(x, y, w, 1, ASSE[4])
    if (m & 1) asta(8, 8, 8), asta(8, 13, 8)
    if (m & 2) asta(0, 8, 8), asta(0, 13, 8)
    if (m & 4) t.r(7, 0, 2, 12, ASSE[2])
    t.contorno(LEGNO[0])
    if (m & 1) for (const y of [8, 13]) t.r(15, y, 1, 1, ASSE[4]).r(15, y + 1, 1, 1, ASSE[3])
    if (m & 2) for (const y of [8, 13]) t.r(0, y, 1, 1, ASSE[4]).r(0, y + 1, 1, 1, ASSE[3])
    t.r(5, 4, 6, 15, LEGNO[0]).r(6, 4, 4, 14, LEGNO[2]).r(6, 4, 1, 14, LEGNO[4]).r(6, 3, 4, 1, LEGNO[4])
    return t.ombra(4, 1.6, 8.5, 18).fine()
  })
  S.sentiero = serie(4, (v) => {
    const t = griglia(16, 16, 8, 16)
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) t.p(x, y, rumore(x + v * 20, y) > 0.8 ? '#a9804e' : '#bb925c')
    for (const [x, y, w, h] of [[1, 1, 6, 4], [8, 2, 7, 5], [2, 6, 5, 5], [9, 8, 6, 4], [1, 12, 7, 3], [10, 13, 5, 3]]) t.r(x, y, w, h, '#8f7c68').r(x, y, w, h - 1, '#b3a48e').r(x, y, w, 1, '#d6cab2')
    return t.fine()
  })
  S.edifici.staccionata = S.staccionata[3]
  S.edifici.sentiero = S.sentiero[0]
  return S
}
