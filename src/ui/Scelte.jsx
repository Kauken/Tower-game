// Quello che si decide: carte, reliquie, mercante, bivio.
import React from 'react'
import { reliquie, partita as regole } from '../game/config.js'
import { descriviCarta, descriviReliquia, PORTE } from '../game/offerte.js'
import { Icona, Medaglia, Scuola, Tasto, Pannello, Oro, useAttesa } from './pezzi.jsx'

function Carta({ d, onClick, piede, spenta, ritardo = 0 }) {
  return (
    <button type="button" className={'carta r' + d.rarita} onClick={onClick} disabled={spenta} style={{ animationDelay: ritardo + 'ms' }}>
      <Medaglia icona={d.icona} scuole={d.scuole} rarita={d.rarita} lato={58} />
      <span className="testo">
        <span className="sotto">{d.sotto}</span>
        <strong>{d.titolo}</strong>
        <span className="descrizione">{d.testo}</span>
        <span className="righe">
          {d.scuole.map((s) => <Scuola key={s} id={s} />)}
          {d.nota ? <span className="nota">{d.nota}</span> : null}
        </span>
        {d.attiva.length ? <span className="accende"><Icona nome="linked-rings" lato={16} />Accende: {d.attiva.join(', ')}</span> : null}
      </span>
      {piede}
    </button>
  )
}

export function SceltaCarte({ g, s }) {
  const p = g.p
  const reliquia = s.tipo === 'reliquia'
  const voci = reliquia ? s.reliquie : s.carte
  const pronta = useAttesa(voci)
  const patto = s.titolo === 'L\'altare nero'
  return (
    <Pannello
      titolo={s.titolo}
      sotto={reliquia ? 'Scegli una reliquia: vale per tutto l\'assedio' : s.soloArmi ? 'Scegli quale arma migliorare' : 'Scegline una'}
      piede={<>
        <Tasto onClick={() => pronta && g.rilancia()} spento={p.dadi < 1}><Icona nome="perspective-dice-six" lato={20} />Rilancia ({p.dadi})</Tasto>
        <Tasto onClick={() => pronta && g.salta()}><Icona nome="coins" lato={20} />{patto ? 'Lascia stare' : 'Salta'}: +{regole.economia.salta_carta}</Tasto>
      </>}
    >
      {voci.map((v, i) => (
        <Carta key={(reliquia ? v : v.tipo + v.id) + i} d={reliquia ? descriviReliquia(p, v) : descriviCarta(p, v)} onClick={() => pronta && g.scegli(i)} ritardo={i * 60} />
      ))}
    </Pannello>
  )
}

export function Mercante({ g, s }) {
  const p = g.p
  const pronta = useAttesa('mercante')
  const prezzo = (v) => (
    <span className={'cartellino' + (v.preso ? ' preso' : p.oro < v.prezzo ? ' caro' : '')}>{v.preso ? 'Preso' : <><Icona nome="coins" lato={15} />{v.prezzo}</>}</span>
  )
  return (
    <Pannello
      alto
      titolo="Il mercante"
      sotto="Passa solo ogni tanto. Quello che non compri se ne va con lui."
      piede={<>
        <Tasto onClick={() => pronta && g.compra('rimescola')} spento={p.oro < s.rimescola}><Icona nome="swap-bag" lato={20} />Altra merce: {s.rimescola}</Tasto>
        <Tasto className="primo" onClick={() => pronta && g.salta()}>Saluta e vai</Tasto>
      </>}
    >
      <div className="borsa">Hai <Oro n={p.oro} /></div>
      {s.merce.map((m, i) => (
        <Carta key={m.id} d={{ ...descriviReliquia(m.preso ? null : p, m.id) }} spenta={m.preso || p.oro < m.prezzo} onClick={() => pronta && g.compra('reliquia', i)} piede={prezzo(m)} />
      ))}
      {s.arma ? (s.arma.preso
        ? <div className="venduto">Arma acquistata</div>
        : <Carta d={descriviCarta(p, s.arma.carta)} spenta={p.oro < s.arma.prezzo} onClick={() => pronta && g.compra('arma')} piede={prezzo(s.arma)} />) : null}
      <Carta
        d={{ titolo: 'Muratori', sotto: 'Servizio', testo: 'Riparano il ' + Math.round(regole.mercante.cura_quota * 100) + '% della torre (ora ' + Math.ceil(p.vita) + ' su ' + p.vitaMassima + ')', icona: 'hammer-nails', rarita: 1, scuole: [], attiva: [] }}
        spenta={s.cura.preso || p.oro < s.cura.prezzo || p.vita >= p.vitaMassima}
        onClick={() => pronta && g.compra('cura')} piede={prezzo(s.cura)}
      />
    </Pannello>
  )
}

export function Bivio({ g, s }) {
  const pronta = useAttesa('bivio')
  return (
    <Pannello titolo="Un bivio" sotto="Hai tempo per una cosa sola prima che tornino.">
      <div className="porte">
        {s.porte.map((id, i) => (
          <button type="button" key={id} className="porta" onClick={() => pronta && g.scegli(i)}>
            <span className="arco"><Icona nome={PORTE[id].icona} lato={64} /></span>
            <strong>{PORTE[id].nome}</strong>
            <span>{PORTE[id].testo}</span>
          </button>
        ))}
      </div>
    </Pannello>
  )
}

export const nomeReliquia = (id) => reliquie[id].nome
