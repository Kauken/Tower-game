// Come colpiscono le armi della torre, gli edifici e la magia. Tutte passano
// dalle stesse sei forme: proiettile, orbita, nova, catena, pozza, colpo.

import { partita as regole, armi, edifici, guardiani, sinergie } from './config.js'
import { caso } from './caso.js'
import { TORRE_X, TORRE_Y, centroX, centroY } from './villaggio.js'
import { colpisci, applicaStato, nuovaPozza, curaTorre } from './danni.js'

const F = sinergie.forze
const bersagli = []
const catenaColpiti = []

// Riempie `bersagli` con i `quanti` nemici piu' vicini (o a caso) nel raggio.
function trovaBersagli(p, x, y, gittata, quanti, aCaso) {
  bersagli.length = 0
  const g2 = gittata * gittata
  if (aCaso) {
    let visti = 0
    for (const n of p.vivi) {
      if (!n.attivo) continue
      const dx = n.x - x
      const dy = n.y - y
      if (dx * dx + dy * dy > g2) continue
      visti++
      if (bersagli.length < quanti) bersagli.push(n)
      else {
        const k = Math.floor(caso(p) * visti)
        if (k < quanti) bersagli[k] = n
      }
    }
    return bersagli.length
  }
  for (const n of p.vivi) {
    if (!n.attivo) continue
    const dx = n.x - x
    const dy = n.y - y
    const d = dx * dx + dy * dy
    if (d > g2) continue
    n.misura = d
    let k = bersagli.length
    if (k < quanti) bersagli.push(n)
    else if (bersagli[k - 1].misura > d) bersagli[--k] = n
    else continue
    while (k > 0 && bersagli[k - 1].misura > bersagli[k].misura) {
      const t = bersagli[k - 1]
      bersagli[k - 1] = bersagli[k]
      bersagli[k] = t
      k--
    }
  }
  return bersagli.length
}

function tira(p, e, x, y, angolo, origine, fonte, bersaglio) {
  for (const b of p.proiettili) {
    if (b.attivo) continue
    b.attivo = true
    b.x = x
    b.y = y
    b.vx = Math.cos(angolo) * e.velocita
    b.vy = Math.sin(angolo) * e.velocita
    b.resta = (e.gittata * 1.35) / e.velocita
    b.e = e
    b.perfora = e.perfora
    b.origine = origine
    b.fonte = fonte
    b.meta = e.insegue ? bersaglio : null
    b.colpiti.length = 0
    b.scala = e.scala || 1
    return
  }
}

// Restituisce true se ha sparato: se no l'arma resta carica.
export function attacca(p, e, x, y, origine, fonte) {
  if (e.tipo === 'proiettile') {
    if (e.raggiera) {
      if (!trovaBersagli(p, x, y, e.gittata, 1, false)) return false
      const inizio = caso(p) * Math.PI * 2
      for (let i = 0; i < e.colpi; i++) tira(p, e, x, y, inizio + (i / e.colpi) * Math.PI * 2, origine, fonte, null)
      return true
    }
    const trovati = trovaBersagli(p, x, y, e.gittata, e.colpi, e.bersaglio === 'caso')
    if (!trovati) return false
    for (let i = 0; i < e.colpi; i++) {
      const n = bersagli[i % trovati]
      const giro = Math.floor(i / trovati)
      const anticipo = e.insegue ? 0 : Math.min(0.5, Math.hypot(n.x - x, n.y - y) / e.velocita)
      const a = Math.atan2(n.y + n.vy * anticipo - y, n.x + n.vx * anticipo - x)
      tira(p, e, x, y, a + (giro ? (giro % 2 ? 1 : -1) * 0.16 * Math.ceil(giro / 2) : 0) + (e.insegue ? (caso(p) - 0.5) * 2 : 0), origine, fonte, n)
    }
    p.fx.tiro(e, origine)
    return true
  }
  if (e.tipo === 'nova') {
    let toccati = 0
    for (const n of p.vivi) {
      if (!n.attivo) continue
      const dx = n.x - x
      const dy = n.y - y
      const r = e.raggio + n.raggio
      if (dx * dx + dy * dy > r * r) continue
      toccati++
      colpisci(p, n, e.danno, e.scuola, origine, fonte)
      applicaStato(p, n, e.stato, e.statoPer, e.congela, fonte)
    }
    if (!toccati) return false
    p.fx.nova(x, y, e.raggio, e.aspetto)
    return true
  }
  if (e.tipo === 'catena') {
    const trovati = trovaBersagli(p, x, y, e.gittata, e.colpi, false)
    if (!trovati) return false
    const primi = bersagli.slice(0, trovati)
    for (let i = 0; i < e.colpi; i++) salta(p, e, x, y, primi[i % trovati], origine, fonte)
    return true
  }
  if (e.tipo === 'pozza') {
    const trovati = trovaBersagli(p, x, y, e.gittata, e.colpi, true)
    if (!trovati) return false
    for (let i = 0; i < e.colpi; i++) {
      const n = bersagli[i % trovati]
      const sparso = i >= trovati ? e.raggio : 0
      const px = n.x + n.vx * 0.5 + (caso(p) - 0.5) * 2 * sparso
      const py = n.y + n.vy * 0.5 + (caso(p) - 0.5) * 2 * sparso
      p.fx.lancio(x, y, px, py, e.aspetto)
      nuovaPozza(p, px, py, e.raggio, e.durata, e.danno, e.scuola, origine, fonte, e.stato, e.statoPer, e.aspetto)
    }
    return true
  }
  if (e.tipo === 'colpo') {
    let fatto = false
    for (let i = 0; i < e.colpi; i++) {
      let forte = null
      for (const n of p.vivi) {
        if (!n.attivo || (forte && n.vita <= forte.vita)) continue
        const dx = n.x - x
        const dy = n.y - y
        if (dx * dx + dy * dy < e.gittata * e.gittata && !(i && n === bersagli[0])) forte = n
      }
      if (!forte) forte = i ? bersagli[0] : null
      if (!forte || !forte.attivo) return fatto
      bersagli[0] = forte
      fatto = true
      const cx = forte.x
      const cy = forte.y
      p.fx.castigo(cx, cy, e.raggio)
      for (const n of p.vivi) {
        if (!n.attivo) continue
        const r = e.raggio + n.raggio
        if ((n.x - cx) ** 2 + (n.y - cy) ** 2 > r * r) continue
        colpisci(p, n, n === forte ? e.danno : e.danno * 0.5, e.scuola, origine, fonte)
        applicaStato(p, n, e.stato, e.statoPer, e.congela, fonte)
      }
    }
    return fatto
  }
  return false
}

function salta(p, e, x, y, primo, origine, fonte) {
  catenaColpiti.length = 0
  let daX = x
  let daY = y
  let n = primo
  for (let k = 0; k <= e.salti && n; k++) {
    p.fx.saetta(daX, daY, n.x, n.y)
    catenaColpiti.push(n)
    daX = n.x
    daY = n.y
    if (n.attivo) {
      colpisci(p, n, e.danno, e.scuola, origine, fonte)
      applicaStato(p, n, e.stato, e.statoPer, 0, fonte)
    }
    let vicino = null
    let meglio = e.salto * e.salto
    for (const v of p.vivi) {
      if (!v.attivo || catenaColpiti.includes(v)) continue
      const d = (v.x - daX) ** 2 + (v.y - daY) ** 2
      if (d < meglio) {
        meglio = d
        vicino = v
      }
    }
    n = vicino
  }
}

export function aggiornaTorre(p, dt) {
  const ritmo = dt * (p.furia > 0 ? 1 + regole.ampolle.tipi.furia.bonus : 1)
  for (let k = 0; k < p.armi.length; k++) {
    const a = p.armi[k]
    const e = a.e
    if (e.tipo === 'orbita') {
      a.angolo += e.giro * ritmo
      for (let i = 0; i < e.colpi; i++) {
        const an = a.angolo + (i / e.colpi) * Math.PI * 2
        const x = TORRE_X + Math.cos(an) * e.orbita
        const y = TORRE_Y + Math.sin(an) * e.orbita
        for (const n of p.vivi) {
          if (!n.attivo || n.orbite[k] > p.tempo) continue
          const r = e.area + n.raggio
          if ((n.x - x) ** 2 + (n.y - y) ** 2 > r * r) continue
          n.orbite[k] = p.tempo + e.ricarica
          colpisci(p, n, e.danno, e.scuola, 'torre', a.id)
          applicaStato(p, n, e.stato, e.statoPer, e.congela, a.id)
        }
      }
      continue
    }
    // Una nova non puo' "sparare due volte insieme": i colpi in piu' diventano
    // pulsazioni una dietro l'altra.
    if (a.coda > 0) {
      a.codaT -= dt
      if (a.codaT <= 0) {
        a.coda--
        a.codaT = 0.22
        attacca(p, e, TORRE_X, TORRE_Y, 'torre', a.id)
      }
    }
    a.t -= ritmo
    if (a.t > 0) continue
    if (attacca(p, e, TORRE_X, TORRE_Y, 'torre', a.id)) {
      a.t += e.ricarica
      if (a.t < 0) a.t = 0
      if (e.tipo === 'nova' && e.colpi > 1) {
        a.coda = e.colpi - 1
        a.codaT = 0.22
      }
      if (p.sp.doppio_colpo && caso(p) < p.sp.doppio_colpo) attacca(p, e, TORRE_X, TORRE_Y, 'torre', a.id)
    } else a.t = 0.08
  }
}

export function aggiornaStrutture(p, dt) {
  const ritmo = dt * (p.furia > 0 ? 1 + regole.ampolle.tipi.furia.bonus : 1)
  for (const s of p.strutture) {
    if (s.scossa > 0) s.scossa -= dt
    if (!s.viva) continue
    const x = centroX(s.c)
    const y = centroY(s.r)
    if (s.tipo === 'casa') {
      if (!p.sp.case_sparano) continue
      s.t -= ritmo
      if (s.t <= 0) s.t = attacca(p, SASSO(p), x, y, 'edificio', 'contadini') ? F.sassi_ricarica_s : 0.15
      continue
    }
    const e = s.e
    if (e.tipo === 'muro' || e.tipo === 'rendita') continue
    s.t -= ritmo
    if (s.t > 0) continue
    if (e.tipo === 'trappola') {
      let toccati = 0
      for (const n of p.vivi) {
        if (!n.attivo || n.def.volante || Math.abs(n.x - x) > 22 + n.raggio * 0.5 || Math.abs(n.y - y) > 22 + n.raggio * 0.5) continue
        toccati++
        colpisci(p, n, e.danno, e.scuola, 'edificio', s.tipo)
      }
      if (toccati) s.scatto = p.tempo
      s.t = toccati ? e.ricarica : 0.08
      continue
    }
    if (e.ripara) {
      for (const v of p.strutture) {
        if (!v.viva || v.vita >= v.vitaMassima) continue
        if ((centroX(v.c) - x) ** 2 + (centroY(v.r) - y) ** 2 <= e.raggio_ripara ** 2) v.vita = Math.min(v.vitaMassima, v.vita + e.ripara)
      }
    }
    s.t = attacca(p, e, x, y, 'edificio', s.tipo) ? e.ricarica : e.ripara ? e.ricarica * 0.5 : 0.1
    if (s.t === e.ricarica) s.scatto = p.tempo
  }
}

const sasso = { tipo: 'proiettile', aspetto: 'sasso', scuola: null, danno: 0, velocita: F.sassi_velocita, gittata: F.sassi_gittata, colpi: 1, perfora: 1, statoPer: 1 }
function SASSO(p) {
  sasso.danno = F.sassi_danno * Math.pow(F.crescita_ondata, p.ondata - 1)
  return sasso
}

export function aggiornaProiettili(p, dt) {
  for (const b of p.proiettili) {
    if (!b.attivo) continue
    b.resta -= dt
    if (b.resta <= 0) {
      b.attivo = false
      continue
    }
    if (b.e.insegue) {
      if (!b.meta || !b.meta.attivo) {
        trovaBersagli(p, b.x, b.y, b.e.gittata, 1, false)
        b.meta = bersagli[0] || null
      }
      if (b.meta) {
        const a = Math.atan2(b.meta.y - b.y, b.meta.x - b.x)
        const ora = Math.atan2(b.vy, b.vx)
        let d = a - ora
        while (d > Math.PI) d -= Math.PI * 2
        while (d < -Math.PI) d += Math.PI * 2
        const nuovo = ora + Math.max(-7 * dt, Math.min(7 * dt, d))
        b.vx = Math.cos(nuovo) * b.e.velocita
        b.vy = Math.sin(nuovo) * b.e.velocita
      }
    }
    b.x += b.vx * dt
    b.y += b.vy * dt
    const spesso = 4 * b.scala + (b.e.area_colpo || 0)
    for (const n of p.vivi) {
      if (!n.attivo) continue
      const r = n.raggio + spesso
      const dx = n.x - b.x
      const dy = n.y - b.y
      if (dx * dx + dy * dy > r * r || b.colpiti.includes(n)) continue
      b.colpiti.push(n)
      const e = b.e
      if (e.esplode) {
        p.fx.nube(b.x, b.y, e.esplode, e.scuola)
        const cx = b.x
        const cy = b.y
        for (const v of p.vivi) {
          if (!v.attivo) continue
          const rr = e.esplode + v.raggio
          if ((v.x - cx) ** 2 + (v.y - cy) ** 2 > rr * rr) continue
          colpisci(p, v, e.danno, e.scuola, b.origine, b.fonte)
          applicaStato(p, v, e.stato, e.statoPer, e.congela, b.fonte)
        }
      } else {
        colpisci(p, n, e.danno, e.scuola, b.origine, b.fonte)
        applicaStato(p, n, e.stato, e.statoPer, e.congela, b.fonte)
      }
      if (--b.perfora <= 0) {
        b.attivo = false
        break
      }
    }
  }
}

export function aggiornaPozze(p, dt) {
  for (const z of p.pozze) {
    if (!z.attivo) continue
    z.resta -= dt
    if (z.resta <= 0) {
      z.attivo = false
      continue
    }
    z.tacca -= dt
    if (z.tacca > 0) continue
    z.tacca = regole.stati.tacca_s
    for (const n of p.vivi) {
      if (!n.attivo || n.def.volante) continue
      const r = z.raggio + n.raggio * 0.5
      if ((n.x - z.x) ** 2 + (n.y - z.y) ** 2 > r * r) continue
      colpisci(p, n, z.danno, z.scuola, z.origine, z.fonte)
      applicaStato(p, n, z.stato, z.forza, 0, z.fonte)
    }
  }
}

// ---------------------------------------------------------- quello che fa il dito

export function lanciaMagia(p, x, y) {
  if (p.fase !== 'ondata' || p.magiaT > 0) return false
  const m = guardiani[p.guardiano].magia
  p.magiaT = m.ricarica / p.S.magia_ricarica
  cadeMagia(p, x, y)
  if (p.sp.magia_doppia) p.magieInArrivo.push({ x, y, s: F.magia_doppia_ritardo_s })
  if (m.cura) curaTorre(p, m.cura)
  return true
}

export function cadeMagia(p, x, y) {
  const g = guardiani[p.guardiano]
  const m = g.magia
  const area = m.area * p.S.area
  const danno = m.danno * Math.pow(regole.difficolta.vita_crescita, p.ondata - 1)
  p.fx.magia(x, y, area, g.scuola)
  for (const n of p.vivi) {
    if (!n.attivo) continue
    const r = area + n.raggio
    if ((n.x - x) ** 2 + (n.y - y) ** 2 > r * r) continue
    colpisci(p, n, danno, g.scuola, 'magia', 'magia')
    applicaStato(p, n, m.stato, Math.pow(F.crescita_ondata, p.ondata - 1), m.congela, 'magia')
  }
}

export const nomeFonte = (id) => {
  if (armi[id]) return armi[id].nome
  if (edifici[id]) return edifici[id].nome
  return null
}
