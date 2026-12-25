import React, { useEffect, useMemo, useReducer, useRef } from 'react'
import { creaGioco } from '../game/gioco.js'
import { roba, edifici, animali, bottega, NOVITA } from '../game/config.js'
import { ha, quanti, spazio } from '../game/partita.js'
import { missioneDi, obiettivo } from '../game/mercato.js'
import { Missioni, Costruisci, Bottega, Merci, Mercato, Paese, Persone, Scheda, Lotto, Altro, Capitolo, Ritorno } from './pannelli.jsx'

const PANNELLI = { missioni: Missioni, costruisci: Costruisci, bottega: Bottega, merci: Merci, mercato: Mercato, paese: Paese, persone: Persone, scheda: Scheda, lotto: Lotto, altro: Altro }
export const cifra = (n) => Math.floor(n).toLocaleString('it-IT', { useGrouping: 'always' })
export const nomeDi = (id) => edifici[id]?.nome || animali[id]?.nome || NOVITA[id]?.[0] || roba[id]?.nome || id
export const figuraDi = (id) => (edifici[id] ? 'edificio_' + id : animali[id] ? 'bestia_' + id : NOVITA[id] && !roba[id] ? NOVITA[id][1] : id)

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
      {g.carta && (g.carta.ritorno ? <Ritorno g={g} /> : <Capitolo g={g} />)}
    </div>
  )
}

export const Fig = ({ g, id, lato = 26 }) => <img src={g.figure[id]} width={lato} height={lato} alt="" draggable="false" />
export const Asta = ({ q }) => <span className="asta"><i style={{ width: Math.max(0, Math.min(1, q)) * 100 + '%' }} /></span>

// La figura che racconta il traguardo.
const DI_CHE = { fiducia: 'bestia_gallina', ordini: 'lettera', persone: 'persona_contadina', terreni: 'cartello', semi: 's_rapa', paese: 'locanda' }
export const figuraMeta = (m) => {
  if (m.stelle) return 'locanda'
  const [[q, n]] = Object.entries(m.vuole)
  const [tipo, che] = q.split(':')
  return tipo === 'mezzo' ? 'mezzo_' + n : che ? figuraDi(che) : DI_CHE[tipo]
}

function Alto({ g }) {
  const p = g.p
  const m = missioneDi(p)
  const [ho, tot] = obiettivo(p)
  const scorte = g.inVista(p.monete < 1e5 && g.vw > 370 ? 3 : 2)
  const f = g.festa
  return (
    <header>
      <button type="button" className={'meta' + (g.suggerimento?.dove === 'mezzo' ? ' qui' : '')} onClick={() => g.apri(g.suggerimento?.dove === 'mezzo' ? 'mercato' : 'missioni')}>
        <Fig g={g} id={figuraMeta(m)} lato={42} />
        <span className="dice">
          <small>{m.nome}</small>
          <b>{m.testo}</b>
          <Asta q={ho / tot} />
        </span>
        <strong>{cifra(ho)}/{cifra(tot)}</strong>
      </button>
      <div className="riga">
        <button type="button" className="pillola tondo" aria-label="Impostazioni" onClick={() => g.apri('altro')}><span className="tre" /></button>
        {scorte.length > 0 && (
          <button type="button" className="pillola" aria-label="La tua roba" onClick={() => g.apri('merci')}>
            {scorte.map((id) => <span key={id} className={spazio(p, id) <= 0 ? 'pieno' : ''}><Fig g={g} id={id} lato={24} />{cifra(quanti(p, id))}</span>)}
          </button>
        )}
        {(p.monete > 0 || ha(p, 'cassetta')) && <button type="button" className="pillola soldi" aria-label="Monete" onClick={() => g.apri('merci')}><Fig g={g} id="moneta" lato={24} />{cifra(p.monete)}</button>}
      </div>
      {f ? (
        <button type="button" className="banda" onClick={() => { g.festa = null; g.ridisegna() }}>
          <b>{f.titolo}</b><span>{f.testo}</span>
          {f.sblocca?.length > 0 && <span className="nuove">{f.sblocca.map((x) => <i key={x}><Fig g={g} id={figuraDi(x)} lato={36} />{nomeDi(x)}</i>)}</span>}
        </button>
      ) : <div className="avvisi">{g.avvisi.map((a) => <p key={a.id}>{a.icona && <Fig g={g} id={a.icona} lato={24} />}{a.testo}</p>)}</div>}
    </header>
  )
}

const Tasto = ({ g, figura, nome, scelto, segno, qui, conta, onClick }) => (
  <button type="button" className={'presa' + (scelto ? ' scelta' : '') + (qui ? ' qui' : '')} aria-pressed={!!scelto} onClick={onClick}>
    <Fig g={g} id={figura} lato={34} /><span>{nome}</span>{conta !== undefined && <em>{conta}</em>}{segno && <u />}
  </button>
)

// In quale tasto si trova una cosa appena arrivata.
const posto = (x) => (edifici[x] && !edifici[x].fisso ? 'costruisci' : animali[x] || bottega[x] || x === 'sempre' ? 'bottega' : ['ordini', 'opere'].includes(x) ? 'paese' : x === 'persone' ? 'persone' : null)

function Basso({ g }) {
  const p = g.p
  const { tipo, id } = g.mano
  const s = g.suggerimento
  if (tipo === 'edificio' || tipo === 'sposta') {
    const quale = tipo === 'edificio' ? id : p.celle[g.mano.i].id
    return (
      <footer>
        <div className="inMano">
          <p><b>{edifici[quale].nome}</b>{g.trascina?.no || 'Trascina dove vuoi, poi conferma'}</p>
          <button type="button" className="tasto chiaro" onClick={g.smetti}>{tipo === 'edificio' && !g.trascina ? 'Fatto' : 'Lascia'}</button>
          {g.trascina && !g.trascina.no && <button type="button" className="tasto" onClick={g.confermaPosto}>Metti</button>}
        </div>
      </footer>
    )
  }
  const nuovo = (dove) => g.novita.some((x) => posto(x) === dove)
  const apri = (dove) => () => {
    g.visto(...g.novita.filter((x) => posto(x) === dove))
    g.apri(dove)
  }
  const inMano = tipo === 'sacca'
  const pieno = p.ordini.some((o) => Object.entries(o.vuole).every(([k, n]) => (o.dati[k] || 0) + quanti(p, k) >= n))
  return (
    <footer>
      <div className="sopraBarra">
        {s?.testo && !g.pannello && !g.festa ? <p className="consiglio">{s.testo}</p> : <span />}
        {p.lotti.length > 1 && <button type="button" className="pillola tondo lente" aria-label={g.lontano ? 'Avvicina' : 'Vedi tutta la valle'} onClick={g.veduta}><i className={g.lontano ? 'piu' : 'meno'} /></button>}
      </div>
      {g.sacca && <div className="semi">{g.nellaSacca().map((x) => <Tasto key={x} g={g} figura={x} nome={roba[x].corto || roba[x].nome.replace('Semi di ', '')} conta={cifra(quanti(p, x))} segno={g.novita.includes(x)} onClick={() => g.prendi({ tipo: 'sacca', id: x })} />)}</div>}
      <nav className="barra">
        <Tasto g={g} figura={inMano ? id : 'sacca'} nome={inMano ? 'Posa' : 'Sacca'} conta={inMano ? cifra(quanti(p, id)) : undefined} scelto={inMano || g.sacca} qui={s?.dove === 'sacca' && !g.sacca} onClick={g.apriSacca} />
        {Object.keys(edifici).some((x) => !edifici[x].fisso && ha(p, x)) && <Tasto g={g} figura="martello" nome="Costruisci" qui={s?.dove === 'costruisci'} segno={nuovo('costruisci')} onClick={apri('costruisci')} />}
        {ha(p, 'bottega') && <Tasto g={g} figura="moneta" nome="Bottega" qui={s?.dove === 'bottega'} segno={nuovo('bottega')} onClick={apri('bottega')} />}
        {ha(p, 'ordini') && <Tasto g={g} figura="lettera" nome="Paese" qui={s?.dove === 'paese'} segno={nuovo('paese') || pieno} onClick={apri('paese')} />}
        {ha(p, 'persone') && <Tasto g={g} figura="persona_contadina" nome="Persone" qui={s?.dove === 'persone'} segno={nuovo('persone')} onClick={apri('persone')} />}
      </nav>
    </footer>
  )
}
