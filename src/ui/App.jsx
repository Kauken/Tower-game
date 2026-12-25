import React, { useEffect, useMemo, useReducer, useRef } from 'react'
import { creaGioco } from '../game/gioco.js'
import { roba, natura, edifici, traguardi } from '../game/config.js'
import { ha, quanti, posti, attivi, consegnato } from '../game/partita.js'
import { nomeEra } from '../game/libro.js'
import { Traguardi, Costruisci, Banco, Magazzino, Scheda, Altro, Festa, Ritorno } from './pannelli.jsx'

const PANNELLI = { traguardi: Traguardi, costruisci: Costruisci, banco: Banco, magazzino: Magazzino, scheda: Scheda, altro: Altro }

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

function Alto({ g }) {
  const p = g.p
  const aperti = attivi(p)
  const haTutto = (x) => Object.entries(x.vuole).every(([id, n]) => consegnato(p, x, id) + quanti(p, id) >= n)
  const t = aperti.find(haTutto) || aperti[0]
  const pronto = haTutto(t)
  const cap = posti(p)
  const caselle = g.vw ? Math.floor((Math.min(640, g.vw) - 12 - 54) / 46) : 6
  const altri = aperti.length - 1
  return (
    <header>
      <div className="riga">
        <button type="button" className={'meta' + (pronto ? ' pronto' : '')} onClick={() => g.apri('traguardi')}>
          <span>
            <small>{nomeEra(p)}{altri > 0 && ', e ' + (altri > 1 ? 'altri ' + altri : 'un altro') + ' aperto'}</small>
            <b>{pronto ? 'Da consegnare: ' + t.nome : t.nome}</b>
            <span className="vuole">{Object.entries(t.vuole).map(([id, n]) => {
              const h = Math.min(n, consegnato(p, t, id) + quanti(p, id))
              return <i key={id} className={h >= n ? 'ok' : ''}><Fig g={g} id={id} lato={20} />{h}/{n}</i>
            })}</span>
          </span>
        </button>
        <button type="button" className="tondo" aria-label="Impostazioni" onClick={() => g.apri('altro')}><span className="tre" /></button>
      </div>
      {p.visti.length > 0 && (
        <div className="paniere">
          <button type="button" className="celle" aria-label="Apri il magazzino" onClick={() => g.apri('magazzino')}>
            {g.inVista(caselle).map((id) => <span key={id} className={quanti(p, id) >= cap && !roba[id].senza_limite ? 'pieno' : ''}><Fig g={g} id={id} lato={32} /><b>{quanti(p, id)}</b></span>)}
          </button>
          <button type="button" className="tondo" aria-label="Magazzino" onClick={() => g.apri('magazzino')}><Fig g={g} id="cesto" lato={32} /></button>
        </div>
      )}
      <div className="avvisi" role="status">{g.avvisi.map((a) => <p key={a.id}>{a.icona && <Fig g={g} id={a.icona} lato={22} />}{a.testo}</p>)}</div>
    </header>
  )
}

const MODI = {
  togli: () => ['Smonta', 'Tocca una costruzione: ti ridà tutto.'],
  sposta: (g, m) => ['Sposta: ' + edifici[g.p.celle[m.i].id].nome.toLowerCase(), 'Tocca il posto nuovo.'],
  giro: () => ['Disegna il giro', 'Striscia sui campi. Tornando all\'inizio gira in tondo.'],
  rotta: (g, m) => ['La rotta', 'Tocca le macchine da servire, in ordine: ' + (g.p.celle[m.i].tappe?.length || 0) + ' su ' + natura.dirigibile.tappe_massime + '.'],
  nastro: (g, m) => m.da === undefined ? ['Nastri: ne hai ' + quanti(g.p, 'nastro'), 'Tocca da dove parte la roba. Tocca un nastro per toglierlo.'] : ['Parte da: ' + edifici[g.p.celle[m.da].id].nome.toLowerCase(), 'Ora tocca dove deve arrivare.']
}

function Basso({ g }) {
  const p = g.p
  const m = g.mano
  const s = g.suggerimento
  const semi = Object.keys(natura.semi).filter((id) => ha(p, id))
  const seme = m.tipo === 'seme' ? m.id : semi.includes(g.ultimoSeme) ? g.ultimoSeme : semi.at(-1)
  const puoCostruire = Object.keys(edifici).some((id) => ha(p, id) && !edifici[id].decoro)
  const Presa = ({ mano, fig, nome, conta, scelta, qui, nuovo }) => (
    <button type="button" className={'presa' + (scelta ?? m.tipo === mano.tipo ? ' scelta' : '') + (qui ? ' qui' : '')} onClick={() => g.prendi(mano)}>
      <Fig g={g} id={fig} lato={40} />
      <span>{nome}</span>
      {conta != null && <em>{conta}</em>}
      {nuovo && <u />}
    </button>
  )
  const lente = <button type="button" className="tondo lente" aria-label="Vedi tutta la valle o torna vicino" onClick={g.veduta}><Fig g={g} id="lente" lato={32} /></button>
  const modo = m.tipo === 'edificio' ? [edifici[m.id].nome, edifici[m.id].dove || 'Tocca dove la vuoi.'] : MODI[m.tipo]?.(g, m)
  if (modo) return (
    <footer>
      <div className="sopraBarra"><span />{lente}</div>
      <div className="inMano">
        <Fig g={g} id={m.tipo === 'nastro' ? 'nastro' : m.tipo === 'togli' ? 'martello' : 'edificio_' + (m.id || p.celle[m.i].id)} lato={52} />
        <p><b>{modo[0]}</b>{modo[1]}</p>
        <button type="button" className="tasto chiaro" onClick={() => g.prendi(m)}>{m.tipo === 'giro' || m.tipo === 'sposta' ? 'Annulla' : 'Fatto'}</button>
      </div>
    </footer>
  )
  const novitaSemi = g.novita.some((x) => natura.semi[x])
  return (
    <footer>
      <div className="sopraBarra">
        {s && !g.pannello && !g.carta ? <p className="consiglio">{s.testo}</p> : <span />}
        {(p.fatti.length > 0 || p.visti.length > 0) && lente}
      </div>
      {m.tipo === 'seme' && semi.length > 1 && (
        <div className="semi">
          {semi.map((id) => (
            <button type="button" key={id} ref={m.id === id ? (x) => x && !x.visto && (x.visto = true, x.scrollIntoView({ inline: 'nearest', block: 'nearest' })) : null} className={'presa' + (m.id === id ? ' scelta' : '') + (s?.dove === id ? ' qui' : '')} onClick={() => m.id !== id && g.prendi({ tipo: 'seme', id })}>
              <Fig g={g} id={id} lato={36} /><span>{natura.semi[id].nome}</span><em>{quanti(p, id)}</em>{g.novita.includes(id) && <u />}
            </button>
          ))}
        </div>
      )}
      {(ha(p, 'zappa') || puoCostruire) && (
        <div className="barra">
          <div className="prese">
            {ha(p, 'zappa') && Presa({ mano: { tipo: 'zappa' }, fig: 'zappa', nome: 'Zappa', qui: s?.dove === 'zappa', nuovo: g.novita.includes('zappa') })}
            {seme && Presa({ mano: { tipo: 'seme', id: seme }, fig: seme, nome: semi.length > 1 ? 'Semi' : natura.semi[seme].nome, qui: natura.semi[s?.dove] && m.tipo !== 'seme', nuovo: novitaSemi })}
            {(quanti(p, 'ghianda') > 0 || m.tipo === 'ghianda') && Presa({ mano: { tipo: 'ghianda' }, fig: 'ghianda', nome: 'Ghiande', conta: quanti(p, 'ghianda'), qui: s?.dove === 'ghianda' })}
            {ha(p, 'nastro') && Presa({ mano: { tipo: 'nastro' }, fig: 'nastro', nome: 'Nastri', conta: quanti(p, 'nastro'), qui: s?.dove === 'nastro', nuovo: g.novita.includes('nastro') })}
          </div>
          {puoCostruire && (
            <button type="button" className={'costruisci' + (s?.dove === 'costruisci' ? ' qui' : '')} onClick={() => g.apri('costruisci')}>
              <Fig g={g} id="martello" lato={40} /><span>Costruisci</span>
              {g.novita.some((x) => edifici[x]) && <u />}
            </button>
          )}
        </div>
      )}
    </footer>
  )
}
