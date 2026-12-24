import React, { useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { creaGioco } from '../game/gioco.js'
import { roba, natura, edifici, ricette, traguardi } from '../game/config.js'
import { ha, quanti, posti, attivi, consegnato, forza, divieto, bastano } from '../game/partita.js'

export default function App() {
  const g = useMemo(creaGioco, [])
  const [, ridisegna] = useReducer((n) => n + 1, 0)
  const tela = useRef(null)
  useEffect(() => {
    g.collega(ridisegna)
    if (import.meta.env.DEV) window.gioco = g
    return g.avvia(tela.current)
  }, [g])
  return (
    <div className="gioco">
      <canvas ref={tela} />
      <Alto g={g} />
      <Basso g={g} />
      {g.pannello === 'traguardi' && <Traguardi g={g} />}
      {g.pannello === 'costruisci' && <Costruisci g={g} />}
      {g.pannello === 'banco' && <Banco g={g} />}
      {g.pannello === 'altro' && <Altro g={g} />}
      {g.carta && <Festa g={g} />}
    </div>
  )
}

const Fig = ({ g, id, lato = 26 }) => <img src={g.figure[id]} width={lato} height={lato} alt="" draggable="false" />

function Alto({ g }) {
  const p = g.p
  const t = attivi(p)[0]
  const pronto = attivi(p).some((x) => Object.entries(x.vuole).every(([id, n]) => consegnato(p, x, id) + quanti(p, id) >= n))
  const cose = p.visti.filter((id) => roba[id]).slice().reverse()
  const cap = posti(p)
  return (
    <header>
      <div className="riga">
        <button type="button" className={'meta' + (pronto ? ' pronto' : '')} onClick={() => g.apri('traguardi')}>
          <img className="viso" src={g.figure.grande?.[Math.min(2, p.era - 1)]} alt="" />
          <span>
            <small>{traguardi.ere[p.era - 1].nome}</small>
            <b>{pronto ? 'Pronto da consegnare!' : t ? t.nome : 'La valle è tua'}</b>
            {t && <span className="vuole">{Object.entries(t.vuole).map(([id, n]) => {
              const h = Math.min(n, consegnato(p, t, id) + quanti(p, id))
              return <i key={id} className={h >= n ? 'ok' : ''}><Fig g={g} id={id} lato={18} />{h}/{n}</i>
            })}</span>}
          </span>
        </button>
        <button type="button" className="tondo" aria-label="Altro" onClick={() => g.apri('altro')}><span className="tre" /></button>
      </div>
      <div className="paniere" aria-label="Il paniere">
        {cose.map((id) => <span key={id} className={quanti(p, id) >= cap && !roba[id].senza_limite ? 'pieno' : ''}><Fig g={g} id={id} lato={24} />{quanti(p, id)}</span>)}
      </div>
      <div className="avvisi">{g.avvisi.map((a) => <p key={a.id}>{a.icona && <Fig g={g} id={a.icona} lato={22} />}{a.testo}</p>)}</div>
    </header>
  )
}

function Basso({ g }) {
  const p = g.p
  const m = g.mano
  const s = g.suggerimento
  const semi = Object.keys(natura.semi).filter((id) => ha(p, id))
  const puoCostruire = Object.keys(edifici).some((id) => ha(p, id))
  const Presa = ({ mano, fig, nome, conta }) => {
    const chiave = mano.id || mano.tipo
    return (
      <button type="button" className={'presa' + (m.tipo === mano.tipo && m.id === mano.id ? ' scelta' : '') + (s?.dove === chiave ? ' qui' : '')} onClick={() => g.prendi(mano)}>
        <Fig g={g} id={fig} lato={38} />
        <span>{nome}</span>
        {conta != null && <em>{conta}</em>}
        {g.novita.includes(chiave) && <u />}
      </button>
    )
  }
  if (m.tipo === 'edificio' || m.tipo === 'togli') return (
    <footer>
      <div className="inMano">
        {m.id && <Fig g={g} id={'edificio_' + m.id} lato={52} />}
        <p>{m.id ? <><b>{edifici[m.id].nome}</b>{edifici[m.id].dove || 'Tocca dove la vuoi.'}</> : <><b>Riprendi</b>Tocca una costruzione: ti ridà tutto.</>}</p>
        <button type="button" className="tasto chiaro" onClick={() => g.prendi(m)}>Fatto</button>
      </div>
    </footer>
  )
  return (
    <footer>
      {s && !g.pannello && !g.carta && <p className="consiglio">{s.testo}</p>}
      {(ha(p, 'zappa') || puoCostruire) && (
        <div className="barra">
          <div className="prese">
            {ha(p, 'zappa') && Presa({ mano: { tipo: 'zappa' }, fig: 'zappa', nome: 'Zappa' })}
            {semi.map((id) => <React.Fragment key={id}>{Presa({ mano: { tipo: 'seme', id }, fig: id, nome: natura.semi[id].nome })}</React.Fragment>)}
            {(quanti(p, 'ghianda') > 0 || m.tipo === 'ghianda') && Presa({ mano: { tipo: 'ghianda' }, fig: 'ghianda', nome: 'Ghiande', conta: quanti(p, 'ghianda') })}
          </div>
          {puoCostruire && (
            <button type="button" className={'costruisci' + (s?.dove === 'costruisci' ? ' qui' : '')} onClick={() => g.apri('costruisci')}>
              <Fig g={g} id="martello" lato={38} /><span>Costruisci</span>
              {g.novita.some((x) => edifici[x]) && <u />}
            </button>
          )}
        </div>
      )}
    </footer>
  )
}

function Pannello({ g, titolo, sotto, children }) {
  return (
    <div className="velo" onPointerDown={(e) => e.target === e.currentTarget && g.chiudi()}>
      <section role="dialog" aria-label={titolo}>
        <div className="testa">
          <div><h2>{titolo}</h2>{sotto && <p>{sotto}</p>}</div>
          <button type="button" className="tondo" aria-label="Chiudi" onClick={g.chiudi}><span className="ics" /></button>
        </div>
        <div className="corpo">{children}</div>
      </section>
    </div>
  )
}

const Costo = ({ g, costo }) => (
  <span className="costo">{Object.entries(costo).map(([id, n]) => <i key={id} className={quanti(g.p, id) >= n ? 'ok' : ''} title={roba[id].nome}><Fig g={g} id={id} lato={22} />{quanti(g.p, id)}/{n}</i>)}</span>
)

function Traguardi({ g }) {
  const p = g.p
  const ora = attivi(p)
  const fatti = traguardi.elenco.filter((t) => p.fatti.includes(t.id))
  return (
    <Pannello g={g} titolo="Il Grande Albero" sotto={traguardi.ere[p.era - 1].nome + '. ' + fatti.length + ' traguardi raggiunti.'}>
      {ora.map((t) => {
        const puo = Object.entries(t.vuole).some(([id, n]) => consegnato(p, t, id) < n && quanti(p, id) > 0)
        return (
          <article key={t.id} className={t.grande ? 'grande' : ''}>
            <div className="parla"><img src={g.figure.grande[Math.min(2, p.era - 1)]} alt="" /><p>“{t.testo}”</p></div>
            <h3>{t.nome}</h3>
            {Object.entries(t.vuole).map(([id, n]) => {
              const dato = consegnato(p, t, id)
              const altri = Math.min(n - dato, quanti(p, id))
              return (
                <div className="voce" key={id}>
                  <Fig g={g} id={id} lato={34} />
                  <div><span>{roba[id].nome}<b>{dato + altri}/{n}</b></span>
                    <div className="asta"><i style={{ width: (100 * (dato + altri)) / n + '%' }} className="avuto" /><i style={{ width: (100 * dato) / n + '%' }} /></div></div>
                </div>
              )
            })}
            <p className="premio"><small>In cambio</small>{t.premio}</p>
            <button type="button" className="tasto" disabled={!puo} onClick={() => g.consegna(t.id)}>{puo ? 'Consegna' : 'Ti manca ancora tutto'}</button>
          </article>
        )
      })}
      {!ora.length && <article><h3>Per ora è tutto</h3><p>{traguardi.ere[2].testo}</p></article>}
    </Pannello>
  )
}

function Costruisci({ g }) {
  const p = g.p
  const f = forza(p)
  const aperti = Object.keys(edifici).filter((id) => ha(p, id))
  return (
    <Pannello g={g} titolo="Costruisci" sotto={f.data ? 'Forza del ruscello: ' + f.usata + ' usata su ' + f.data : 'Smontare ti ridà sempre tutto.'}>
      {aperti.map((id) => {
        const e = edifici[id]
        const no = divieto(p, id)
        return (
          <button type="button" key={id} className={'edificio' + (no ? ' no' : '')} onClick={() => (no ? g.avvisa(no) : g.prendi({ tipo: 'edificio', id }))}>
            <Fig g={g} id={'edificio_' + id} lato={78} />
            <span>
              <b>{e.nome}{g.novita.includes(id) && <em>nuovo</em>}</b>
              <small>{e.testo}{e.usa ? ' Usa ' + e.usa + ' di forza.' : ''}</small>
              <Costo g={g} costo={e.costo} />
            </span>
          </button>
        )
      })}
      <button type="button" className="tasto chiaro" onClick={() => g.prendi({ tipo: 'togli' })}>Sposta o togli una costruzione</button>
    </Pannello>
  )
}

function Banco({ g }) {
  return (
    <Pannello g={g} titolo="Banco da lavoro" sotto="Tieni premuto per fabbricarne tante.">
      {Object.keys(ricette).filter((id) => ha(g.p, id)).map((id) => <Ricetta key={id} g={g} id={id} />)}
    </Pannello>
  )
}
function Ricetta({ g, id }) {
  const r = ricette[id]
  const [fa, setFa] = useState(false)
  useEffect(() => {
    if (!fa) return
    const k = setInterval(() => g.fabbrica(id) || setFa(false), r.s * 1000)
    return () => clearInterval(k)
  }, [fa])
  const puo = bastano(g.p, r.dentro)
  const basta = () => setFa(false)
  return (
    <div className={'ricetta' + (fa ? ' fa' : '')}>
      <Fig g={g} id={id} lato={52} />
      <div><b>{roba[id].nome} <small>ne hai {quanti(g.p, id)}</small></b><Costo g={g} costo={r.dentro} /></div>
      <button type="button" className="tasto" disabled={!puo && !fa} style={{ '--s': r.s + 's' }} onPointerDown={() => setFa(true)} onPointerUp={basta} onPointerLeave={basta} onPointerCancel={basta} onContextMenu={(e) => e.preventDefault()}
        onKeyDown={(e) => e.key === 'Enter' && g.fabbrica(id)}><span>Tieni</span></button>
    </div>
  )
}

function Altro({ g }) {
  const [sicuro, setSicuro] = useState(false)
  const s = g.suono.scelte
  return (
    <Pannello g={g} titolo="Vallechiara" sotto="La valle si salva da sola.">
      <button type="button" className="tasto chiaro" onClick={() => g.cambiaSuono('musica')}>Musica: {s.musica ? 'accesa' : 'spenta'}</button>
      <button type="button" className="tasto chiaro" onClick={() => g.cambiaSuono('effetti')}>Suoni: {s.effetti ? 'accesi' : 'spenti'}</button>
      {sicuro
        ? <article><p>Perdi tutta la valle e riparti dal prato incolto. Sicuro?</p><button type="button" className="tasto" onClick={g.ricomincia}>Sì, ricomincia da capo</button><button type="button" className="tasto chiaro" onClick={() => setSicuro(false)}>No, tienila</button></article>
        : <button type="button" className="tasto chiaro" onClick={() => setSicuro(true)}>Ricomincia da capo</button>}
      <p className="nota">Un dito sulle cose lavora, sul prato sposta la vista. Due dita allontanano e avvicinano.</p>
      <p className="nota">Caratteri Baloo 2 e Nunito, licenza SIL Open Font.</p>
    </Pannello>
  )
}

const NOMI = { zappa: ['zappa', 'Zappa'], falce2: ['falce', 'Falce larga'], acqua2: ['acqua', 'Annaffiatoio largo'], cesto2: ['cesto', 'Cesto largo'], ascia2: ['ascia', 'Ascia affilata'] }
const nomeDi = (id) => NOMI[id] || (edifici[id] ? ['edificio_' + id, edifici[id].nome] : [id, natura.semi[id] ? 'Semi: ' + natura.semi[id].nome.toLowerCase() : 'Ricetta: ' + roba[id].nome.toLowerCase()])

function Festa({ g }) {
  const { traguardo: t, era } = g.carta
  return (
    <div className={'velo festa' + (era ? ' era' : '')}>
      <section role="dialog" aria-label={t.nome}>
        {era ? <img className="albero" src={g.figure.grande[Math.min(2, era - 1)]} alt="" /> : null}
        <p>{era ? 'Si è svegliato!' : 'Traguardo raggiunto'}</p>
        <h1>{era ? traguardi.ere[era - 1].nome : t.nome}</h1>
        {era ? <p>{traguardi.ere[era - 1].testo}</p> : null}
        {t.sblocca.length ? <div className="doni">{t.sblocca.map((id, k) => {
          const [fig, nome] = nomeDi(id)
          return <span key={id} style={{ animationDelay: 0.15 + k * 0.12 + 's' }}><Fig g={g} id={fig} lato={edifici[id] ? 84 : 60} />{nome}</span>
        })}</div> : null}
        <button type="button" className="tasto" onClick={g.chiudi}>{era ? 'Andiamo!' : 'Che bello!'}</button>
      </section>
    </div>
  )
}
