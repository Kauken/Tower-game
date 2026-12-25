import React, { useState } from 'react'
import { valle, roba, natura, animali, edifici, persone, mezzi, bottega, paese, missioni } from '../game/config.js'
import * as P from '../game/partita.js'
import * as A from '../game/animali.js'
import * as G from '../game/persone.js'
import * as M from '../game/mercato.js'
import { Fig, Asta, cifra, nomeDi, figuraDi, figuraMeta } from './App.jsx'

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
const Prezzo = ({ g, n, id = 'moneta', ho = g.p.monete }) => <span className={'prezzo' + (ho < n ? ' poco' : '')}><Fig g={g} id={id} lato={20} />{cifra(n)}</span>
// Un tasto che costa: spento dice quanto manca, acceso quanto costa.
const Paga = ({ g, n, testo, no, onClick }) => (
  <button type="button" className="tasto" disabled={!!no || g.p.monete < n} onClick={onClick}>
    {no || (g.p.monete < n ? 'Ti mancano ' + cifra(n - Math.floor(g.p.monete)) + ' monete' : <>{testo} <Prezzo g={g} n={n} /></>)}
  </button>
)
const Ricetta = ({ g, d, forza = 1 }) => (
  <span className="ricetta">
    {Object.entries(d.dentro || {}).map(([id, n]) => <i key={id}><Fig g={g} id={id} lato={24} />{n * forza}</i>)}
    <em>→</em>
    {Object.entries(d.fuori || {}).map(([id, n]) => <i key={id}><Fig g={g} id={id} lato={24} />{n * forza}</i>)}
  </span>
)
const Doni = ({ g, premio, sblocca = [] }) => (premio > 0 || sblocca.length > 0) && (
  <div className="doni">
    {premio > 0 && <span><Fig g={g} id="moneta" lato={36} />{cifra(premio)}</span>}
    {sblocca.map((x) => <span key={x}><Fig g={g} id={figuraDi(x)} lato={36} />{nomeDi(x)}</span>)}
  </div>
)

export function Missioni({ g }) {
  const p = g.p
  const m = M.missioneDi(p)
  const [ho, tot] = M.obiettivo(p)
  return (
    <Pannello g={g} titolo={m.nome} sotto={m.testo} figura={figuraMeta(m)}>
      <article><div className="due"><b>{ho >= tot ? 'Fatto' : 'A che punto sei'}</b><b>{cifra(ho)}/{cifra(tot)}</b></div><Asta q={ho / tot} />{m.stelle && <small>Le stelle arrivano dagli ordini e dai lavori del paese.</small>}</article>
      <Doni g={g} premio={m.premio} sblocca={m.sblocca} />
      <ol className="fasi">
        {missioni.capitoli.map((f, k) => {
          const miei = missioni.elenco.map((x, i) => [x, i]).filter(([x]) => x.cap === k + 1)
          const fatti = miei.filter(([, i]) => i < p.missione).length
          return <li key={f.nome} className={fatti === miei.length ? 'fatta' : k + 1 === m.cap ? 'ora' : ''}><b>{f.nome}</b><small>{f.testo}</small><em>{fatti}/{miei.length}</em></li>
        })}
        {missioni.dopo.map((n) => <li key={n} className="poi"><b>{n}</b><em>in arrivo</em></li>)}
      </ol>
    </Pannello>
  )
}

export function Costruisci({ g }) {
  const p = g.p
  const ordine = missioni.elenco.flatMap((m) => m.sblocca)
  // per primo quello arrivato da poco
  const tutti = Object.keys(edifici).filter((id) => P.ha(p, id) && !edifici[id].fisso).sort((a, b) => ordine.indexOf(b) - ordine.indexOf(a))
  return (
    <Pannello g={g} titolo="Costruisci" sotto="Smontando ti torna tutto quello che hai speso.">
      {tutti.map((id) => {
        const d = edifici[id]
        const n = P.quantiEdifici(p, id)
        const no = P.divieto(p, id)
        return (
          <button type="button" key={id} className={'edificio' + (no ? ' no' : '')} onClick={() => (no ? g.avvisa(no) : g.prendi({ tipo: 'edificio', id }))}>
            <Fig g={g} id={'edificio_' + id} lato={64} />
            <span>
              <b>{d.nome}{n > 0 && <small> ne hai {n}</small>}</b>
              <small>{d.testo}</small>
              {d.toglie && <small className="toglie">{d.toglie}</small>}
              {d.dentro && <Ricetta g={g} d={d} />}
              <span className="costi"><Prezzo g={g} n={P.prezzoDi(p, id)} />{P.materiali(id).map(([m, k]) => <Prezzo key={m} g={g} id={m} n={k} ho={P.quanti(p, m)} />)}<small>{d.w}×{d.h} caselle</small></span>
            </span>
          </button>
        )
      })}
    </Pannello>
  )
}

export function Bottega({ g }) {
  const p = g.p
  const bestie = Object.keys(animali).filter((s) => P.ha(p, s))
  const cose = Object.keys(bottega).filter((id) => P.ha(p, id))
  const via = [...p.arrivi, ...p.mezzo.porta].length
  return (
    <Pannello g={g} titolo="La bottega" sotto={via ? 'Il pastore sta per portarti ' + via + (via > 1 ? ' cose.' : ' cosa.') : 'Quello che compri arriva col prossimo giro del pastore.'} figura="mezzo_0">
      {bestie.map((s) => {
        const a = animali[s]
        const no = M.nonSiCompra(p, s)
        const arrivo = M.inArrivo(p, s)
        return (
          <article className="voce" key={s}>
            <Fig g={g} id={'bestia_' + s} lato={46} />
            <span><b>{a.nome} <small>ne hai {A.quante(p, s)}{arrivo > 0 && ', ' + arrivo + ' in arrivo'}</small></b><small>{A.casaPer(p, s) < 0 ? no : 'Dà ' + roba[a.da].nome.toLowerCase() + ', mangia ' + (s === 'gallina' ? 'becchime' : 'erba o fieno') + '.'}</small></span>
            <button type="button" className={'compra' + (no ? ' no' : '')} onClick={() => (no ? g.avvisa(no) : g.compraBestia(s))}><Prezzo g={g} n={M.prezzoBestia(p, s)} /></button>
          </article>
        )
      })}
      {cose.map((id) => {
        const b = bottega[id]
        const arrivo = M.quantiInArrivo(p, id)
        const seme = natura.semi[id.slice(2)]
        return (
          <article className="voce" key={id}>
            <Fig g={g} id={id} lato={38} />
            <span>
              <b>{roba[id].nome} <small>ne hai {cifra(P.quanti(p, id))}{arrivo > 0 && ', ' + arrivo + ' in arrivo'}</small></b>
              <small>{seme ? 'Ogni seme dà ' + seme.resa + ' in ' + seme.cresce_s + ' secondi.' : roba[id].testo}</small>
              {P.ha(p, 'sempre') && !P.SI_PIANTA.includes(id) && <button type="button" className={'sempre' + (p.sempre[id] ? ' si' : '')} aria-pressed={!!p.sempre[id]} onClick={() => g.sempre(id)}>{p.sempre[id] ? 'Ricompra da solo: sì' : 'Ricompra da solo: no'}</button>}
            </span>
            <button type="button" className={'compra' + (p.monete < b.prezzo ? ' no' : '')} onClick={() => g.compra(id)}><Prezzo g={g} n={b.prezzo} /><small>{b.pezzi === 1 ? '1 pezzo' : b.pezzi + ' pezzi'}</small></button>
          </article>
        )
      })}
    </Pannello>
  )
}

export function Merci({ g }) {
  const p = g.p
  const ids = p.visti.filter((id) => M.siVende(id)).sort((a, b) => M.prezzo(p, b) - M.prezzo(p, a))
  const altri = Object.keys(p.roba).filter((id) => !M.siVende(id) && P.quanti(p, id) > 0)
  return (
    <Pannello g={g} titolo="La tua roba" sotto={'In casa ci stanno ' + cifra(P.tetto(p)) + ' pezzi per tipo.'} figura="edificio_casa">
      {ids.length > 0 && <p className="nota">Scegli cosa va al mercato e cosa resta in casa.</p>}
      {ids.map((id) => {
        const t = M.tiene(p, id)
        const f = M.fama(p, id)
        const n = M.prezzo(p, id)
        return (
          <article className="voce" key={id}>
            <Fig g={g} id={id} lato={38} />
            <span>
              <b>{roba[id].nome} <small>{cifra(P.quanti(p, id))}</small></b>
              <small>{n.toLocaleString('it-IT', { maximumFractionDigits: 1 })} monete al pezzo{f.n > 0 && ' · fama ' + f.n}</small>
              <Asta q={(p.venduti[id] || 0) / f.prossima} />
              <small>{cifra(f.prossima - (p.venduti[id] || 0))} da vendere per farla pagare di più</small>
            </span>
            <button type="button" className={'interr' + (t === 0 ? ' si' : '')} onClick={() => g.tieni(id)}><b>{t === 0 ? 'Vendi' : 'Tieni'}</b><small>{t === 0 ? 'tutto' : t < 0 ? 'tutto' : 'gli ultimi ' + t}</small></button>
          </article>
        )
      })}
      {altri.length > 0 && <div className="doni piccoli">{altri.map((id) => <span key={id}><Fig g={g} id={id} lato={30} />{roba[id].nome}<b>{cifra(P.quanti(p, id))}</b></span>)}</div>}
      {!ids.length && <p className="nota">Ancora niente da vendere: comincia dalla gallina.</p>}
    </Pannello>
  )
}

const DOVE = { paese: 'È in paese, parte appena c\'è qualcosa.', viene: 'Sta arrivando.', carica: 'Sta caricando.', va: 'Sta portando la roba al mercato.' }
export function Mercato({ g }) {
  const p = g.p
  const m = M.mezzoDi(p)
  const poi = mezzi[p.mezzo.liv + 1]
  const dentro = Object.entries(p.cassetta).filter(([, n]) => n > 0)
  return (
    <Pannello g={g} titolo="La cassetta" sotto="Quello che ci metti parte da solo, e i soldi tornano col pastore." figura="edificio_cassetta">
      <article>
        <div className="due"><b>Dentro</b><b>{cifra(M.capienza(p) - M.posto(p))}/{cifra(M.capienza(p))}</b></div>
        {dentro.length ? <span className="ricetta larga">{dentro.map(([id, n]) => <i key={id}><Fig g={g} id={id} lato={26} />{cifra(n)}</i>)}</span> : <small>È vuota: tocca la cassetta per riempirla.</small>}
      </article>
      <article>
        <div className="voce"><Fig g={g} id={'mezzo_' + p.mezzo.liv} lato={64} /><span><b>{m.nome}</b><small>Porta {m.porta} pezzi, un giro dura {Math.round(M.giro_s(m))} secondi. {DOVE[p.mezzo.stato]}</small></span></div>
      </article>
      {poi && P.ha(p, 'mezzi') && <article>
        <div className="voce"><Fig g={g} id={'mezzo_' + (p.mezzo.liv + 1)} lato={64} /><span><b>{poi.nome}</b><small>{poi.testo} Porta {poi.porta} pezzi.</small></span></div>
        <Paga g={g} n={poi.prezzo} testo="Compra per" onClick={g.compraMezzo} />
      </article>}
      <button type="button" className="tasto chiaro" onClick={() => g.apri('merci')}>Scegli cosa vendere</button>
    </Pannello>
  )
}

export function Paese({ g }) {
  const p = g.p
  const s = M.soglia(p)
  const prossima = paese.case.find(([, , che, liv]) => liv > p.paese && g.figure[che])
  return (
    <Pannello g={g} titolo={'Il paese, livello ' + p.paese} sotto={'Ogni livello alza tutti i prezzi del ' + Math.round(paese.prezzi_per_livello * 100) + '%.'} figura="locanda">
      <article><div className="due"><b className="stelle"><Fig g={g} id="stella" lato={24} />{p.stelle}/{s}</b><small>Prossimo livello</small></div><Asta q={p.stelle / s} /></article>
      {!p.ordini.length && <p className="nota">Per ora nessuno chiede niente: tra poco arriva un ordine.</p>}
      {p.ordini.map((o) => (
        <article key={o.id}>
          <div className="due"><b>{o.cliente}</b><span className="costi"><Prezzo g={g} n={o.premio} ho={o.premio} /><Prezzo g={g} id="stella" n={o.stelle} ho={o.stelle} /></span></div>
          {Object.entries(o.vuole).map(([id, n]) => {
            const dati = o.dati[id] || 0
            const ho = P.quanti(p, id) + (p.cassetta[id] || 0) + (p.mezzo.carico[id] || 0)
            return <div className="voce" key={id}><Fig g={g} id={id} lato={32} /><span><span className="due"><b>{roba[id].nome}</b><b>{dati}/{n}</b></span><Asta q={dati / n} /><small>{dati >= n ? 'Consegnato' : ho >= n - dati ? 'Ce l\'hai: mettilo nella cassetta' : 'Te ne mancano ' + (n - dati - ho)}</small></span></div>
          })}
          <button type="button" className="tasto chiaro piccolo" onClick={() => g.cambiaOrdine(o.id)}>Cambia ordine</button>
        </article>
      ))}
      <p className="nota">Il premio si aggiunge al prezzo di vendita. Gli ordini non scadono mai.</p>
      {P.ha(p, 'opere') && <article>
        <div className="voce"><Fig g={g} id="martello" lato={38} /><span><b>I lavori del paese</b><small>Paghi muratori e pietre: una stella subito.</small></span></div>
        <Paga g={g} n={M.prezzoOpera(p)} testo="Aiuta per" onClick={g.opera} />
      </article>}
      {prossima && <p className="nota">Al livello {prossima[3]} arriva una costruzione nuova in paese.</p>}
    </Pannello>
  )
}

export function Persone({ g }) {
  const p = g.p
  const n = G.prezzo(p)
  const pieno = p.persone.length >= persone.massimo
  return (
    <Pannello g={g} titolo="Chi lavora con te" sotto="Si paga una volta sola. Poi fanno da soli." figura="persona_contadina">
      {!pieno && <article>
        <div className="due"><b>Assumi per:</b><Prezzo g={g} n={n} /></div>
        {Object.entries(persone.mestieri).map(([k, m]) => (
          <button type="button" key={k} className={'mestiere' + (p.monete < n ? ' no' : '')} onClick={() => g.assumi(k)}><Fig g={g} id={'persona_' + m.figura} lato={42} /><span><b>{m.nome}</b><small>{m.testo}</small></span></button>
        ))}
      </article>}
      {p.persone.map((w) => {
        const c = G.prezzoAttrezzi(w)
        return (
          <article key={w.id}>
            <div className="voce"><Fig g={g} id={'persona_' + persone.mestieri[w.mestiere].figura} lato={42} /><span><b>{w.nome}</b><small>{persone.mestieri[w.mestiere].testo}</small></span></div>
            <div className="scelte">{Object.entries(persone.mestieri).map(([k, m]) => <button type="button" key={k} aria-pressed={w.mestiere === k} onClick={() => w.mestiere !== k && g.mestiere(w.id, k)}>{m.nome}</button>)}</div>
            {c > 0 ? <Paga g={g} n={c} testo="Attrezzi migliori:" onClick={() => g.attrezza(w.id)} /> : <small>Ha già gli attrezzi migliori.</small>}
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
  const r = P.ricetta(o)
  const manca = P.fermo(p, i)
  const costo = P.prezzoLivello(o)
  const ospiti = p.bestie.filter((b) => b.casa === i)
  const uovo = Object.entries(o.fuori).filter(([, n]) => n > 0)
  const cibo = d.mangiatoia && P.ciboDi(o)
  return (
    <Pannello g={g} titolo={d.nome} sotto={d.testo} figura={'edificio_' + o.id}>
      {d.bestie && <article>
        <div className="due"><b>{ospiti.length ? 'Ci vivono' : 'È vuoto'}</b><b>{ospiti.length}/{P.posti(o)}</b></div>
        {ospiti.length > 0 && <span className="ricetta larga">{Object.keys(animali).filter((s) => ospiti.some((b) => b.s === s)).map((s) => <i key={s}><Fig g={g} id={'bestia_' + s} lato={34} />{ospiti.filter((b) => b.s === s).length}</i>)}</span>}
        {cibo && <><div className="due"><small>Mangiatoia: {roba[cibo].nome.toLowerCase()}</small><small>{Math.floor(o.dentro[cibo] || 0)}/{d.mangiatoia * o.liv}</small></div><Asta q={(o.dentro[cibo] || 0) / (d.mangiatoia * o.liv)} /></>}
        {uovo.length > 0 && <small>Da prendere: {uovo.map(([id, n]) => n + ' ' + roba[id].nome.toLowerCase()).join(', ')}</small>}
        {manca && <p className="stato">{manca.testo}</p>}
      </article>}
      {r && <article>
        <div className="due"><Ricetta g={g} d={r} forza={P.forza(o)} /><small>ogni {r.ogni_s} secondi</small></div>
        <p className={manca ? 'stato' : ''}>{manca ? manca.testo : 'Sta lavorando. Passaci sopra il dito per darle una spinta.'}</p>
      </article>}
      {d.semi && <article>
        <p>Che semi tira fuori</p>
        <div className="scelte griglia">{Object.keys(natura.semi).filter((s) => P.ha(p, 's_' + s)).map((s) => <button type="button" key={s} aria-pressed={o.scelta === s} onClick={() => g.scegli(i, s)}><Fig g={g} id={s} lato={30} />{roba[s].nome}</button>)}</div>
      </article>}
      {P.ha(p, 'livelli') && P.siMigliora(o) && <article>
        <div className="due"><b>Livello {o.liv}</b><small>{costo ? (d.mangiatoia ? 'poi ci stanno ' + Math.floor(d.posti * natura.livelli.posti[o.liv]) + ' bestie' : 'poi fa il doppio') : 'il più alto'}</small></div>
        {costo > 0 && <Paga g={g} n={costo} testo="Migliora per" onClick={() => g.migliora(i)} />}
      </article>}
      {!d.fisso && <div className="coppia">
        <button type="button" className="tasto chiaro" onClick={() => g.prendi({ tipo: 'sposta', i })}>Sposta</button>
        <button type="button" className="tasto chiaro" onClick={() => g.smonta(i)}>Smonta</button>
      </div>}
    </Pannello>
  )
}

export function Lotto({ g }) {
  const l = valle.lotti.find((x) => x.id === g.lotto)
  if (!l || g.p.lotti.includes(l.id)) return null
  return (
    <Pannello g={g} titolo={l.nome} sotto="Terreno nuovo: 8 caselle per 8, con gli alberi che ci sono sopra." figura="cartello">
      <Paga g={g} n={P.prezzoLotto(g.p)} testo="Compra per" onClick={() => g.compraLotto(l.id)} />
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
        <p><b>Striscia</b> sui campi: zappa, annaffia, raccoglie. Con i semi in mano, semina.</p>
        <p><b>Tieni il dito</b> su alberi, pecore e mucche.</p>
        <p><b>Tira</b> una bestia affamata dove l'erba è alta.</p>
        <p><b>Striscia sulle costruzioni:</b> prende il fatto e mette quello che manca.</p>
        <p><b>Tieni premuto</b> su una costruzione: scheda, livello, sposta, smonta.</p>
        <p><b>Due dita</b> per spostarti e avvicinare.</p>
      </article>
      <button type="button" className="tasto chiaro" onClick={() => (sicuro ? g.ricomincia() : setSicuro(true))}>{sicuro ? 'Sì, ricomincia da zero' : 'Ricomincia da capo'}</button>
      {sicuro && <p className="nota">Perdi questa valle. Tocca di nuovo per confermare.</p>}
    </Pannello>
  )
}

const VISI = ['bestia_gallina', 's_rapa', 'bestia_mucca']
export function Capitolo({ g }) {
  const { capitolo: n, fine } = g.carta
  const c = missioni.capitoli[n - 1]
  return (
    <div className="velo festa">
      <section role="dialog" aria-label={fine ? 'Fine del capitolo' : c.nome}>
        {!fine && <small>Capitolo {n} di {missioni.capitoli.length + missioni.dopo.length}</small>}
        <Fig g={g} id={fine ? 'locanda' : VISI[n - 1]} lato={120} />
        <h1>{fine ? 'La fattoria è fatta' : c.nome}</h1>
        <p>{fine ? 'Il paese continua a crescere, un livello dopo l\'altro, e la valle resta tua. Il prossimo capitolo aprirà la miniera, in cima alla montagna.' : c.testo}</p>
        <button type="button" className="tasto" onClick={g.chiudi}>{n === 1 ? 'Comincia' : 'Avanti'}</button>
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
