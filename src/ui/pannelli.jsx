import React, { useState } from 'react'
import { valle, roba, natura, edifici, mezzi, missioni, ATTREZZI } from '../game/config.js'
import * as P from '../game/partita.js'
import * as M from '../game/mercato.js'
import { Fig, Asta, cifra } from './App.jsx'

function Pannello({ g, titolo, sotto, figura, children }) {
  return (
    <div className="velo" onPointerDown={(e) => e.target === e.currentTarget && g.chiudi()}>
      <section role="dialog" aria-label={titolo}>
        <div className="testa">
          {figura && <span className="viso"><Fig g={g} id={figura} lato={48} /></span>}
          <div><h2>{titolo}</h2>{sotto && <p>{sotto}</p>}</div>
          <button type="button" className="tondo chiudi" aria-label="Chiudi" onClick={g.chiudi}><span className="ics" /></button>
        </div>
        <div className="corpo">{children}</div>
      </section>
    </div>
  )
}
const Prezzo = ({ g, n }) => <span className={'prezzo' + (g.p.monete < n ? ' poco' : '')}><Fig g={g} id="moneta" lato={20} />{cifra(n)}</span>
const nomeDi = (id) => edifici[id]?.nome || (natura.semi[id] ? 'Semi di ' + roba[id].nome.toLowerCase() : ATTREZZI[id])
const figuraDi = (id) => (edifici[id] ? 'edificio_' + id : natura.semi[id] ? id : { seminatrice: 'zappa', livelli: 'martello' }[id] || id)
const Ricetta = ({ g, d, forza = 1 }) => (
  <span className="ricetta">
    {Object.entries(d.dentro || {}).map(([id, n]) => <i key={id}><Fig g={g} id={id} lato={24} />{n * forza}</i>)}
    {d.dentro && <em>→</em>}
    {Object.entries(d.fuori || {}).map(([id, n]) => <i key={id}><Fig g={g} id={id} lato={24} />{n * forza}</i>)}
  </span>
)

export function Missioni({ g }) {
  const p = g.p
  const m = M.missioneDi(p)
  const [ho, tot] = M.obiettivo(p)
  const compra = m.compra ? () => g.compraMezzo(m.compra) : m.lotto ? () => g.compraLotto(m.lotto) : null
  return (
    <Pannello g={g} titolo={m.nome} sotto={m.testo} figura={m.compra ? 'mezzo_' + m.compra : m.lotto ? 'cartello' : Object.keys(m.vuole)[0]}>
      {m.vuole && <article>{Object.entries(m.vuole).map(([id, n]) => (
        <div className="voce" key={id}><Fig g={g} id={id} lato={34} /><span><span className="due"><b>{roba[id].nome}</b><b>{cifra(p.fatto[id] || 0)}/{cifra(n)}</b></span><Asta q={(p.fatto[id] || 0) / n} chiaro={Math.min(M.manca(p, id), P.quanti(p, id) + M.inViaggio(p, id)) / n} /><small>Pronti in magazzino: {cifra(P.quanti(p, id))}</small></span></div>
      ))}</article>}
      {compra && <article>
        {m.compra && <p>{mezzi[m.compra].testo} Porta {cifra(mezzi[m.compra].porta)} pezzi.</p>}
        <Asta q={ho / tot} />
        <button type="button" className="tasto" disabled={ho < tot} onClick={compra}>{ho < tot ? 'Ti mancano ' + cifra(tot - Math.floor(ho)) + ' monete' : 'Compra per ' + cifra(tot)}</button>
      </article>}
      {(m.premio > 0 || m.sblocca.length > 0) && <div className="doni">
        {m.premio > 0 && <span><Fig g={g} id="moneta" lato={36} />{cifra(m.premio)}</span>}
        {m.sblocca.map((x) => <span key={x}><Fig g={g} id={figuraDi(x)} lato={36} />{nomeDi(x)}</span>)}
      </div>}
      <ol className="fasi">{missioni.fasi.map((f, k) => {
        const mie = missioni.elenco.map((x, i) => [x, i]).filter(([x]) => x.fase === k + 1)
        const fatte = mie.filter(([, i]) => i < p.missione).length
        return <li key={f.nome} className={k + 1 === p.fase ? 'ora' : k + 1 < p.fase || fatte === mie.length ? 'fatta' : ''}><b>{f.nome}</b><small>{f.testo}</small><em>{fatte}/{mie.length}</em></li>
      })}</ol>
    </Pannello>
  )
}

export function Costruisci({ g }) {
  const p = g.p
  const tutti = Object.keys(edifici).filter((id) => P.ha(p, id))
  // per primo quello arrivato da poco
  const ordine = missioni.elenco.flatMap((m) => m.sblocca)
  tutti.sort((a, b) => ordine.indexOf(b) - ordine.indexOf(a))
  return (
    <Pannello g={g} titolo="Costruisci" sotto="Smontando ti torna tutto quello che hai speso.">
      {tutti.map((id) => {
        const d = edifici[id]
        const n = P.quantiEdifici(p, id)
        return (
          <button type="button" key={id} className={'edificio' + (P.divieto(p, id) ? ' no' : '')} onClick={() => (P.divieto(p, id) ? g.avvisa(P.divieto(p, id)) : g.prendi({ tipo: 'edificio', id }))}>
            <Fig g={g} id={'edificio_' + id} lato={58} />
            <span><span className="due"><b>{d.nome}{n > 0 && <small> ne hai {n}</small>}</b><Prezzo g={g} n={P.prezzoDi(p, id)} /></span><small>{d.testo}</small>{d.fuori && <Ricetta g={g} d={d} />}</span>
          </button>
        )
      })}
    </Pannello>
  )
}

export function Merci({ g }) {
  const p = g.p
  return (
    <Pannello g={g} titolo="Le tue merci" sotto={'Il magazzino tiene ' + cifra(P.tetto(p)) + ' pezzi per tipo.'} figura="moneta">
      {!p.visti.length && <p className="nota">Ancora niente: raccogli le prime rape.</p>}
      {[...p.visti].sort((a, b) => roba[b].prezzo - roba[a].prezzo).map((id) => {
        const si = M.siVende(p, id)
        const auto = !si && p.vendi[id] === undefined
        return (
          <article className="voce" key={id}>
            <Fig g={g} id={id} lato={38} />
            <span><b>{roba[id].nome} <small>{cifra(P.quanti(p, id))}</small></b><small>{roba[id].testo}</small></span>
            <button type="button" className={'interr' + (si ? ' si' : '')} aria-pressed={si} onClick={() => g.vendi(id)}><b>{si ? 'Vendi' : auto ? 'Scorta' : 'Tieni'}</b><small>{auto ? 'vende il resto' : roba[id].prezzo + ' l\'uno'}</small></button>
          </article>
        )
      })}
      <p className="nota">Quello che chiede la missione parte sempre per primo.</p>
    </Pannello>
  )
}

export function Mezzi({ g }) {
  const p = g.p
  const miei = [...new Set(p.mezzi.map((m) => m.id))]
  return (
    <Pannello g={g} titolo="I tuoi mezzi" sotto="Caricano e partono da soli.">
      {miei.map((id) => {
        const d = mezzi[id]
        const n = M.quantiMezzi(p, id)
        const no = M.nonSiCompra(p, id)
        return (
          <article key={id}>
            <div className="voce"><Fig g={g} id={'mezzo_' + id} lato={64} /><span><b>{d.nome}{n > 1 && ' ×' + n}</b><small>Porta {cifra(d.porta)} pezzi e torna in {d.viaggio_s} secondi.</small></span></div>
            {p.mezzi.filter((m) => m.id === id).map((m, k) => <div key={k}><small>{m.stato === 'fermo' ? 'Carica: ' + cifra(m.pronti || 0) + '/' + cifra(d.porta) : m.stato === 'va' ? 'Consegna ' + cifra(m.n) + ' pezzi' : 'Sta tornando'}</small><Asta q={m.stato === 'fermo' ? (m.pronti || 0) / d.porta : m.t} /></div>)}
            {n < d.massimo && <button type="button" className="tasto" disabled={!!no} onClick={() => g.compraMezzo(id)}>Un altro per <Prezzo g={g} n={M.prezzoMezzo(p, id)} /></button>}
          </article>
        )
      })}
    </Pannello>
  )
}

export function Scheda({ g }) {
  const p = g.p
  const i = g.scheda
  const o = p.celle[i]
  if (o?.t !== 'edificio') return null
  const d = edifici[o.id]
  const f = P.forza(o)
  const manca = P.fermo(p, i)
  const costo = P.prezzoLivello(p, i)
  const mostra = P.ha(p, 'livelli') && costo > 0
  const alTop = o.liv >= P.livelloMassimo(p)
  const fili = p.nastri.filter((n) => n.da === i || n.a === i).length
  return (
    <Pannello g={g} titolo={d.nome} sotto={d.testo} figura={'edificio_' + o.id}>
      {d.fuori && <article>
        <div className="due"><Ricetta g={g} d={d} forza={f} /><small>ogni {String(d.ogni_s).replace('.', ',')} s</small></div>
        <p className={manca ? 'stato' : ''}>{manca ? manca.testo : 'Sta lavorando. Passaci sopra il dito per darle una spinta.'}</p>
      </article>}
      {d.semi && <article>
        <p>Cosa coltiva</p>
        <div className="scelte">{d.semi.filter((s) => P.ha(p, s)).map((s) => <button type="button" key={s} aria-pressed={o.seme === s} onClick={() => g.scegliSeme(i, s)}><Fig g={g} id={s} lato={34} />{roba[s].nome}</button>)}</div>
      </article>}
      {mostra && <article>
        <div className="due"><b>Livello {o.liv}</b>{!alTop && <small>poi fa il doppio</small>}</div>
        <button type="button" className="tasto" disabled={alTop || p.monete < costo} onClick={() => g.migliora(i)}>{alTop ? 'Il livello ' + (o.liv + 1) + ' arriva con la prossima fase' : <>Migliora per <Prezzo g={g} n={costo} /></>}</button>
      </article>}
      <div className="coppia">
        <button type="button" className="tasto chiaro" onClick={() => g.prendi({ tipo: 'sposta', i })}>Sposta</button>
        {fili > 0 && <button type="button" className="tasto chiaro" onClick={() => g.staccaNastri(i)}>Stacca i nastri</button>}
        {!o.fisso && <button type="button" className="tasto chiaro" onClick={() => g.smonta(i)}>Smonta</button>}
      </div>
    </Pannello>
  )
}

export function Lotto({ g }) {
  const l = valle.lotti.find((x) => x.id === g.lotto)
  if (!l || g.p.lotti.includes(l.id)) return null
  const poco = g.p.monete < l.prezzo
  const rame = valle.mappa.some((r, y) => y >= l.da[1] && y <= l.a[1] && r.slice(l.da[0], l.a[0] + 1).includes('R'))
  return (
    <Pannello g={g} titolo={l.nome} sotto={rame ? 'Terreno nuovo, con vene di rame.' : 'Terreno nuovo, con tanti alberi.'} figura="cartello">
      <button type="button" className="tasto" disabled={poco} onClick={() => g.compraLotto(l.id)}>{poco ? 'Ti mancano ' + cifra(l.prezzo - Math.floor(g.p.monete)) + ' monete' : <>Compra per <Prezzo g={g} n={l.prezzo} /></>}</button>
    </Pannello>
  )
}

export function Altro({ g }) {
  const [sicuro, setSicuro] = useState(false)
  const s = g.suono.scelte
  return (
    <Pannello g={g} titolo="Vallechiara" sotto="La valle si salva da sola.">
      <div className="coppia">
        {[['effetti', 'Suoni'], ['musica', 'Musica']].map(([k, n]) => <button type="button" key={k} className={'interr' + (s[k] ? ' si' : '')} aria-pressed={s[k]} onClick={() => g.cambiaSuono(k)}><b>{n}</b><small>{s[k] ? 'accesi' : 'spenti'}</small></button>)}
      </div>
      <article className="comandi">
        <p><b>Striscia</b> sui campi: semina, annaffia, raccoglie.</p>
        <p><b>Striscia sulle macchine:</b> le riempie, le svuota, e se vanno già le fa correre.</p>
        <p><b>Tieni premuto</b> su una macchina: scheda, livello, sposta, smonta.</p>
        <p><b>Due dita</b> per avvicinare e allontanare.</p>
      </article>
      <button type="button" className="tasto chiaro" onClick={() => (sicuro ? g.ricomincia() : setSicuro(true))}>{sicuro ? 'Sì, ricomincia da zero' : 'Ricomincia da capo'}</button>
      {sicuro && <p className="nota">Perdi questa valle. Tocca di nuovo per confermare.</p>}
    </Pannello>
  )
}

export function Festa({ g }) {
  const { missione: m, fase } = g.carta
  const f = missioni.fasi[fase - 1]
  return (
    <div className="velo festa">
      <section role="dialog" aria-label={m.nome}>
        {fase > 0 && <><small>Fase {fase} di {missioni.fasi.length}</small><Fig g={g} id={'mezzo_' + m.compra} lato={120} /></>}
        <h1>{fase ? f.nome : m.nome}</h1>
        <p>{fase ? f.testo : m.ordine ? 'Ordine consegnato!' : 'Missione compiuta!'}</p>
        {(m.premio > 0 || m.sblocca.length > 0) && <div className="doni">
          {m.premio > 0 && <span><Fig g={g} id="moneta" lato={40} />{cifra(m.premio)}</span>}
          {m.sblocca.map((x) => <span key={x}><Fig g={g} id={figuraDi(x)} lato={40} />{nomeDi(x)}</span>)}
        </div>}
        <button type="button" className="tasto" onClick={g.chiudi}>Avanti</button>
      </section>
    </div>
  )
}

export function Ritorno({ g }) {
  const c = g.carta
  const ore = Math.floor(c.via / 3600)
  const min = Math.round((c.via % 3600) / 60)
  return (
    <div className="velo festa">
      <section role="dialog" aria-label="Bentornato">
        <h1>La valle ha lavorato</h1>
        <p>In {ore ? ore + ' or' + (ore > 1 ? 'e' : 'a') + (min ? ' e ' : '') : ''}{min || !ore ? min + ' minuti' : ''} ha venduto {cifra(c.pezzi)} pezzi.</p>
        <div className="doni"><span><Fig g={g} id="moneta" lato={40} />{cifra(c.monete)}</span></div>
        <button type="button" className="tasto" onClick={g.chiudi}>Avanti</button>
      </section>
    </div>
  )
}
