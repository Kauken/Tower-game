// Chi si fa male, quanto, e cosa succede dopo. Qui vivono le sinergie.
//
// `origine` dice da dove arriva il colpo: 'torre', 'edificio', 'magia' oppure
// 'eco'. L'eco e' il danno nato da un altro danno (un'esplosione, una scheggia)
// e **non fa nascere altri effetti**: senza questa regola due sinergie si
// rincorrono all'infinito.

import { partita as regole, sinergie, nemici as schede } from './config.js'
import { caso } from './caso.js'
import { TORRE_X, TORRE_Y } from './villaggio.js'

const F = sinergie.forze
const ST = regole.stati

export const crescitaEco = (p) => Math.pow(F.crescita_ondata, Math.max(0, p.ondata - 1))

export function aggiornaBonus(p) {
  const sp = p.sp
  let b = 1
  if (sp.oro_a_danno) b += Math.min(F.oro_danno_massimo * sp.oro_a_danno, (p.oro / F.oro_per_punto) * 0.01)
  if (sp.rabbia) b += sp.rabbia * (1 - p.vita / p.vitaMassima)
  if (sp.danno_per_casa || sp.danno_per_muro) {
    for (const s of p.strutture) {
      if (!s.viva) continue
      if (s.tipo === 'casa') b += sp.danno_per_casa || 0
      else if (s.tipo === 'muro') b += sp.danno_per_muro || 0
    }
  }
  p.bonus = b
}

export function colpisci(p, n, base, scuola, origine, fonte) {
  if (!n.attivo) return
  const S = p.S
  const sp = p.sp
  const eco = origine === 'eco'
  let d = base * S.danno * p.bonus
  if (scuola) {
    d *= S.scuola[scuola]
    if (n.def.resistenze && n.def.resistenze[scuola]) d *= n.def.resistenze[scuola]
  }
  if (origine === 'edificio') d *= S.edifici_danno
  else if (origine === 'magia') d *= S.magia_danno
  if (n.marchio > 0) d *= 1 + ST.marchio_danno
  if (n.scossa > 0) d *= 1 + ST.scossa_danno
  if (n.capo) d *= S.danno_capi
  if (sp.primo_colpo && n.vita >= n.vitaMassima) d *= 1 + sp.primo_colpo
  const gelato = n.gelo > 0 || n.congelato > 0
  if (gelato) {
    if (sp.superconduttore && scuola === 'fulmine') d *= 1 + F.superconduttore
    if (sp.frantuma && scuola === 'ferro') d *= 1 + F.frantuma
  }
  let critico = false
  if (!eco && caso(p) < S.critico) {
    critico = true
    d *= S.critico_danno
  }
  n.lampo = 0.12
  p.fx.numero(n, d, critico)
  togliVita(p, n, d, fonte)

  if (eco) return
  if (sp.parafulmine && critico && p.tempo > p.prossimaSaetta) {
    p.prossimaSaetta = p.tempo + F.parafulmine_pausa_s
    const v = vicinoA(p, n.x, n.y, F.parafulmine_salto, n)
    if (v) {
      p.fx.saetta(n.x, n.y, v.x, v.y)
      colpisci(p, v, base * F.parafulmine_quota, 'fulmine', 'eco', 'parafulmine')
    }
  }
  if (!n.attivo) return
  if (scuola === 'ferro') {
    if (sp.ferro_brucia) incendia(p, n, F.ferro_brucia_dps * crescitaEco(p), F.stato_s, 'incendiarie')
    if (sp.ferro_avvelena) avvelena(p, n, F.ferro_avvelena_dps * crescitaEco(p), F.stato_s, 1, 'lame_avvelenate')
  } else if (scuola === 'fulmine') {
    if (sp.fulmine_brucia) incendia(p, n, F.fulmine_brucia_dps * crescitaEco(p), F.stato_s, 'tempesta_braci')
    if (sp.contagio && n.veleno > 0) spargiVeleno(p, n, 3, 'contagio')
  }
  if (sp.vapore && n.vapore <= 0 && ((scuola === 'fuoco' && gelato) || (scuola === 'gelo' && n.fuoco > 0))) {
    n.vapore = F.vapore_pausa_s
    p.fx.nube(n.x, n.y, F.vapore_area * S.area, 'vapore')
    scoppio(p, n.x, n.y, F.vapore_area * S.area, base * F.vapore_danno, null, 'vapore')
  }
  if (sp.prisma && origine === 'torre' && n.attivo && caso(p) < sp.prisma) {
    const t = Math.floor(caso(p) * 4)
    if (t === 0) incendia(p, n, F.fulmine_brucia_dps * crescitaEco(p), F.stato_s, 'prisma')
    else if (t === 1) gela(p, n, F.stato_s, 0)
    else if (t === 2) avvelena(p, n, F.ferro_avvelena_dps * crescitaEco(p), F.stato_s, 1, 'prisma')
    else n.scossa = Math.max(n.scossa, F.stato_s)
  }
}

export function togliVita(p, n, d, fonte) {
  if (!n.attivo) return
  const vera = Math.min(d, n.vita)
  p.danniFatti[fonte] = (p.danniFatti[fonte] || 0) + vera
  n.vita -= d
  if (n.vita > 0 && p.sp.esecuzione && !n.def.boss && n.vita < n.vitaMassima * p.sp.esecuzione) n.vita = 0
  if (n.vita <= 0) uccidi(p, n)
}

export function scoppio(p, x, y, raggio, danno, scuola, fonte) {
  for (const n of p.vivi) {
    if (!n.attivo) continue
    const dx = n.x - x
    const dy = n.y - y
    const r = raggio + n.raggio
    if (dx * dx + dy * dy < r * r) colpisci(p, n, danno, scuola, 'eco', fonte)
  }
}

// --------------------------------------------------------------------- stati

export function applicaStato(p, n, stato, forza, congela, fonte) {
  if (!n.attivo) return
  if (stato) {
    if (stato.tipo === 'brucia') incendia(p, n, stato.dps * forza, stato.s, fonte)
    else if (stato.tipo === 'veleno') avvelena(p, n, stato.dps * forza, stato.s, stato.pile || 1, fonte)
    else if (stato.tipo === 'gelo') gela(p, n, stato.s, congela || 0)
    else if (stato.tipo === 'scossa') n.scossa = Math.max(n.scossa, stato.s * p.S.stati)
    else if (stato.tipo === 'marchio') n.marchio = Math.max(n.marchio, stato.s * p.S.stati)
  }
}

export function incendia(p, n, dps, s, fonte) {
  const massimo = p.sp.brucia_cumula || 1
  if (n.fuoco > 0 && massimo > 1) n.fuocoDps = Math.min(Math.max(n.fuocoDps, dps * massimo), n.fuocoDps + dps * 0.5)
  else n.fuocoDps = n.fuoco > 0 ? Math.max(n.fuocoDps, dps) : dps
  n.fuoco = Math.max(n.fuoco, s * p.S.stati)
  n.fuocoFonte = fonte
}

export function avvelena(p, n, dps, s, pile, fonte) {
  const massimo = ST.veleno_pile * (p.sp.veleno_doppie_pile ? 2 : 1)
  if (n.veleno <= 0) {
    n.velenoPile = 0
    n.velenoDps = 0
  }
  n.velenoDps = Math.max(n.velenoDps, dps)
  n.velenoPile = Math.min(massimo, n.velenoPile + pile)
  n.veleno = Math.max(n.veleno, s * p.S.stati)
  n.velenoFonte = fonte
}

export function gela(p, n, s, congela) {
  n.gelo = Math.max(n.gelo, s * p.S.stati)
  if (congela > 0 && n.pausaGelo <= 0 && caso(p) < congela + p.S.congela) blocca(n, ST.congelato_s)
}

export function blocca(n, s) {
  n.congelato = Math.max(n.congelato, n.def.boss ? Math.min(s, ST.congelato_boss_s) : s)
  n.pausaGelo = n.congelato + ST.congelato_pausa_s
}

function spargiVeleno(p, da, quanti, fonte) {
  let fatti = 0
  for (const v of p.vivi) {
    if (!v.attivo || v === da || v.velenoPile >= da.velenoPile) continue
    const dx = v.x - da.x
    const dy = v.y - da.y
    if (dx * dx + dy * dy > F.contagio_area * F.contagio_area) continue
    avvelena(p, v, da.velenoDps, F.stato_s, da.velenoPile, fonte)
    if (++fatti >= quanti) return
  }
}

export function logora(p, n, dt) {
  if (n.fuoco > 0) {
    n.fuoco -= dt
    let d = n.fuocoDps * dt * p.S.danno * p.bonus * p.S.scuola.fuoco * p.S.stati
    if (n.def.resistenze && n.def.resistenze.fuoco) d *= n.def.resistenze.fuoco
    if (p.sp.rogo) d *= 1 + F.rogo_bruciatura
    togliVita(p, n, d, n.fuocoFonte)
    if (!n.attivo) return
  }
  if (n.veleno > 0) {
    n.veleno -= dt
    let d = n.velenoDps * n.velenoPile * dt * p.S.danno * p.bonus * p.S.scuola.veleno * p.S.stati
    if (n.def.resistenze && n.def.resistenze.veleno) d *= n.def.resistenze.veleno
    if (p.sp.veleno_su_gelo && (n.gelo > 0 || n.congelato > 0)) d *= 1 + F.veleno_su_gelo
    togliVita(p, n, d, n.velenoFonte)
    if (!n.attivo) return
  }
  if (n.gelo > 0) n.gelo -= dt
  if (n.congelato > 0) n.congelato -= dt
  if (n.pausaGelo > 0) n.pausaGelo -= dt
  if (n.scossa > 0) n.scossa -= dt
  if (n.marchio > 0) n.marchio -= dt
  if (n.vapore > 0) n.vapore -= dt
  if (n.lampo > 0) n.lampo -= dt
}

// --------------------------------------------------------------------- morte

export function curaTorre(p, quanto) {
  p.vita = Math.min(p.vitaMassima, p.vita + quanto)
}

export function uccidi(p, n) {
  n.attivo = false
  p.uccisi++
  const sp = p.sp
  const def = n.def
  p.oroFrazione += n.oro * p.S.oro
  const interi = Math.floor(p.oroFrazione)
  if (interi) {
    p.oro += interi
    p.oroOndata += interi
    p.oroFrazione -= interi
  }
  p.esperienza += n.esperienza * p.S.esperienza
  p.fx.morte(n)

  if (n.campione) p.forzieri.push({ x: n.x, y: n.y, s: regole.forziere.ritardo_s })
  else if (p.ampolle.length < regole.ampolle.massime && caso(p) < regole.ampolle.probabilita * p.S.ampolle) lasciaAmpolla(p, n.x, n.y)

  if (sp.vampiro && p.uccisi % F.vampiro_ogni === 0) curaTorre(p, sp.vampiro)
  if (n.fuoco > 0) {
    if (sp.rogo) curaTorre(p, F.rogo_cura)
    if (sp.cenere) {
      nuovaPozza(p, n.x, n.y, F.cenere_area * p.S.area, F.cenere_s, F.cenere_dps * regole.stati.tacca_s * crescitaEco(p), 'fuoco', 'eco', 'cenere', null, 1, 'fiamma')
    }
    if (sp.gas && n.veleno > 0) {
      p.fx.nube(n.x, n.y, F.gas_area * p.S.area, 'gas')
      scoppio(p, n.x, n.y, F.gas_area * p.S.area, quotaEco(p, n, F.gas_quota_vita), null, 'gas')
    }
  }
  if (n.veleno > 0) {
    if (sp.contagio_morte) spargiVeleno(p, n, 3, 'flauto')
    if (sp.veleno_ripara) {
      curaTorre(p, F.veleno_ripara_torre)
      for (const s of p.strutture) if (s.viva && s.vita < s.vitaMassima) s.vita = Math.min(s.vitaMassima, s.vita + F.veleno_ripara_strutture)
    }
  }
  if (sp.frantuma && (n.gelo > 0 || n.congelato > 0)) {
    p.fx.nube(n.x, n.y, F.frantuma_area * p.S.area, 'gelo')
    scoppio(p, n.x, n.y, F.frantuma_area * p.S.area, quotaEco(p, n, F.frantuma_quota_vita), 'gelo', 'frantuma')
  }
  if (sp.esplosione_morte && caso(p) < sp.esplosione_morte) {
    p.fx.nube(n.x, n.y, F.esplosione_area * p.S.area, 'fuoco')
    scoppio(p, n.x, n.y, F.esplosione_area * p.S.area, quotaEco(p, n, F.esplosione_quota_vita), null, 'bomba')
  }
  if (sp.ira && caso(p) < sp.ira) castigo(p)
}

// Le esplosioni sui cadaveri usano una quota della vita del morto. I campioni
// e i boss contano come un nemico normale, o un'esplosione pulirebbe la mappa.
const quotaEco = (p, n, quota) => (n.capo ? schede.goblin.vita * crescitaEco(p) : n.vitaMassima) * quota / Math.max(1, p.S.danno * p.bonus)

function castigo(p) {
  let forte = null
  for (const v of p.vivi) if (v.attivo && (!forte || v.vita > forte.vita)) forte = v
  if (!forte) return
  p.fx.castigo(forte.x, forte.y, F.castigo_area)
  scoppio(p, forte.x, forte.y, F.castigo_area, F.castigo_danno * crescitaEco(p), 'sacro', 'ira')
}

export function lasciaAmpolla(p, x, y) {
  const tipi = regole.ampolle.tipi
  let totale = 0
  for (const t in tipi) totale += tipi[t].peso
  let tiro = caso(p) * totale
  for (const t in tipi) {
    tiro -= tipi[t].peso
    if (tiro <= 0) {
      const margine = regole.ampolle.raggio_tocco
      p.ampolle.push({
        tipo: t,
        x: Math.min(Math.max(x, margine), TORRE_X * 2 - margine),
        y: Math.min(Math.max(y, margine), TORRE_Y * 2 - margine),
        nata: p.tempo
      })
      return
    }
  }
}

export function nuovaPozza(p, x, y, raggio, durata, danno, scuola, origine, fonte, stato, forza, aspetto) {
  for (const z of p.pozze) {
    if (z.attivo) continue
    z.attivo = true
    z.x = x
    z.y = y
    z.raggio = raggio
    z.durata = z.resta = durata
    z.danno = danno
    z.scuola = scuola
    z.origine = origine
    z.fonte = fonte
    z.stato = stato
    z.forza = forza
    z.aspetto = aspetto
    z.tacca = 0
    return
  }
}

export function vicinoA(p, x, y, raggio, escluso) {
  let scelto = null
  let meglio = raggio * raggio
  for (const v of p.vivi) {
    if (!v.attivo || v === escluso) continue
    const dx = v.x - x
    const dy = v.y - y
    const d = dx * dx + dy * dy
    if (d < meglio) {
      meglio = d
      scelto = v
    }
  }
  return scelto
}
