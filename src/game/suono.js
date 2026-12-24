// I suoni sono sintetizzati sul momento: niente file da scaricare. Ognuno ha
// una pausa minima, se no cento frecce al secondo diventano un ronzio.

const PAUSE = { tiro: 0.09, fuoco: 0.12, morte: 0.06, fulmine: 0.1, gelo: 0.25, botto: 0.12, martello: 0.15, torre: 0.12, crollo: 0.1 }

export function creaSuono() {
  let ctx = null
  let volume = null
  let acceso = true
  const ultimi = {}

  function nota(tipo, da, a, durata, forza, ritardo = 0) {
    const t = ctx.currentTime + ritardo
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.type = tipo
    o.frequency.setValueAtTime(da, t)
    o.frequency.exponentialRampToValueAtTime(Math.max(20, a), t + durata)
    g.gain.setValueAtTime(forza, t)
    g.gain.exponentialRampToValueAtTime(0.0001, t + durata)
    o.connect(g)
    g.connect(volume)
    o.start(t)
    o.stop(t + durata + 0.02)
  }
  let rumoreBuffer = null
  function soffio(durata, taglio, forza) {
    if (!rumoreBuffer) {
      rumoreBuffer = ctx.createBuffer(1, ctx.sampleRate * 0.6, ctx.sampleRate)
      const d = rumoreBuffer.getChannelData(0)
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    }
    const t = ctx.currentTime
    const s = ctx.createBufferSource()
    s.buffer = rumoreBuffer
    const f = ctx.createBiquadFilter()
    f.type = 'lowpass'
    f.frequency.setValueAtTime(taglio, t)
    f.frequency.exponentialRampToValueAtTime(80, t + durata)
    const g = ctx.createGain()
    g.gain.setValueAtTime(forza, t)
    g.gain.exponentialRampToValueAtTime(0.0001, t + durata)
    s.connect(f)
    f.connect(g)
    g.connect(volume)
    s.start(t)
    s.stop(t + durata)
  }

  const SUONI = {
    tiro: () => nota('triangle', 620, 240, 0.07, 0.05),
    fuoco: () => soffio(0.22, 1400, 0.1),
    morte: () => nota('square', 170, 70, 0.07, 0.025),
    fulmine: () => { nota('sawtooth', 1500, 180, 0.09, 0.035); soffio(0.08, 5000, 0.05) },
    gelo: () => nota('sine', 1300, 1900, 0.18, 0.03),
    botto: () => soffio(0.35, 900, 0.22),
    martello: () => { nota('sine', 150, 50, 0.2, 0.18); nota('triangle', 900, 700, 0.18, 0.04) },
    magia: () => { soffio(0.5, 1800, 0.3); nota('sine', 110, 40, 0.5, 0.25) },
    torre: () => nota('sine', 120, 55, 0.14, 0.16),
    crollo: () => soffio(0.45, 600, 0.3),
    costruisci: () => { nota('triangle', 260, 200, 0.07, 0.14); nota('triangle', 390, 320, 0.09, 0.12, 0.08) },
    raccogli: () => { nota('sine', 660, 880, 0.1, 0.1); nota('sine', 990, 1320, 0.14, 0.09, 0.08) },
    livello: () => [523, 659, 784, 1046].forEach((f, i) => nota('triangle', f, f, 0.2, 0.09, i * 0.07)),
    sinergia: () => [392, 494, 587, 784, 988].forEach((f, i) => nota('sine', f, f * 1.01, 0.42, 0.09, i * 0.08)),
    corno: () => { nota('sawtooth', 146, 150, 0.7, 0.07); nota('sawtooth', 220, 222, 0.7, 0.05, 0.05) },
    vittoria: () => [523, 523, 659, 784, 1046].forEach((f, i) => nota('triangle', f, f, 0.45, 0.1, i * 0.16)),
    sconfitta: () => [330, 262, 208, 165].forEach((f, i) => nota('triangle', f, f * 0.97, 0.5, 0.1, i * 0.22)),
    tocco: () => nota('triangle', 440, 520, 0.05, 0.07),
    no: () => nota('square', 160, 120, 0.12, 0.05)
  }

  return {
    // I telefoni lasciano partire l'audio solo dopo un tocco.
    sblocca() {
      if (ctx) {
        if (ctx.state === 'suspended') ctx.resume()
        return
      }
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)()
        volume = ctx.createGain()
        volume.gain.value = 0.8
        volume.connect(ctx.destination)
      } catch (e) {
        ctx = null
      }
    },
    accendi(si) { acceso = si },
    suona(nome) {
      if (!ctx || !acceso) return
      const ora = ctx.currentTime
      if (ora - (ultimi[nome] || -9) < (PAUSE[nome] || 0.03)) return
      ultimi[nome] = ora
      SUONI[nome]()
    }
  }
}
