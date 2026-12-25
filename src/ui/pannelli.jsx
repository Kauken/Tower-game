import React, { useEffect, useState } from 'react'
import { roba, natura, edifici, ricette, traguardi } from '../game/config.js'
import { ha, quanti, posti, attivi, consegnato, forza, divieto, bastano, ricettaDi, perche } from '../game/partita.js'
import { nodo } from '../game/trasporti.js'
import { daDove, serveA, nomeEra } from '../game/libro.js'
import { Fig } from './App.jsx'

function Pannello({ g, titolo, sotto, figura, children }) {
  return (
    <div className="velo" onPointerDown={(e) => e.target === e.currentTarget && g.chiudi()}>
      <section role="dialog" aria-label={titolo}>
        <div className="testa">
          {figura}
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

export function Traguardi({ g }) {
  const p = g.p
  const fatti = traguardi.elenco.filter((t) => p.fatti.includes(t.id))
  const [aiuto, setAiuto] = useState(null)
  return (
    <Pannello g={g} titolo={nomeEra(p)} sotto={fatti.length + ' traguardi su ' + traguardi.elenco.length + (p.fioriture ? ', ' + p.fioriture + ' fioriture' : '')} figura={<img className="viso" src={g.figure.grande[Math.min(4, p.era - 1)]} alt="" />}>
      {attivi(p).map((t) => {
        const puo = Object.entries(t.vuole).some(([id, n]) => consegnato(p, t, id) < n && quanti(p, id) > 0)
        return (
          <article key={t.id} className={t.grande ? 'grande' : ''}>
            <h3>{t.nome}</h3>
            <p className="pagina"><Fig g={g} id="quaderno" lato={30} />{t.testo}</p>
            {Object.entries(t.vuole).map(([id, n]) => {
              const dato = consegnato(p, t, id)
              const altri = Math.min(n - dato, quanti(p, id))
              const k = t.id + id
              return (
                <button type="button" className="voce" key={id} aria-expanded={aiuto === k} onClick={() => setAiuto(aiuto === k ? null : k)}>
                  <Fig g={g} id={id} lato={34} />
                  <span><span className="due">{roba[id].nome}<b>{dato + altri}/{n}</b></span>
                    <span className="asta"><i style={{ width: (100 * (dato + altri)) / n + '%' }} className="avuto" /><i style={{ width: (100 * dato) / n + '%' }} /></span>
                    {aiuto === k && <small>{daDove(p, id)}</small>}</span>
                </button>
              )
            })}
            <p className="premio"><small>In cambio</small>{t.premio}</p>
            <button type="button" className="tasto" disabled={!puo} onClick={() => g.consegna(t.id)}>{puo ? 'Consegna' : 'Non hai ancora niente'}</button>
          </article>
        )
      })}
      {fatti.length > 0 && <details><summary>Il quaderno di chi c'era prima</summary>{fatti.map((t) => <p key={t.id}><b>{t.nome}.</b> {t.testo}</p>)}</details>}
    </Pannello>
  )
}

const GRUPPI = [['lavoro', 'Macchine'], ['aiuti', 'Aiuti'], ['abbellire', 'Abbellire']]
export function Costruisci({ g }) {
  const p = g.p
  const f = forza(p)
  const aperti = Object.keys(edifici).filter((id) => ha(p, id))
  const nuovo = aperti.find((id) => g.novita.includes(id))
  const [scelto, setScelto] = useState(nuovo ? edifici[nuovo].gruppo : g.gruppo || 'lavoro')
  g.gruppo = scelto
  const qui = aperti.filter((id) => edifici[id].gruppo === scelto).reverse()
  return (
    <Pannello g={g} titolo="Costruisci" sotto={f.data ? 'Forza: ' + (f.data - f.usata) + ' libera su ' + f.data : 'Smontare ridà sempre tutto.'}>
      <div className="schede" role="tablist">{GRUPPI.map(([id, nome]) => <button type="button" role="tab" aria-selected={scelto === id} key={id} onClick={() => setScelto(id)}>{nome}{aperti.some((x) => edifici[x].gruppo === id && g.novita.includes(x)) && <u />}</button>)}</div>
      {qui.map((id) => {
        const e = edifici[id]
        const no = divieto(p, id)
        return (
          <button type="button" key={id} className={'edificio' + (no ? ' no' : '')} onClick={() => (no ? g.avvisa(no) : g.prendi({ tipo: 'edificio', id }))}>
            <Fig g={g} id={'edificio_' + id} lato={70} />
            <span>
              <b>{e.nome}{g.novita.includes(id) && <em>nuovo</em>}</b>
              <small>{e.testo}{e.usa ? ' Usa ' + e.usa + ' di forza.' : ''}</small>
              <Costo g={g} costo={e.costo} />
            </span>
          </button>
        )
      })}
      {!qui.length && <p className="nota">Ancora niente. Si sblocca con i traguardi.</p>}
      <button type="button" className="tasto chiaro" onClick={() => g.prendi({ tipo: 'togli' })}>Smonta qualcosa</button>
      <p className="nota">Per spostare una costruzione, tieni il dito su di lei.</p>
    </Pannello>
  )
}

export function Banco({ g }) {
  const i = g.p.celle.findIndex((o) => o?.id === 'banco')
  return (
    <Pannello g={g} titolo="Banco da lavoro" sotto="Tieni premuto per fabbricarne tante.">
      {Object.keys(ricette).filter((id) => ha(g.p, id)).map((id) => <Ricetta key={id} g={g} id={id} />)}
      {i >= 0 && <button type="button" className="tasto chiaro" onClick={() => g.prendi({ tipo: 'sposta', i })}>Sposta il banco</button>}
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
      <Fig g={g} id={id} lato={48} />
      <div><b>{roba[id].nome}{r.fuori[id] > 1 && ' x' + r.fuori[id]} <small>ne hai {quanti(g.p, id)}</small></b><Costo g={g} costo={r.dentro} /></div>
      <button type="button" className="tasto" disabled={!puo && !fa} style={{ '--s': r.s + 's' }} onPointerDown={() => setFa(true)} onPointerUp={basta} onPointerLeave={basta} onPointerCancel={basta} onContextMenu={(e) => e.preventDefault()}
        onKeyDown={(e) => e.key === 'Enter' && g.fabbrica(id)}><span>Tieni</span></button>
    </div>
  )
}

export function Magazzino({ g }) {
  const p = g.p
  const cap = posti(p)
  const cose = Object.keys(roba).filter((id) => p.visti.includes(id))
  const [id, setId] = useState(g.inVista(1)[0])
  const serve = serveA(p, id)
  const ritmo = g.alMinuto(id)
  return (
    <Pannello g={g} titolo="Magazzino" sotto={cap + ' posti per ogni cosa'}>
      <article className="cosa">
        <Fig g={g} id={id} lato={64} />
        <div><h3>{roba[id].nome} <b>{quanti(p, id)}</b></h3><p>{roba[id].testo}</p></div>
        <p><b>Da dove.</b> {daDove(p, id)}</p>
        <p><b>Serve a.</b> {serve.length ? serve.join(', ') : 'Per ora niente.'}</p>
        <p>{ritmo ? 'Ne sono entrate ' + ritmo + ' nell\'ultimo minuto.' : 'Nell\'ultimo minuto non ne sono entrate.'}</p>
      </article>
      <div className="griglia">
        {cose.map((x) => <button type="button" key={x} aria-label={roba[x].nome + ' ' + quanti(p, x)} aria-pressed={x === id} className={quanti(p, x) >= cap && !roba[x].senza_limite ? 'pieno' : ''} onClick={() => setId(x)}><Fig g={g} id={x} lato={36} /><b>{quanti(p, x)}</b></button>)}
      </div>
    </Pannello>
  )
}

// La scheda di una costruzione: cosa fa, cosa le manca, cosa le si puo' chiedere.
export function Scheda({ g }) {
  const p = g.p
  const i = g.scheda
  const o = p.celle[i]
  if (o?.t !== 'edificio') return null
  const e = edifici[o.id]
  const q = ricettaDi(o)
  const nastri = p.nastri.filter((n) => n.da === i || n.a === i).length
  const mossa = q || e.mietitrice || e.custode || e.dirigibile
  const stato = q || e.officina ? perche(p, i, o) : e.mietitrice ? (o.ferma ? 'L\'hai fermata tu' : o.giro ? 'Sta girando' : 'Non ha ancora un giro') : e.dirigibile ? (o.tappe?.length ? o.tappe.length + ' tappe' : 'Non ha ancora tappe') : e.testo
  return (
    <Pannello g={g} titolo={e.nome} sotto={stato} figura={<Fig g={g} id={'edificio_' + o.id} lato={64} />}>
      {e.officina && (
        <article><h3>Cosa fabbrica</h3><div className="griglia">{Object.keys(ricette).filter((id) => ha(p, id)).map((id) => <button type="button" key={id} aria-label={roba[id].nome} aria-pressed={o.fa === id} onClick={() => g.scegliLavoro(i, id)}><Fig g={g} id={id} lato={36} /></button>)}</div>
          {o.fa && <p>{roba[o.fa].nome}: {quanti(p, o.fa)} nel magazzino.</p>}</article>
      )}
      {q && (
        <article className="catena">
          {Object.entries(q.dentro).map(([id, n]) => <span key={id}><Fig g={g} id={id} lato={40} /><b>{n}</b><small>dentro {o.dentro[id] || 0}/{e.capienza}</small></span>)}
          <span className="freccia"><b>{+q.s.toFixed(1)} s</b><span className="asta"><i style={{ width: 100 * o.fatto + '%' }} /></span></span>
          {Object.entries(q.fuori).map(([id, n]) => <span key={id}><Fig g={g} id={id} lato={40} /><b>{n}</b><small>pronti {o.fuori[id] || 0}/{e.capienza}</small></span>)}
        </article>
      )}
      {(q || !mossa) && e.usa ? <p className="nota">Usa {e.usa} di forza.</p> : null}
      {e.mietitrice && <button type="button" className="tasto" onClick={() => g.prendi({ tipo: 'giro', i })}>{o.giro ? 'Ridisegna il giro' : 'Disegna il giro'}</button>}
      {e.dirigibile && <button type="button" className="tasto" onClick={() => g.prendi({ tipo: 'rotta', i })}>Scegli le tappe</button>}
      {(e.mietitrice || e.dirigibile || e.custode) && <p className="nota">{e.testo}</p>}
      {ha(p, 'nastro') && nodo(o) && <button type="button" className="tasto chiaro" onClick={() => g.prendi({ tipo: 'nastro', da: i })}>Fai partire un nastro da qui</button>}
      {nastri > 0 && <button type="button" className="tasto chiaro" onClick={() => g.staccaNastri(i)}>{nastri > 1 ? 'Togli i suoi ' + nastri + ' nastri' : 'Togli il suo nastro'}</button>}
      <div className="coppia">
        {mossa && <button type="button" className="tasto chiaro" onClick={() => g.ferma(i)}>{o.ferma ? 'Riavvia' : 'Ferma'}</button>}
        <button type="button" className="tasto chiaro" onClick={() => g.prendi({ tipo: 'sposta', i })}>Sposta</button>
        <button type="button" className="tasto chiaro" onClick={() => g.smonta(i)}>Smonta</button>
      </div>
    </Pannello>
  )
}

export function Altro({ g }) {
  const [sicuro, setSicuro] = useState(false)
  const s = g.suono.scelte
  return (
    <Pannello g={g} titolo="Vallechiara" sotto="La valle si salva da sola.">
      <div className="coppia">
        <button type="button" className="tasto chiaro" onClick={() => g.cambiaSuono('musica')}>Musica: {s.musica ? 'sì' : 'no'}</button>
        <button type="button" className="tasto chiaro" onClick={() => g.cambiaSuono('effetti')}>Suoni: {s.effetti ? 'sì' : 'no'}</button>
      </div>
      <article className="comandi">
        <h3>I comandi</h3>
        <p><b>Striscia</b> sulle cose per lavorarle.</p>
        <p><b>Trascina</b> il prato vuoto per spostarti, o usa due dita ovunque.</p>
        <p><b>Tocca</b> una macchina per svuotarla e riempirla.</p>
        <p><b>Tieni premuta</b> una costruzione per aprirne la scheda.</p>
        <p><b>La lente</b> mostra tutta la valle.</p>
      </article>
      {sicuro
        ? <article><p>Perdi tutta la valle e riparti dal prato incolto. Sicuro?</p><button type="button" className="tasto" onClick={g.ricomincia}>Sì, ricomincia da capo</button><button type="button" className="tasto chiaro" onClick={() => setSicuro(false)}>No, tienila</button></article>
        : <button type="button" className="tasto chiaro" onClick={() => setSicuro(true)}>Ricomincia da capo</button>}
      <p className="nota">Carattere Jersey 10, licenza SIL Open Font.</p>
    </Pannello>
  )
}

const NOMI = { zappa: ['zappa', 'Zappa'], falce2: ['falce', 'Falce larga'], acqua2: ['acqua', 'Annaffiatoio largo'], cesto2: ['cesto', 'Cesto largo'], ascia2: ['ascia', 'Ascia affilata'], sacca: ['sacca', 'Sacca da semina'] }
const nomeDi = (id) => NOMI[id] || (edifici[id] ? ['edificio_' + id, edifici[id].nome] : [id, natura.semi[id] ? 'Semi: ' + natura.semi[id].nome.toLowerCase() : 'Ricetta: ' + roba[id].nome.toLowerCase()])
const SPIEGA = { sacca: 'Quando raccogli, il campo si risemina da solo. Con un altro seme in mano, cambia pianta.' }

export function Festa({ g }) {
  const { traguardo: t, era } = g.carta
  const p = g.p
  const ultima = era === traguardi.ere.length
  return (
    <div className={'velo festa' + (era ? ' era' : '')}>
      <section role="dialog" aria-label={t.nome}>
        {era ? <img className="albero" src={g.figure.grande[Math.min(4, era - 1)]} alt="" /> : null}
        <p>{era ? t.nome : 'Traguardo raggiunto'}</p>
        <h1>{era ? traguardi.ere[era - 1].nome : t.nome}</h1>
        {era ? <p>{traguardi.ere[era - 1].testo}</p> : null}
        {t.fioritura && <p>{t.premio}.</p>}
        {ultima && <p className="conti">{Math.round(p.tempo / 60)} minuti di valle, {p.raccolti} raccolti, {p.celle.filter((o) => o?.t === 'edificio').length} costruzioni, {p.nastri.length} nastri.</p>}
        {t.sblocca.length ? <div className="doni">{t.sblocca.map((id, k) => {
          const [fig, nome] = nomeDi(id)
          return <span key={id} style={{ animationDelay: 0.15 + k * 0.12 + 's' }}><Fig g={g} id={fig} lato={edifici[id] ? 78 : 56} />{nome}</span>
        })}</div> : null}
        {t.sblocca.filter((id) => SPIEGA[id]).map((id) => <p key={id}>{SPIEGA[id]}</p>)}
        <button type="button" className="tasto" onClick={g.chiudi}>Continua</button>
      </section>
    </div>
  )
}

export function Ritorno({ g }) {
  const { ritorno, via } = g.carta
  const ore = Math.floor(via / 3600)
  const minuti = Math.round((via % 3600) / 60)
  return (
    <div className="velo festa">
      <section role="dialog" aria-label="Mentre non c'eri">
        <h1>Mentre non c'eri</h1>
        <p>La valle ha lavorato per {ore ? ore + (ore > 1 ? ' ore' : ' ora') + (minuti ? ' e ' : '') : ''}{minuti || !ore ? minuti + ' minuti' : ''}.</p>
        <div className="arrivi">{ritorno.sort((a, b) => b[1] - a[1]).slice(0, 12).map(([id, n]) => <span key={id}><Fig g={g} id={id} lato={34} />+{n}</span>)}</div>
        <button type="button" className="tasto" onClick={g.chiudi}>Continua</button>
      </section>
    </div>
  )
}
