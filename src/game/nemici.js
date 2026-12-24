// L'orda: come nasce, da dove passa, contro cosa si ferma.

import { partita as regole, nemici as schede, ondate, sinergie, edifici } from './config.js'
import { caso, casoFra, estraiPesati, mescola } from './caso.js'
import {
  LARGHEZZA, ALTEZZA, TORRE_X, TORRE_Y, CELLA, sottoIndice, sottoX, sottoY, centroX, centroY, ferma
} from './villaggio.js'
import { colpisci, togliVita, gela, logora } from './danni.js'

const F = sinergie.forze
const LATI = ['sopra', 'destra', 'sotto', 'sinistra']

export const definizioneOndata = (n) => ondate.ondate[n - 1]
export const atto = (n) => ondate.atti.find((a) => n <= a.fino_a) || ondate.atti[ondate.atti.length - 1]

// Da che parte arriveranno: si decide **prima**, perche' il giocatore lo deve
// sapere mentre costruisce.
export function scegliLati(p, n) {
  const def = definizioneOndata(n)
  return estraiPesati(p, LATI.map((valore) => ({ valore, peso: 1 })), def.lati)
}

export function preparaOndata(p) {
  const n = p.ondata
  const def = definizioneOndata(n)
  const grado = regole.difficolta.gradi[p.grado]
  const quantita = p.S.nemici_quantita * grado.quantita * (p.sfida ? regole.bivio.sfida_quantita : 1)
  const lista = []
  // Arrivano a folate, non a goccia: e' quello che fa sentire un'orda.
  const folate = Math.max(3, Math.round(def.durata / 7))
  for (const [id, base] of Object.entries(def.gruppi)) {
    const quanti = Math.round(base * quantita)
    const pesante = schede[id].esperienza >= 4
    for (let i = 0; i < quanti; i++) {
      const f = pesante ? Math.floor(casoFra(p, 1, folate)) : Math.floor(caso(p) * folate)
      lista.push({ id, t: (f / folate) * def.durata + caso(p) * 3.5, lato: p.lati[Math.floor(caso(p) * p.lati.length)] })
    }
  }
  const comuni = Object.keys(def.gruppi).filter((id) => !schede[id].esplode)
  const campioni = (def.campioni || 0) + (p.sfida ? 1 : 0)
  for (let i = 0; i < campioni; i++) {
    lista.push({ id: comuni[Math.floor(caso(p) * comuni.length)], t: casoFra(p, 0.25, 0.8) * def.durata, lato: p.lati[Math.floor(caso(p) * p.lati.length)], campione: true })
  }
  if (def.boss) lista.push({ id: def.boss, t: def.durata * 0.35, lato: p.lati[0] })
  lista.sort((a, b) => a.t - b.t)
  p.inArrivo = lista
  p.prossimo = 0
  p.totaleOndata = lista.length
}

export function vitaNemico(p, def) {
  const grado = regole.difficolta.gradi[p.grado]
  return def.vita * Math.pow(regole.difficolta.vita_crescita, p.ondata - 1) * atto(p.ondata).vita * grado.vita * (p.sfida ? regole.bivio.sfida_vita : 1)
}

export function genera(p, id, x, y, campione) {
  const def = schede[id]
  for (const n of p.nemici) {
    if (n.attivo) continue
    const C = regole.campione
    const grado = regole.difficolta.gradi[p.grado]
    n.attivo = true
    n.id = id
    n.def = def
    n.x = x
    n.y = y
    n.vx = n.vy = 0
    n.campione = Boolean(campione)
    n.capo = Boolean(campione || def.boss)
    n.vitaMassima = n.vita = vitaNemico(p, def) * (campione ? C.vita : 1)
    n.danno = def.danno * Math.pow(regole.difficolta.danno_crescita, p.ondata - 1) * atto(p.ondata).danno * grado.danno * (campione ? C.danno : 1)
    n.velocita = def.velocita * p.S.nemici_velocita * (campione ? C.velocita : 1) * casoFra(p, 0.9, 1.1)
    n.raggio = def.raggio * (campione ? C.scala : 1)
    n.oro = def.oro * (campione ? C.oro : 1) * Math.pow(regole.difficolta.oro_crescita, p.ondata - 1)
    n.esperienza = def.esperienza * (campione ? C.esperienza : 1)
    n.variante = Math.floor(caso(p) * p.strade.torre.length)
    n.scartoX = casoFra(p, -8, 8)
    n.scartoY = casoFra(p, -8, 8)
    n.t = casoFra(p, 0, def.ricarica)
    n.evocaT = def.evoca ? def.evoca.ogni_s : 0
    n.curaT = def.cura ? def.cura.ogni_s : 0
    n.fuoco = n.fuocoDps = n.veleno = n.velenoDps = n.velenoPile = 0
    n.gelo = n.congelato = n.pausaGelo = n.scossa = n.marchio = n.vapore = n.lampo = 0
    n.affondo = 0
    n.guarda = 1
    n.fase = Math.random() * 6
    n.orbite.fill(0)
    return n
  }
  return null
}

function nasci(p, voce) {
  const m = schede[voce.id].raggio + 6
  let x = 0
  let y = 0
  if (voce.lato === 'sopra' || voce.lato === 'sotto') {
    x = casoFra(p, CELLA * 0.5, LARGHEZZA - CELLA * 0.5)
    y = voce.lato === 'sopra' ? -m : ALTEZZA + m
  } else {
    y = casoFra(p, CELLA * 0.5, ALTEZZA - CELLA * 0.5)
    x = voce.lato === 'sinistra' ? -m : LARGHEZZA + m
  }
  const n = genera(p, voce.id, x, y, voce.campione)
  if (n && n.def.boss) {
    p.boss = n
    p.eventi.push({ tipo: 'boss', id: voce.id })
  }
  return n
}

export function aggiornaArrivi(p, dt) {
  p.tempoOndata += dt
  while (p.prossimo < p.inArrivo.length && p.inArrivo[p.prossimo].t <= p.tempoOndata) {
    if (!nasci(p, p.inArrivo[p.prossimo])) return // campo pieno: aspetta il suo turno
    p.prossimo++
  }
}

export function rifaiVivi(p) {
  p.vivi.length = 0
  for (const n of p.nemici) if (n.attivo) p.vivi.push(n)
}

function bersaglioVolante(p, n) {
  if (n.def.bersaglio !== 'case') return null
  let scelta = null
  let meglio = Infinity
  for (const s of p.strutture) {
    if (!s.viva || s.tipo !== 'casa') continue
    const d = (centroX(s.c) - n.x) ** 2 + (centroY(s.r) - n.y) ** 2
    if (d < meglio) {
      meglio = d
      scelta = s
    }
  }
  return scelta
}

export function aggiornaNemici(p, dt) {
  const rTorre = regole.torre.raggio
  for (const n of p.vivi) {
    if (!n.attivo) continue
    logora(p, n, dt)
    if (!n.attivo) continue
    if (n.affondo > 0) n.affondo -= dt
    const def = n.def
    if (def.rigenera) n.vita = Math.min(n.vitaMassima, n.vita + n.vitaMassima * def.rigenera * dt)
    if (n.congelato > 0) {
      n.vx = n.vy = 0
      continue
    }
    if (def.evoca) {
      n.evocaT -= dt
      if (n.evocaT <= 0) {
        n.evocaT = def.evoca.ogni_s
        for (let i = 0; i < def.evoca.quanti; i++) {
          const g = genera(p, def.evoca.nemico, n.x + casoFra(p, -26, 26), n.y + casoFra(p, -26, 26), false)
          if (g) {
            // i servi evocati non pagano: se no il boss sarebbe una miniera
            g.oro = 0
            g.esperienza *= 0.4
          }
        }
        p.fx.nube(n.x, n.y, 34, 'evoca')
      }
    }
    if (def.cura) {
      n.curaT -= dt
      if (n.curaT <= 0) {
        n.curaT = def.cura.ogni_s
        for (const v of p.vivi) {
          if (!v.attivo || v.vita >= v.vitaMassima || v.def.boss) continue
          if ((v.x - n.x) ** 2 + (v.y - n.y) ** 2 < def.cura.raggio ** 2) v.vita = Math.min(v.vitaMassima, v.vita + v.vitaMassima * def.cura.quota)
        }
        p.fx.nova(n.x, n.y, def.cura.raggio, 'cura')
      }
    }

    n.t -= dt
    let v = n.velocita
    if (n.gelo > 0) v *= 1 - Math.min(regole.stati.gelo_forza_massima, regole.stati.gelo_forza * p.S.stati)

    const dxT = TORRE_X - n.x
    const dyT = TORRE_Y - n.y
    const distT = Math.hypot(dxT, dyT)
    const voloCasa = def.volante ? bersaglioVolante(p, n) : null
    const portata = rTorre + n.raggio + (def.gittata || 2)
    if (!voloCasa && distT < portata) {
      n.vx = n.vy = 0
      n.guarda = dxT < 0 ? -1 : 1
      if (n.t <= 0) picchiaTorre(p, n)
      continue
    }

    let tx
    let ty
    let contro = voloCasa
    if (def.volante) {
      tx = voloCasa ? centroX(voloCasa.c) : TORRE_X
      ty = voloCasa ? centroY(voloCasa.r) : TORRE_Y
      if (voloCasa && Math.hypot(tx - n.x, ty - n.y) > CELLA * 0.45 + n.raggio * 0.6) contro = null
    } else {
      const s = p.strade
      let campo = s.torre[n.variante]
      if (def.bersaglio === 'case' && s.ciSonoCase) campo = s.case
      else if (def.bersaglio === 'edifici' && s.ciSonoEdifici) campo = s.edifici
      const qui = sottoIndice(n.x, n.y)
      const poi = campo[qui]
      if (poi < 0) {
        tx = TORRE_X
        ty = TORRE_Y
      } else {
        contro = s.struttura[poi] || s.struttura[qui]
        tx = sottoX(poi) + (contro ? 0 : n.scartoX * 0.8)
        ty = sottoY(poi) + (contro ? 0 : n.scartoY * 0.8)
        if (contro) {
          const lx = Math.max(Math.abs(n.x - centroX(contro.c)) - CELLA * 0.5, 0)
          const ly = Math.max(Math.abs(n.y - centroY(contro.r)) - CELLA * 0.5, 0)
          if (lx * lx + ly * ly > (n.raggio * 0.75 + 2) ** 2) contro = null
        }
      }
    }
    if (contro) {
      n.vx = n.vy = 0
      n.guarda = tx < n.x ? -1 : 1
      if (n.t <= 0) picchiaStruttura(p, n, contro)
      continue
    }
    const dx = tx - n.x
    const dy = ty - n.y
    const d = Math.hypot(dx, dy) || 1
    // curva morbida, non a scatti fra un pezzetto di strada e l'altro
    const molla = Math.min(1, dt * 7)
    n.vx += ((dx / d) * v - n.vx) * molla
    n.vy += ((dy / d) * v - n.vy) * molla
    n.x += n.vx * dt
    n.y += n.vy * dt
    if (Math.abs(n.vx) > 3) n.guarda = n.vx < 0 ? -1 : 1
  }
  separa(p, dt)
}

// Si spingono fra loro, o cento goblin diventano un goblin solo.
function separa(p, dt) {
  const vivi = p.vivi
  const forza = Math.min(0.5, dt * 14)
  for (let i = 0; i < vivi.length; i++) {
    const a = vivi[i]
    if (!a.attivo) continue
    for (let j = i + 1; j < vivi.length; j++) {
      const b = vivi[j]
      const r = (a.raggio + b.raggio) * 0.8
      const dx = b.x - a.x
      if (dx > r || dx < -r) continue
      const dy = b.y - a.y
      if (dy > r || dy < -r || !b.attivo || Boolean(a.def.volante) !== Boolean(b.def.volante)) continue
      const d2 = dx * dx + dy * dy
      if (d2 >= r * r || d2 === 0) continue
      const d = Math.sqrt(d2)
      const s = ((r - d) / d) * forza
      const quota = b.raggio / (a.raggio + b.raggio)
      spingi(p, a, -dx * s * quota, -dy * s * quota)
      spingi(p, b, dx * s * (1 - quota), dy * s * (1 - quota))
    }
  }
}

function spingi(p, n, dx, dy) {
  const x = n.x + dx
  const y = n.y + dy
  if (!n.def.volante) {
    const i = sottoIndice(x, y)
    if (p.strade.costo[i] > 1) return // dentro un muro o un albero non ci si finisce a spintoni
  }
  n.x = x
  n.y = y
}

function picchiaTorre(p, n) {
  n.t = n.def.ricarica
  n.affondo = 0.18
  if (n.def.esplode) return esplode(p, n)
  if (n.def.gittata) p.fx.dardoNemico(n.x, n.y, TORRE_X, TORRE_Y)
  feriscitorre(p, n.danno)
}

function feriscitorre(p, danno) {
  const d = Math.max(1, danno - p.S.armatura)
  p.vita -= d
  p.fx.torreColpita(d)
  if (p.vita > 0) return
  if (p.sp.resuscita && !p.resuscitata) {
    p.resuscitata = true
    p.vita = p.vitaMassima / 2
    p.eventi.push({ tipo: 'resuscita' })
    p.fx.nova(TORRE_X, TORRE_Y, 220, 'cura')
    return
  }
  p.vita = 0
}

function picchiaStruttura(p, n, s) {
  n.t = n.def.ricarica
  n.affondo = 0.18
  if (n.def.esplode) return esplode(p, n)
  feriscistruttura(p, s, n.danno)
  if (s.tipo !== 'casa' && p.sp.muri_spinosi) {
    togliVita(p, n, F.chiodi_danno * p.sp.muri_spinosi * Math.pow(F.crescita_ondata, p.ondata - 1), 'chiodi')
  }
  if (n.attivo && s.tipo === 'muro' && p.sp.muri_gelano) gela(p, n, F.stato_s, 0.05)
}

export function feriscistruttura(p, s, danno) {
  if (!s.viva) return
  s.vita -= danno
  s.scossa = 0.15
  if (s.vita > 0) return
  s.vita = 0
  s.viva = false
  p.stradeSporche = true
  p.fx.crollo(centroX(s.c), centroY(s.r), s.tipo)
  p.eventi.push({ tipo: 'crollo', id: s.tipo })
}

function esplode(p, n) {
  const area = n.def.esplode
  p.fx.nube(n.x, n.y, area, 'fuoco')
  for (const s of p.strutture) {
    if (s.viva && (centroX(s.c) - n.x) ** 2 + (centroY(s.r) - n.y) ** 2 < (area + CELLA * 0.4) ** 2) feriscistruttura(p, s, n.danno)
  }
  if (Math.hypot(TORRE_X - n.x, TORRE_Y - n.y) < area + regole.torre.raggio) feriscitorre(p, n.def.danno_torre * Math.pow(regole.difficolta.danno_crescita, p.ondata - 1))
  n.attivo = false
  p.fx.morte(n)
}

// Cosa arriva nella prossima ondata, per il pannello che la annuncia.
export function anteprima(n) {
  const def = definizioneOndata(n)
  const voci = Object.entries(def.gruppi).sort((a, b) => b[1] - a[1]).map(([id, quanti]) => ({ id, quanti }))
  if (def.boss) voci.unshift({ id: def.boss, quanti: 1 })
  return { nome: def.nome, voci, boss: def.boss || null, campioni: def.campioni || 0 }
}
