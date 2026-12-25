import React, { useEffect, useMemo, useReducer, useRef } from 'react'
import { creaGioco } from '../game/gioco.js'
import { roba, edifici, mezzi, missioni } from '../game/config.js'
import { ha, quanti, spazio } from '../game/partita.js'
import { missioneDi, obiettivo, manca, inViaggio } from '../game/mercato.js'
import { Missioni, Costruisci, Merci, Mezzi, Scheda, Lotto, Altro, Festa, Ritorno } from './pannelli.jsx'

const PANNELLI = { missioni: Missioni, costruisci: Costruisci, merci: Merci, mezzi: Mezzi, scheda: Scheda, lotto: Lotto, altro: Altro }
export const cifra = (n) => Math.floor(n).toLocaleString('it-IT', { useGrouping: 'always' })

export default function App() {
  const g = useMemo(creaGioco, [])
  const [, ridisegna] = useReducer((n) => n + 1, 0)
  const tela = useRef(null)
  useEffect(() => {
    g.collega(ridisegna)
    if (import.meta.env.DEV) window.gioco = g
    return g.avvia(tela.current)
  }, [g])
  const Aperto = PANNELLI[g.pannello]
  return (
    <div className="gioco">
      <canvas ref={tela} />
      <Alto g={g} />
      <Basso g={g} />
      {Aperto && <Aperto g={g} />}
      {g.carta && (g.carta.ritorno ? <Ritorno g={g} /> : <Festa g={g} />)}
    </div>
  )
}

export const Fig = ({ g, id, lato = 26 }) => <img src={g.figure[id]} width={lato} height={lato} alt="" draggable="false" />
export const Asta = ({ q, chiaro = 0 }) => <span className="asta"><i className="avuto" style={{ width: Math.min(1, q + chiaro) * 100 + '%' }} /><i style={{ width: Math.min(1, q) * 100 + '%' }} /></span>

function Alto({ g }) {
  const p = g.p
  const m = missioneDi(p)
  const [ho, tot] = obiettivo(p)
  const ids = Object.keys(m.vuole || {})
  // della roba che manca, quella gia' pronta o in viaggio si vede piu' chiara
  const pronti = ids.reduce((n, id) => n + Math.min(manca(p, id), quanti(p, id) + inViaggio(p, id)), 0)
  const figura = m.compra ? 'mezzo_' + m.compra : m.lotto ? 'cartello' : ids.find((id) => manca(p, id)) || ids[0]
  const scorte = g.inVista(p.monete < 1e5 && g.vw > 370 ? 3 : 2)
  const qui = g.suggerimento?.dove === 'missione' ? ' qui' : ''
  return (
    <header>
      <button type="button" className={'meta' + qui} onClick={() => g.apri('missioni')}>
        <Fig g={g} id={figura} lato={42} />
        <span className="dice">
          <small>{missioni.fasi[p.fase - 1].nome}</small>
          <b>{m.testo}</b>
          <Asta q={ho / tot} chiaro={pronti / tot} />
        </span>
        <strong>{ids.length > 1 ? Math.floor((100 * ho) / tot) + '%' : cifra(ho) + '/' + cifra(tot)}</strong>
      </button>
      <div className="riga">
        <button type="button" className="pillola tondo" aria-label="Impostazioni" onClick={() => g.apri('altro')}><span className="tre" /></button>
        {scorte.length > 0 && (
          <button type="button" className="pillola" aria-label="Le tue scorte" onClick={() => g.apri('merci')}>
            {scorte.map((id) => <span key={id} className={spazio(p, id) <= 0 ? 'pieno' : ''}><Fig g={g} id={id} lato={24} />{cifra(quanti(p, id))}</span>)}
          </button>
        )}
        <button type="button" className="pillola soldi" aria-label="Monete" onClick={() => g.apri('merci')}><Fig g={g} id="moneta" lato={24} />{cifra(p.monete)}</button>
      </div>
      <div className="avvisi">{g.avvisi.map((a) => <p key={a.id}>{a.icona && <Fig g={g} id={a.icona} lato={24} />}{a.testo}</p>)}</div>
    </header>
  )
}

const Tasto = ({ g, figura, nome, scelto, segno, qui, conta, spento, onClick }) => (
  <button type="button" className={'presa' + (scelto ? ' scelta' : '') + (qui ? ' qui' : '') + (spento ? ' spenta' : '')} aria-pressed={!!scelto} onClick={onClick}>
    <Fig g={g} id={figura} lato={34} /><span>{nome}</span>{conta && <em>{conta}</em>}{segno && <u />}
  </button>
)

function Basso({ g }) {
  const p = g.p
  const { tipo, id } = g.mano
  const s = g.suggerimento
  if (tipo === 'edificio' || tipo === 'sposta') {
    const quale = tipo === 'edificio' ? id : p.celle[g.mano.i].id
    return (
      <footer>
        <div className="inMano">
          <p><b>{edifici[quale].nome}</b>{g.trascina?.no || 'Trascinala dove vuoi, poi conferma'}</p>
          <button type="button" className="tasto chiaro" onClick={g.smetti}>Lascia</button>
          {g.trascina && !g.trascina.no && <button type="button" className="tasto" onClick={g.confermaPosto}>Metti</button>}
        </div>
      </footer>
    )
  }
  if (tipo === 'nastro') {
    const f = g.filo
    return (
      <footer>
        <div className="inMano">
          <p><b>Nastri</b>{f ? (f.no || (f.via ? 'Lascia il dito: ' + f.prezzo + ' monete' : 'Tira, o tocca la macchina d\'arrivo')) : 'Tira da una macchina all\'altra. Un tocco su un nastro lo toglie.'}</p>
          <button type="button" className="tasto" onClick={g.smetti}>Fatto</button>
        </div>
      </footer>
    )
  }
  const semi = g.semiMiei()
  const unico = ha(p, 'seminatrice')
  const mezzo = p.mezzi.find((m) => !mezzi[m.id].da_solo)
  const costruzioni = Object.keys(edifici).filter((x) => ha(p, x))
  const nuove = g.novita.some((x) => edifici[x])
  return (
    <footer>
      <div className="sopraBarra">
        {s?.testo && !g.pannello ? <p className="consiglio">{s.testo}</p> : <span />}
        {p.fase > 1 && <button type="button" className="pillola tondo lente" aria-label={g.lontano ? 'Avvicina' : 'Vedi tutta la valle'} onClick={g.veduta}><i className={g.lontano ? 'piu' : 'meno'} /></button>}
      </div>
      {g.semi && <div className="semi">{semi.map((x) => <Tasto key={x} g={g} figura={x} nome={x === 'alberello' ? 'Alberi' : roba[x].nome} segno={g.novita.includes(x)} onClick={() => g.prendi({ tipo: 'seme', id: x })} />)}</div>}
      <nav className="barra">
        {!unico && <Tasto g={g} figura="zappa" nome="Zappa" scelto={tipo === 'zappa'} qui={s?.dove === 'zappa'} onClick={() => g.prendi({ tipo: 'zappa' })} />}
        <Tasto g={g} figura={tipo === 'seme' ? id : unico ? 'zappa' : 'rapa'} nome={unico ? 'Campi' : 'Semi'} scelto={tipo === 'seme' || g.semi} qui={s?.dove === 'semi'} segno={semi.some((x) => g.novita.includes(x))} onClick={g.apriSemi} />
        {ha(p, 'nastro') && <Tasto g={g} figura="nastro" nome="Nastri" qui={s?.dove === 'nastro'} segno={g.novita.includes('nastro')} onClick={() => g.prendi({ tipo: 'nastro' })} />}
        {costruzioni.length > 0 && <Tasto g={g} figura="martello" nome="Costruisci" qui={s?.dove === 'costruisci'} segno={nuove} onClick={() => { g.novita = g.novita.filter((x) => !edifici[x]); g.apri('costruisci') }} />}
        {mezzo
          ? <Tasto g={g} figura={'mezzo_' + mezzo.id} nome={mezzo.stato === 'fermo' ? 'Manda' : 'In viaggio'} qui={s?.dove === 'mezzi'} spento={mezzo.stato !== 'fermo'} onClick={g.manda} />
          : <Tasto g={g} figura={'mezzo_' + p.mezzi.at(-1).id} nome="Mezzi" onClick={() => g.apri('mezzi')} />}
      </nav>
    </footer>
  )
}
