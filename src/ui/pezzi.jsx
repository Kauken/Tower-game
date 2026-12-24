import React, { useEffect, useRef, useState } from 'react'
import { tracciati, scuole, partita } from '../game/config.js'
import { ritratto } from '../game/sprite.js'

// La moneta si legge anche a 13 pixel: l'icona del set, cosi' piccola, no.
function Moneta({ lato }) {
  return (
    <svg viewBox="0 0 24 24" width={lato} height={lato} aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="#ffcf4a" stroke="#8a5a12" strokeWidth="2.4" />
      <path d="M12 6.5v11M8.8 9.4h6.4M8.8 14.6h6.4" stroke="#8a5a12" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  )
}

export function Icona({ nome, lato = 24, className }) {
  if (nome === 'coins') return <Moneta lato={lato} />
  return (
    <svg className={className} viewBox="0 0 512 512" width={lato} height={lato} aria-hidden="true">
      <path fill="currentColor" d={tracciati[nome]} />
    </svg>
  )
}

// Il medaglione: il colore dice la scuola, la cornice dice quanto e' raro.
export function Medaglia({ icona, scuole: quali = [], rarita = 1, lato = 56, spenta }) {
  const a = quali[0] ? scuole[quali[0]] : null
  const b = quali[1] ? scuole[quali[1]] : a
  const fondo = spenta ? '#2a2233' : a ? `linear-gradient(135deg, ${a.scuro} 49%, ${b.scuro} 51%)` : '#4a3a52'
  return (
    <span className={'medaglia r' + rarita} style={{ width: lato, height: lato, background: fondo, color: spenta ? '#6d6078' : a ? a.colore : '#f0dfc0' }}>
      <Icona nome={icona} lato={lato * 0.62} />
    </span>
  )
}

export function Scuola({ id }) {
  return (
    <span className="scuola" style={{ color: scuole[id].colore }}>
      <Icona nome={scuole[id].icona} lato={14} />
      {scuole[id].nome}
    </span>
  )
}

export function Tasto({ children, className = '', onClick, spento, ...resto }) {
  return (
    <button type="button" className={'tasto ' + className} disabled={spento} onClick={onClick} {...resto}>
      {children}
    </button>
  )
}

const cache = {}
export function Ritratto({ id, lato = 34 }) {
  const chiave = id + lato
  if (!cache[chiave]) cache[chiave] = ritratto(id, lato)
  return <img src={cache[chiave]} width={lato} height={lato} alt="" />
}

// Una scelta che compare mentre stavi toccando il campo non deve scattare da
// sola: per un attimo i tocchi non valgono.
export function useAttesa(chiave) {
  const [pronta, imposta] = useState(false)
  useEffect(() => {
    imposta(false)
    const t = setTimeout(() => imposta(true), 380)
    return () => clearTimeout(t)
  }, [chiave])
  return pronta
}

export function Pannello({ titolo, sotto, children, piede, alto, onChiudi }) {
  const corpo = useRef(null)
  return (
    <div className="velo">
      <section className={'pannello' + (alto ? ' alto' : '')}>
        <header>
          <div>
            <h2>{titolo}</h2>
            {sotto ? <p>{sotto}</p> : null}
          </div>
          {onChiudi ? <Tasto className="tondo" onClick={onChiudi} aria-label="Chiudi"><Icona nome="cancel" lato={18} /></Tasto> : null}
        </header>
        <div className="corpo" ref={corpo}>{children}</div>
        {piede ? <footer>{piede}</footer> : null}
      </section>
    </div>
  )
}

export const Oro = ({ n }) => <span className="oro"><Icona nome="coins" lato={16} />{n}</span>
export const Rune = ({ n }) => <span className="rune"><Icona nome="rune-stone" lato={16} />{n}</span>
export const testoRarita = (r) => ['', 'comune', 'rara', 'leggendaria', 'evoluzione'][r]
export const ONDATE = partita.ondate_totali
