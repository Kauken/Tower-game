// Il pennello a pixel. Un disegno e' una griglia di colori: si dipinge un
// quadratino alla volta e alla fine diventa un'immagine. Una cella del gioco e'
// 16 pixel; il mondo si misura in unita' (una cella = 48), quindi 1 pixel = 3.

export const PX = 3

export const semina = (s) => {
  let a = s * 7919 + 13
  return () => {
    a = (a * 1664525 + 1013904223) >>> 0
    return ((a >>> 8) & 0xffff) / 65536
  }
}
export const rumore = (x, y = 0) => {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

const lette = new Map()
const rgba = (c) => {
  let v = lette.get(c)
  if (!v) {
    const n = parseInt(c.slice(1, 7), 16)
    v = [n >> 16, (n >> 8) & 255, n & 255, c.length > 7 ? parseInt(c.slice(7), 16) : 255]
    lette.set(c, v)
  }
  return v
}
const esa = (r, g, b) => '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('')
export const mischia = (a, b, k) => {
  const p = rgba(a)
  const q = rgba(b)
  return esa(p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k)
}

// Una griglia larga w e alta h; (ox, oy) e' il punto che tocca terra.
export function griglia(w, h, ox = w / 2, oy = h) {
  const d = new Array(w * h).fill(null)
  const T = { w, h, d, ox, oy }
  T.c = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? null : d[y * w + x])
  T.p = (x, y, col) => {
    x = Math.round(x)
    y = Math.round(y)
    if (x >= 0 && y >= 0 && x < w && y < h) d[y * w + x] = col
    return T
  }
  T.r = (x, y, a, b, col) => {
    for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) T.p(x + i, y + j, col)
    return T
  }
  T.l = (x0, y0, x1, y1, col, s = 1) => {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1)
    for (let k = 0; k <= n; k++) T.r(Math.round(x0 + ((x1 - x0) * k) / n), Math.round(y0 + ((y1 - y0) * k) / n), s, s, col)
    return T
  }
  T.poli = (punti, col) => {
    const ys = punti.map((q) => q[1])
    for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
      const tagli = []
      punti.forEach((a, i) => {
        const b = punti[(i + 1) % punti.length]
        if (a[1] <= y + 0.5 !== b[1] <= y + 0.5) tagli.push(a[0] + ((y + 0.5 - a[1]) / (b[1] - a[1])) * (b[0] - a[0]))
      })
      tagli.sort((a, b) => a - b)
      for (let k = 0; k + 1 < tagli.length; k += 2) for (let x = Math.round(tagli[k]); x < Math.round(tagli[k + 1]); x++) T.p(x, y, typeof col === 'function' ? col(x, y) : col)
    }
    return T
  }
  // Un corpo tondo illuminato da sinistra in alto. tinte: dallo scuro al chiaro.
  T.palla = (cx, cy, rx, ry, tinte, ruvido = 0, seme = 1) => {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const u = (x + 0.5 - cx) / rx
      const v = (y + 0.5 - cy) / ry
      const q = u * u + v * v
      if (q > 1) continue
      const luce = -u * 0.5 - v * 0.72 + Math.sqrt(1 - q) * 0.45 + (rumore(x + seme * 31, y + seme * 17) - 0.5) * ruvido
      T.p(x, y, tinte[Math.max(0, Math.min(tinte.length - 1, Math.floor(((luce + 0.75) / 1.6) * tinte.length)))])
    }
    return T
  }
  T.testo = (x, y, righe, tinte) => {
    righe.forEach((r, j) => [...r].forEach((k, i) => tinte[k] && T.p(x + i, y + j, tinte[k])))
    return T
  }
  // Contorno di un pixel tutto attorno, della tinta vicina ma quasi nera.
  T.contorno = (col) => {
    const nuovi = []
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!T.c(x, y)) {
      const v = T.c(x, y - 1) || T.c(x - 1, y) || T.c(x + 1, y) || T.c(x, y + 1)
      if (v) nuovi.push([y * w + x, col || mischia(v, '#2b1328', 0.72)])
    }
    for (const [i, k] of nuovi) d[i] = k
    return T
  }
  T.ombra = (rx, ry, cx = ox, cy = oy - 1) => {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      if (((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1 && !T.c(x, y)) T.p(x, y, '#1d3a3c66')
    }
    return T
  }
  T.incolla = (altra, x, y) => {
    altra.d.forEach((c, i) => c && T.p(x + (i % altra.w), y + Math.floor(i / altra.w), c))
    return T
  }
  T.immagine = () => {
    const c = document.createElement('canvas')
    c.width = w
    c.height = h
    const g = c.getContext('2d')
    const m = g.createImageData(w, h)
    d.forEach((k, i) => k && m.data.set(rgba(k), i * 4))
    g.putImageData(m, 0, 0)
    return c
  }
  T.fine = () => ({ c: T.immagine(), w: w * PX, h: h * PX, ox: ox * PX, oy: oy * PX })
  return T
}

// Copia un disegno appoggiandolo alla griglia dei pixel, cosi' non si sfoca.
const a3 = (v) => Math.round(v / PX) * PX
export const copia = (g, s, x, y) => g.drawImage(s.c, a3(x - s.ox), a3(y - s.oy), s.w, s.h)
// Fuori dal mondo, sullo schermo, a qualsiasi grandezza.
export const copiaSchermo = (g, s, x, y, k) => {
  g.imageSmoothingEnabled = false
  g.drawImage(s.c, Math.round(x - s.ox * k), Math.round(y - s.oy * k), Math.round(s.w * k), Math.round(s.h * k))
}
