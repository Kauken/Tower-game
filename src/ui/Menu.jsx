// Tutto quello che sta fuori dall'assedio: titolo, preparazione, sala delle rune.
import React, { useState } from 'react'
import { guardiani, scuole, armi, progressi as sblocchi, partita as regole, reliquie } from '../game/config.js'
import { trovaSinergia } from '../game/statistiche.js'
import { totaleSinergie } from '../game/salvataggio.js'
import { Icona, Medaglia, Scuola, Pannello, Tasto, Rune, ONDATE } from './pezzi.jsx'
import { Codice } from './Scheda.jsx'

export function Titolo({ g }) {
  const [vista, vai] = useState(null)
  const m = g.progressi
  if (vista === 'prepara') return <Prepara g={g} onChiudi={() => vai(null)} />
  if (vista === 'sala') return <Sala g={g} onChiudi={() => vai(null)} />
  if (vista === 'codice') return <Codice g={g} onChiudi={() => vai(null)} />
  if (vista === 'crediti') {
    return (
      <Pannello titolo="Crediti" onChiudi={() => vai(null)}>
        <p>Icone: <a href="https://game-icons.net" target="_blank" rel="noreferrer">game-icons.net</a>, di Lorc, Delapouite e altri autori, licenza CC BY 3.0.</p>
        <p>Caratteri: Grenze Gotisch (Omnibus-Type) e Alegreya Sans (Juan Pablo del Peral), licenza SIL Open Font.</p>
      </Pannello>
    )
  }
  const continua = g.haPartita()
  return (
    <div className="titolo">
      <div className="insegna">
        <h1>Torre<br />di Guardia</h1>
        <p>L'orda passa fra le case. Tu decidi quanto le costa.</p>
      </div>
      <div className="comandi">
        {continua ? <Tasto className="primo grande" onClick={() => g.riprendi()}>Continua l'assedio</Tasto> : null}
        <Tasto className={continua ? 'grande' : 'primo grande'} onClick={() => vai('prepara')}>Nuovo assedio</Tasto>
        <div className="coppia">
          <Tasto onClick={() => vai('sala')}><Icona nome="rune-stone" lato={20} />Rune: {m.rune}</Tasto>
          <Tasto onClick={() => vai('codice')}><Icona nome="linked-rings" lato={20} />Sinergie {m.sinergieViste.length}/{totaleSinergie}</Tasto>
        </div>
        <div className="piccoli">
          <span>{m.partite ? 'Miglior ondata: ' + m.ondataMigliore + ', vittorie: ' + m.vittorie : 'Resisti a ' + ONDATE + ' ondate'}</span>
          <button type="button" onClick={() => vai('crediti')}>Crediti</button>
        </div>
      </div>
    </div>
  )
}

function Prepara({ g, onChiudi }) {
  const m = g.progressi
  const [chi, scegli] = useState(m.guardiano)
  const [grado, impostaGrado] = useState(m.gradoMassimo)
  const d = guardiani[chi]
  const gradi = regole.difficolta.gradi
  return (
    <Pannello alto titolo="Chi difende la torre?" onChiudi={onChiudi} piede={<Tasto className="primo grande" onClick={() => g.comincia(chi, grado)}>Comincia l'assedio</Tasto>}>
      <div className="guardiani">
        {Object.entries(guardiani).map(([id, x]) => {
          const aperto = m.scuole.includes(x.scuola)
          return (
            <button type="button" key={id} disabled={!aperto} className={'guardiano' + (chi === id ? ' scelto' : '')} onClick={() => scegli(id)}>
              <Medaglia icona={aperto ? x.icona : 'padlock'} scuole={[x.scuola]} spenta={!aperto} rarita={chi === id ? 3 : 1} lato={62} />
              <span>{aperto ? x.nome : 'Scuola: ' + scuole[x.scuola].nome}</span>
            </button>
          )
        })}
      </div>
      <div className="ritrattoGrande">
        <h3>{d.nome}</h3>
        <p>{d.testo}</p>
        <div className="riga"><Medaglia icona={armi[d.arma].icona} scuole={[d.scuola]} rarita={2} lato={42} /><div className="testo"><strong>{armi[d.arma].nome}</strong><span>{armi[d.arma].testo}</span></div></div>
        <div className="riga"><Medaglia icona={d.magia.icona} scuole={[d.scuola]} rarita={2} lato={42} /><div className="testo"><strong>{d.magia.nome}</strong><span>La lanci tu, toccando il campo. Si ricarica in {d.magia.ricarica} secondi.</span></div></div>
      </div>
      {m.gradoMassimo > 0 ? (
        <>
          <h3>Difficoltà</h3>
          <div className="gradi">
            {gradi.map((x, i) => <Tasto key={i} spento={i > m.gradoMassimo} className={i === grado ? 'scelto' : ''} onClick={() => impostaGrado(i)}>{x.nome.replace('Assedio ', '')}</Tasto>)}
          </div>
          <p className="spiega">{gradi[grado].testo} Rune ×{gradi[grado].rune}.</p>
        </>
      ) : null}
    </Pannello>
  )
}

function Voce({ icona, scuola, titolo, testo, prezzo, rune, fatto, onClick, extra }) {
  return (
    <div className={'riga sblocco' + (fatto ? ' fatto' : '')}>
      <Medaglia icona={icona} scuole={scuola ? [scuola] : []} rarita={fatto ? 3 : 1} lato={48} />
      <div className="testo"><strong>{titolo}</strong><span>{testo}</span>{extra}</div>
      {fatto ? <b className="destra">Aperto</b> : <Tasto className="compra" spento={rune < prezzo} onClick={onClick}><Rune n={prezzo} /></Tasto>}
    </div>
  )
}

function Sala({ g, onChiudi }) {
  const m = g.progressi
  const conta = (s, dove) => Object.values(dove).filter((x) => x.scuola === s || (x.scuole || []).includes(s)).length
  return (
    <Pannello alto titolo="La sala delle rune" sotto="Le rune si guadagnano anche perdendo, e quello che apri qui resta per sempre." onChiudi={onChiudi}>
      <div className="borsa">Hai <Rune n={m.rune} /></div>
      <h3>Scuole</h3>
      <p className="spiega">Ogni scuola aggiunge alle partite un guardiano, due armi, un edificio, benedizioni e reliquie. E una sinergia nuova con ognuna di quelle che hai già.</p>
      {Object.entries(scuole).filter(([, s]) => s.prezzo).map(([id, s]) => (
        <Voce key={id} icona={s.icona} scuola={id} titolo={'Scuola: ' + s.nome} testo={s.testo + ' ' + conta(id, reliquie) + ' reliquie.'} prezzo={s.prezzo} rune={m.rune} fatto={m.scuole.includes(id)} onClick={() => g.sblocca('scuola', id)} />
      ))}
      <h3>Bauli</h3>
      {Object.entries(sblocchi.bauli).map(([id, b]) => (
        <Voce key={id} icona={b.icona} titolo={b.nome} testo={b.testo} prezzo={b.prezzo} rune={m.rune} fatto={m.bauli.includes(id)} onClick={() => g.sblocca('baule', id)}
          extra={<span className="nota">{b.reliquie.map((r) => reliquie[r].nome).join(', ')}</span>} />
      ))}
      <h3>Fondamenta</h3>
      {Object.entries(sblocchi.fondamenta).map(([id, f]) => {
        const liv = m.fondamenta[id] || 0
        return <Voce key={id} icona={f.icona} titolo={f.nome + ' ' + liv + '/' + f.prezzi.length} testo={f.testo + (liv ? ' (già ×' + liv + ')' : '')} prezzo={f.prezzi[liv]} rune={m.rune} fatto={liv >= f.prezzi.length} onClick={() => g.sblocca('fondamenta', id)} />
      })}
    </Pannello>
  )
}

export function Fine({ g }) {
  const r = g.resoconto
  const p = g.p
  const totale = Object.values(p.danniFatti).reduce((a, b) => a + b, 0) || 1
  const migliori = p.armi.map((a) => [a, (p.danniFatti[a.id] || 0) / totale]).sort((a, b) => b[1] - a[1])
  return (
    <Pannello
      alto
      titolo={r.vinta ? 'È arrivata l\'alba' : 'La torre è caduta'}
      sotto={r.vinta ? 'Il borgo è salvo. Questa notte la racconteranno.' : 'Hai respinto ' + r.superate + ' ondate su ' + ONDATE + '.' + (r.record ? ' È il tuo record!' : '')}
      piede={<><Tasto onClick={g.esci}>Al titolo</Tasto><Tasto className="primo" onClick={() => g.comincia(p.guardiano, p.grado)}>Ancora!</Tasto></>}
    >
      <div className="bottino">
        <Rune n={'+' + (r.runeOndate + r.runeSinergie)} />
        <span>{r.runeOndate} per le ondate{r.runeSinergie ? ', ' + r.runeSinergie + ' per le sinergie scoperte' : ''}</span>
        <span>Ora ne hai {g.progressi.rune}: spendile nella sala delle rune, dal titolo.</span>
      </div>
      {r.nuovoGrado ? <div className="annuncio">Hai aperto: {r.nuovoGrado}</div> : null}
      {r.nuove.length ? <h3>Sinergie scoperte</h3> : null}
      {r.nuove.map((id) => {
        const s = trovaSinergia(id)
        return <div className="riga" key={id}><Medaglia icona={s.icona} scuole={s.scuole} rarita={3} lato={42} /><div className="testo"><strong>{s.nome}</strong><span className="righe">{s.scuole.map((x) => <Scuola key={x} id={x} />)}</span></div></div>
      })}
      <h3>Le tue armi</h3>
      {migliori.map(([a, q]) => (
        <div className="riga" key={a.id}>
          <Medaglia icona={armi[a.id].icona} scuole={[armi[a.id].scuola]} rarita={a.evoluta ? 4 : 2} lato={42} />
          <div className="testo"><strong>{a.evoluta ? armi[a.id].evoluzione.nome : armi[a.id].nome}</strong><span className="barra"><i style={{ width: q * 100 + '%', background: scuole[armi[a.id].scuola].colore }} /></span></div>
          <b className="destra">{Math.round(q * 100)}%</b>
        </div>
      ))}
      <p className="spiega">{p.uccisi} nemici abbattuti, livello {p.livello}, {p.reliquie.length} reliquie, {Math.round(p.durata / 60)} minuti di battaglia.</p>
    </Pannello>
  )
}
