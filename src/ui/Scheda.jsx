// Cosa possiedi, quali sinergie sono accese e quali sono vicine.
import React from 'react'
import { armi, benedizioni, reliquie, scuole, sinergie, edifici, partita as regole } from '../game/config.js'
import { trovaSinergia } from '../game/statistiche.js'
import { armiMassime } from '../game/offerte.js'
import { Icona, Medaglia, Scuola, Pannello, Tasto } from './pezzi.jsx'

function Riga({ icona, scuole: s, rarita, titolo, destra, children }) {
  return (
    <div className="riga">
      <Medaglia icona={icona} scuole={s} rarita={rarita} lato={42} />
      <div className="testo"><strong>{titolo}</strong><span>{children}</span></div>
      {destra ? <b className="destra">{destra}</b> : null}
    </div>
  )
}

export function Scheda({ g, onChiudi }) {
  const p = g.p
  const totale = Object.values(p.danniFatti).reduce((a, b) => a + b, 0) || 1
  const quota = (id) => (p.danniFatti[id] ? Math.round((100 * p.danniFatti[id]) / totale) + '%' : null)
  const mancano = Object.entries(sinergie.coppie)
    .filter(([id, s]) => !p.sinergie.includes(id) && s.scuole.every((x) => p.scuoleAperte.includes(x)))
    .map(([id, s]) => ({ id, s, manca: s.scuole.reduce((t, x) => t + Math.max(0, sinergie.soglia_coppia - p.conta[x]), 0) }))
    .sort((a, b) => a.manca - b.manca)
    .slice(0, 3)
  return (
    <Pannello alto titolo="Il tuo assedio" sotto={'Livello ' + p.livello + ', ' + p.uccisi + ' nemici abbattuti'} onChiudi={onChiudi} piede={<Tasto className="primo" onClick={onChiudi}>Torna al borgo</Tasto>}>
      <h3>Scuole</h3>
      <p className="spiega">Armi, edifici, benedizioni e reliquie contano per la loro scuola. Con {sinergie.soglia_coppia} di una scuola e {sinergie.soglia_coppia} di un'altra si accende la loro sinergia. Con {sinergie.soglia_maestria} della stessa, la sua maestria.</p>
      <div className="conteggi">
        {p.scuoleAperte.map((id) => (
          <div key={id} className="conteggio" style={{ color: scuole[id].colore }}>
            <Icona nome={scuole[id].icona} lato={22} />
            <span>{scuole[id].nome}</span>
            <span className="tacche">
              {Array.from({ length: sinergie.soglia_maestria }, (_, i) => <i key={i} className={(i < p.conta[id] ? 'piena' : '') + (i === sinergie.soglia_coppia - 1 ? ' meta' : '')} />)}
            </span>
            <b>{p.conta[id]}</b>
          </div>
        ))}
      </div>
      {p.sinergie.length ? <h3>Sinergie accese</h3> : null}
      {p.sinergie.map((id) => {
        const s = trovaSinergia(id)
        return <Riga key={id} icona={s.icona} scuole={s.scuole} rarita={s.maestria ? 4 : 3} titolo={s.nome} destra={quota(id)}>{s.testo}</Riga>
      })}
      {mancano.length ? <h3>A portata di mano</h3> : null}
      {mancano.map(({ id, s }) => (
        <div className="riga spenta" key={id}>
          <Medaglia icona={s.icona} spenta lato={42} />
          <div className="testo">
            <strong>{s.nome}</strong><span>{s.testo}</span>
            <span className="righe">{s.scuole.map((x) => <span key={x} style={{ color: scuole[x].colore }}>{scuole[x].nome} {Math.min(p.conta[x], sinergie.soglia_coppia)}/{sinergie.soglia_coppia}</span>)}</span>
          </div>
        </div>
      ))}
      <h3>Armi della torre ({p.armi.length} su {armiMassime(p)})</h3>
      {p.armi.map((a) => {
        const d = armi[a.id]
        const chiave = d.evoluzione.benedizione
        return (
          <Riga key={a.id} icona={d.icona} scuole={[d.scuola]} rarita={a.evoluta ? 4 : 2} titolo={a.evoluta ? d.evoluzione.nome : d.nome + ', livello ' + a.livello} destra={quota(a.id)}>
            {a.evoluta ? d.evoluzione.testo : 'Diventa ' + d.evoluzione.nome + ' al livello ' + regole.torre.livello_massimo_arma + ' con ' + benedizioni[chiave].nome + (p.benedizioni[chiave] ? ' (ce l\'hai)' : '')}
          </Riga>
        )
      })}
      {Object.keys(p.benedizioni).length ? <h3>Benedizioni ({Object.keys(p.benedizioni).length} su {regole.torre.benedizioni_massime})</h3> : null}
      {Object.entries(p.benedizioni).map(([id, liv]) => {
        const b = benedizioni[id]
        return <Riga key={id} icona={b.icona} scuole={b.scuola ? [b.scuola] : []} rarita={b.rarita} titolo={b.nome} destra={'×' + liv}>{b.testo}</Riga>
      })}
      {p.reliquie.length ? <h3>Reliquie ({p.reliquie.length})</h3> : null}
      {p.reliquie.map((id) => <Riga key={id} icona={reliquie[id].icona} scuole={reliquie[id].scuole} rarita={reliquie[id].rarita} titolo={reliquie[id].nome} destra={quota(id)}>{reliquie[id].testo}</Riga>)}
    </Pannello>
  )
}

export function Codice({ g, onChiudi }) {
  const viste = g.progressi.sinergieViste
  const tutte = [...Object.keys(sinergie.coppie), ...Object.keys(sinergie.maestrie).map((x) => 'maestria_' + x)]
  return (
    <Pannello alto titolo="Codice delle sinergie" sotto={viste.length + ' scoperte su ' + tutte.length + '. Ogni scoperta vale ' + regole.rune.per_sinergia_nuova + ' rune.'} onChiudi={onChiudi}>
      {tutte.map((id) => {
        const s = trovaSinergia(id)
        const nota = viste.includes(id)
        return (
          <div key={id} className={'riga' + (nota ? '' : ' spenta')}>
            <Medaglia icona={nota ? s.icona : 'padlock'} scuole={nota ? s.scuole : []} spenta={!nota} rarita={nota ? (s.maestria ? 4 : 3) : 1} lato={42} />
            <div className="testo">
              <strong>{nota ? s.nome : 'Da scoprire'}</strong>
              {nota ? <span>{s.testo}</span> : null}
              <span className="righe">{s.scuole.map((x) => <Scuola key={x} id={x} />)}<span className="nota">{s.maestria ? sinergie.soglia_maestria + ' della stessa scuola' : sinergie.soglia_coppia + ' e ' + sinergie.soglia_coppia}</span></span>
            </div>
          </div>
        )
      })}
    </Pannello>
  )
}

export { edifici }
