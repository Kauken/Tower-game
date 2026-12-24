// Un giocatore finto, usato da simula.mjs. Non e' bravo: sceglie le carte
// guardando le scuole che ha gia', spende l'oro in modo ragionevole e lancia la
// magia dove c'e' piu' folla. Tre livelli: 'distratto' sceglie a caso e
// costruisce a caso, 'normale' e 'attento' ragionano di piu'.

export function giocaPartita(G, opzioni) {
  const { partita: P, offerte: O, config: K, villaggio: V, attacchi: A } = G
  const p = P.creaPartita(opzioni)
  const stile = opzioni.stile || 'normale'
  const caso = Math.random
  const dt = opzioni.dt || 1 / 30
  const diario = []

  const punteggioScuole = (scuole) => scuole.reduce((t, s) => t + Math.min(p.conta[s], 5), 0)
  const valuta = (d, tipo) => {
    if (stile === 'distratto') return caso()
    let v = caso() * (stile === 'attento' ? 1 : 2.5)
    v += punteggioScuole(d.scuole) * 0.5 + d.attiva.length * (stile === 'attento' ? 4 : 2)
    if (tipo === 'evoluzione') v += 10
    if (tipo === 'livello') v += 1.6
    if (tipo === 'arma') v += p.armi.length < 3 ? 2 : 0.8
    if (d.nota) v += 0.8
    if (d.rarita) v += d.rarita * 0.4
    return v
  }
  const migliore = (elenco) => elenco.reduce((a, b, i) => (b > elenco[a] ? i : a), 0)

  function decidi() {
    let giri = 0
    while (p.scelte.length && giri++ < 50) {
      const s = p.scelte[0]
      if (s.tipo === 'livello') P.scegli(p, migliore(s.carte.map((c) => valuta(O.descriviCarta(p, c), c.tipo))))
      else if (s.tipo === 'reliquia') P.scegli(p, migliore(s.reliquie.map((r) => valuta(O.descriviReliquia(p, r)))))
      else if (s.tipo === 'bivio') {
        const gusto = { tesoro: 3, fucina: 3, miniera: 2, patto: p.vita > 90 ? 2.5 : 0, rifugio: p.vita < p.vitaMassima * 0.5 ? 5 : 1, sfida: p.vita > p.vitaMassima * 0.7 ? 2 : 0 }
        P.scegli(p, stile === 'distratto' ? Math.floor(caso() * s.porte.length) : migliore(s.porte.map((x) => gusto[x] + caso())))
      } else {
        if (p.vita < p.vitaMassima * 0.6) P.compra(p, 'cura')
        const ordine = s.merce.map((m, i) => [i, valuta(O.descriviReliquia(p, m.id))]).sort((a, b) => b[1] - a[1])
        if (ordine.length) P.compra(p, 'reliquia', ordine[0][0])
        if (p.oro > 150) P.compra(p, 'arma')
        P.saltaScelta(p)
      }
    }
  }

  function costruisci() {
    P.ricostruisciTutto(p)
    const serba = K.partita.tappe.mercante.includes(p.ondata + 1) && stile !== 'distratto' ? 45 : 0
    const aperti = O.edificiAperti(p).filter((id) => !['muro', 'spine', 'mercato'].includes(id))
    if (stile === 'attento' && p.ondata < 7 && p.strutture.filter((s) => s.tipo === 'mercato').length < (p.ondata > 2 ? 1 : 0)) piazza('mercato')
    for (let giro = 0; giro < 12; giro++) {
      const soldi = p.oro - serba
      if (soldi < 45) break
      const torrette = p.strutture.filter((s) => s.viva && aperti.includes(s.tipo))
      const daSalire = torrette.filter((s) => s.livello < 3 && P.costoMiglioria(s) <= soldi)
      if (daSalire.length && torrette.length >= 3 && caso() < 0.6) {
        P.migliora(p, daSalire[Math.floor(caso() * daSalire.length)])
        continue
      }
      const valuti = aperti.filter((id) => K.edifici[id].costo <= soldi).map((id) => [id, stile === 'distratto' ? caso() : caso() * 2 + p.conta[K.edifici[id].scuola] * 0.6 + O.attivaConEdificio(p, id).length * 4])
      if (!valuti.length) break
      valuti.sort((a, b) => b[1] - a[1])
      if (!piazza(valuti[0][0])) break
    }
    if (stile !== 'distratto') for (let i = 0; i < 3 && p.oro > serba + 18; i++) piazza('muro')
  }

  function piazza(tipo) {
    const posti = []
    for (let r = 0; r < V.RIGHE; r++) for (let c = 0; c < V.COLONNE; c++) {
      if (P.divieto(p, tipo, c, r)) continue
      const d = Math.hypot(c - V.TORRE_C, r - V.TORRE_R)
      posti.push([c, r, stile === 'distratto' ? caso() : -Math.abs(d - (tipo === 'muro' ? 3 : tipo === 'mercato' ? 1.4 : 2)) + caso()])
    }
    if (!posti.length) return false
    posti.sort((a, b) => b[2] - a[2])
    return P.costruisci(p, tipo, posti[0][0], posti[0][1])
  }

  let fermo = 0
  while (p.fase !== 'fine') {
    decidi()
    if (p.fase === 'quiete') {
      if (p.riepilogo) diario.push({ n: p.ondata, vita: p.vita / p.vitaMassima, livello: p.livello, s: p.tempoOndata, oro: p.riepilogo.bottino + p.riepilogo.tasse + p.riepilogo.mercati + p.riepilogo.premio, case: p.riepilogo.salve })
      costruisci()
      P.avviaOndata(p)
      if (V.terrenoPerso(p)) throw new Error('Strade rotte: ' + V.terrenoPerso(p) + ' pezzi di terreno non portano alla torre (seme ' + p.seme + ')')
      fermo = 0
    }
    P.passo(p, dt)
    p.eventi.length = 0
    fermo += dt
    if (fermo > 400) {
      p.fase = 'fine'
      p.bloccata = true
    }
    if (p.magiaT <= 0 && p.vivi.length > 5 && caso() < 0.05) {
      let punto = null
      let folla = 0
      for (let i = 0; i < 8; i++) {
        const n = p.vivi[Math.floor(caso() * p.vivi.length)]
        const q = p.vivi.filter((v) => (v.x - n.x) ** 2 + (v.y - n.y) ** 2 < 3000).length
        if (q > folla) {
          folla = q
          punto = n
        }
      }
      if (punto) A.lanciaMagia(p, punto.x, punto.y)
    }
    if (p.ampolle.length && caso() < 0.01) P.usaAmpolla(p, p.ampolle[0])
  }
  return { p, diario }
}
