// Suoni e musica fatti al momento, senza file. La musica e' un giro di accordi
// lento con qualche nota pizzicata sopra: non si ripete mai uguale.

const SCALA = [0, 2, 4, 7, 9]
const nota = (n) => 261.63 * Math.pow(2, (SCALA[((n % 5) + 5) % 5] + 12 * Math.floor(n / 5)) / 12)
const ACCORDI = [[-5, 0, 2, 4], [-7, -2, 1, 3], [-6, -1, 2, 5], [-8, -3, 0, 2]]

export function creaSuono(scelte) {
  let ctx = null
  let uscita = null
  let rumore = null
  let prossima = 0
  let battuta = 0
  const S = { scelte }
  S.sveglia = () => {
    try {
      if (!ctx) {
        ctx = new (window.AudioContext || window.webkitAudioContext)()
        uscita = ctx.createDynamicsCompressor()
        uscita.connect(ctx.destination)
        rumore = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
        const d = rumore.getChannelData(0)
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
      }
      if (ctx.state === 'suspended') ctx.resume().catch(() => {})
    } catch (e) {
      ctx = null
    }
  }
  S.dormi = () => ctx?.suspend().catch(() => {})
  const suona = (f, s, vol, tipo = 'sine', quando = 0, f2) => {
    const t = ctx.currentTime + quando
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.type = tipo
    o.frequency.setValueAtTime(f, t)
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + s)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(vol, t + 0.008)
    g.gain.exponentialRampToValueAtTime(0.0001, t + s)
    o.connect(g).connect(uscita)
    o.start(t)
    o.stop(t + s + 0.02)
  }
  const soffio = (f, s, vol, q = 1, f2, quando = 0) => {
    const t = ctx.currentTime + quando
    const b = ctx.createBufferSource()
    b.buffer = rumore
    const l = ctx.createBiquadFilter()
    l.type = 'bandpass'
    l.Q.value = q
    l.frequency.setValueAtTime(f, t)
    if (f2) l.frequency.exponentialRampToValueAtTime(f2, t + s)
    const g = ctx.createGain()
    g.gain.setValueAtTime(vol, t)
    g.gain.exponentialRampToValueAtTime(0.0001, t + s)
    b.connect(l).connect(g).connect(uscita)
    b.start(t, Math.random() * 0.5, s + 0.02)
  }
  const V = {
    legno: () => { suona(210 + Math.random() * 30, 0.1, 0.26, 'triangle', 0, 120); soffio(1300, 0.05, 0.16) },
    pietra: () => { suona(900 + Math.random() * 180, 0.07, 0.1, 'triangle', 0, 600); soffio(3400, 0.05, 0.16, 3) },
    forbici: () => { soffio(5200, 0.05, 0.12, 4); soffio(4200, 0.05, 0.1, 4, undefined, 0.07) },
    latte: () => { soffio(1800, 0.1, 0.12, 2, 3400); suona(420, 0.08, 0.05, 'sine', 0.02, 620) },
    becca: () => suona(980 + Math.random() * 300, 0.03, 0.04, 'triangle'),
    coccode: () => [0, 0.09, 0.2].forEach((t, k) => suona(k === 2 ? 720 : 540, k === 2 ? 0.14 : 0.05, 0.035, 'triangle', t, k === 2 ? 520 : 600)),
    cade: () => { suona(160, 0.28, 0.24, 'triangle', 0, 65); soffio(700, 0.25, 0.14, 0.7, 260) },
    zappa: () => { soffio(480, 0.12, 0.28, 1, 240) },
    semina: (n) => suona(nota(3 + (n % 5)), 0.09, 0.07, 'sine', 0, nota(5 + (n % 5))),
    acqua: () => { suona(620 + Math.random() * 500, 0.11, 0.07, 'sine', 0, 1500); soffio(3000, 0.12, 0.04, 1) },
    raccolto: (n) => { const f = nota(3 + (n % 15)); suona(f, 0.24, 0.15, 'triangle'); suona(f * 2, 0.16, 0.05) },
    passata: () => [5, 7, 9, 12].forEach((n, k) => suona(nota(n), 0.4, 0.12, 'triangle', k * 0.06)),
    preso: () => suona(1250, 0.05, 0.025),
    servi: () => { suona(nota(4), 0.13, 0.12, 'triangle'); suona(nota(7), 0.2, 0.12, 'triangle', 0.07) },
    costruito: () => { V.cade(); [2, 4, 7].forEach((n, k) => suona(nota(n), 0.35, 0.13, 'triangle', 0.1 + k * 0.08)) },
    tocco: () => suona(700, 0.05, 0.06, 'sine', 0, 950),
    no: () => suona(230, 0.14, 0.1, 'triangle', 0, 180),
    traguardo: () => [0, 2, 4, 5, 7, 9].forEach((n, k) => { suona(nota(n + 3), 0.7, 0.13, 'triangle', k * 0.09); suona(nota(n + 8), 0.5, 0.05, 'sine', k * 0.09) }),
    monete: () => [9, 12].forEach((n, k) => suona(nota(n), 0.16, 0.07, 'triangle', k * 0.07)),
    parte: () => { suona(140, 0.3, 0.12, 'triangle', 0, 210); soffio(500, 0.3, 0.06, 0.8, 900) },
    era: () => [-5, 0, 2, 4, 5, 7, 9, 10, 12, 14].forEach((n, k) => { suona(nota(n), 1.9, 0.12, 'triangle', k * 0.16); suona(nota(n + 5), 1.6, 0.05, 'sine', k * 0.16 + 0.04) })
  }
  S.fai = (nome, n = 0) => {
    if (ctx && ctx.state === 'running' && S.scelte.effetti) V[nome](n)
  }
  // Chiamata a ogni fotogramma: mette in fila le note un attimo prima.
  S.musica = () => {
    if (!ctx || ctx.state !== 'running' || !S.scelte.musica) return
    if (prossima < ctx.currentTime) prossima = ctx.currentTime + 0.1
    if (prossima > ctx.currentTime + 0.4) return
    const quando = prossima - ctx.currentTime
    const passo = battuta % 8
    const accordo = ACCORDI[((battuta / 8) | 0) % 4]
    if (passo === 0) for (const n of accordo) {
      const t = prossima
      const o = ctx.createOscillator()
      const g = ctx.createGain()
      o.type = 'sine'
      o.frequency.value = nota(n)
      g.gain.setValueAtTime(0.0001, t)
      g.gain.linearRampToValueAtTime(0.022, t + 1.4)
      g.gain.linearRampToValueAtTime(0.0001, t + 5)
      o.connect(g).connect(uscita)
      o.start(t)
      o.stop(t + 5.1)
    }
    if (Math.random() < (passo % 2 ? 0.3 : 0.62)) suona(nota(accordo[(Math.random() * 4) | 0] + 5), 1.2, 0.034, 'triangle', quando)
    if (Math.random() < 0.05) for (let k = 0; k < 3; k++) suona(2300 + Math.random() * 1400, 0.08, 0.012, 'sine', quando + k * 0.11, 2900)
    battuta++
    prossima += 0.52
  }
  return S
}
