import React, { useEffect, useReducer, useRef, useState } from 'react'
import { edifici, guardiani, nemici, scuole, armi, partita as regole, ondate } from '../game/config.js'
import { creaGioco } from '../game/gioco.js'
import { sogliaEsperienza, macerie, costoMiglioria, costoRicostruzione, resoDemolizione } from '../game/partita.js'
import { anteprima, atto } from '../game/nemici.js'
import { edificiAperti, attivaConEdificio } from '../game/offerte.js'
import { Icona, Medaglia, Tasto, Ritratto, Pannello, Oro, ONDATE } from './pezzi.jsx'
import { SceltaCarte, Mercante, Bivio } from './Scelte.jsx'
import { Scheda } from './Scheda.jsx'
import { Titolo, Fine } from './Menu.jsx'

const g = creaGioco()
if (import.meta.env.DEV) window.gioco = g

export default function App() {
  const [, batti] = useReducer((x) => x + 1, 0)
  const tela = useRef(null)
  const [scheda, apriScheda] = useState(false)

  useEffect(() => {
    const scollega = g.collega(tela.current, batti)
    const misura = () => g.misura()
    const nascosta = () => {
      if (document.hidden && g.p && g.p.fase === 'ondata' && !g.p.scelte.length) {
        g.pausa = true
        batti()
      }
    }
    window.addEventListener('resize', misura)
    document.addEventListener('visibilitychange', nascosta)
    const tasti = (e) => {
      if (e.key === 'Escape' && g.p && g.p.fase !== 'fine') {
        g.pausa = !g.pausa
        batti()
      }
    }
    window.addEventListener('keydown', tasti)
    return () => {
      scollega()
      window.removeEventListener('resize', misura)
      document.removeEventListener('visibilitychange', nascosta)
      window.removeEventListener('keydown', tasti)
    }
  }, [])

  const p = g.p
  const s = p && p.scelte[0]
  const apri = (si) => {
    g.pausa = si
    apriScheda(si)
  }
  return (
    <main onPointerDownCapture={() => g.suono.sblocca()}>
      <canvas
        ref={tela}
        onPointerDown={(e) => { e.currentTarget.setPointerCapture?.(e.pointerId); g.ditoGiu(e) }}
        onPointerMove={g.ditoMuove}
        onPointerUp={g.ditoSu}
        onPointerCancel={g.ditoVia}
      />
      {!p ? <Titolo g={g} /> : null}
      {p && p.fase !== 'fine' ? <Cruscotto p={p} /> : null}
      {p && p.fase === 'quiete' && !s ? <Quiete p={p} onScheda={() => apri(true)} /> : null}
      {p && p.fase === 'ondata' && !s ? <Battaglia p={p} onScheda={() => apri(true)} /> : null}
      {p && p.fase !== 'fine' ? <Avvisi /> : null}
      {s && !scheda && !g.pausa ? (s.tipo === 'mercante' ? <Mercante g={g} s={s} /> : s.tipo === 'bivio' ? <Bivio g={g} s={s} /> : <SceltaCarte g={g} s={s} />) : null}
      {scheda && p ? <Scheda g={g} onChiudi={() => apri(false)} /> : null}
      {g.pausa && !scheda && p && p.fase !== 'fine' ? <Pausa /> : null}
      {p && p.fase === 'fine' && g.resoconto ? <Fine g={g} /> : null}
    </main>
  )
}

function Cruscotto({ p }) {
  const quiete = p.fase === 'quiete'
  const n = quiete ? p.ondata + 1 : p.ondata
  const vita = Math.max(0, p.vita / p.vitaMassima)
  const boss = p.boss && p.boss.attivo ? p.boss : null
  const arrivati = p.totaleOndata ? p.prossimo / p.totaleOndata : 0
  return (
    <div className="cruscotto">
      <div className="fila">
        <div className="vita" role="img" aria-label={'Vita della torre ' + Math.ceil(p.vita) + ' su ' + p.vitaMassima}>
          <i style={{ transform: 'scaleX(' + vita + ')', background: vita > 0.5 ? '#6fbf4a' : vita > 0.25 ? '#e8a93a' : '#e2503a' }} />
          <Icona nome="stone-tower" lato={18} /><b>{Math.ceil(p.vita)}</b><span>/ {p.vitaMassima}</span>
        </div>
        <Oro n={p.oro} />
        <Tasto className="tondo" onClick={() => { g.pausa = true }} aria-label="Pausa"><Icona nome="pause-button" lato={18} /></Tasto>
      </div>
      {boss ? (
        <div className="boss"><b>{nemici[boss.id].nome}</b><span className="barra"><i style={{ width: Math.max(0, (100 * boss.vita) / boss.vitaMassima) + '%' }} /></span></div>
      ) : (
        <div className="fila stretta">
          <b className="ondata">Ondata {n}<small>/{ONDATE}</small></b>
          {quiete ? <span className="nomeOndata">{ondate.ondate[n - 1].nome}</span> : (
            <span className="barra orda" role="img" aria-label="Quanta orda è già arrivata"><i style={{ width: arrivati * 100 + '%' }} /></span>
          )}
          <span className="livello" role="img" aria-label={'Livello ' + p.livello}><i style={{ width: Math.min(100, (100 * p.esperienza) / sogliaEsperienza(p)) + '%' }} /><b>Liv. {p.livello}</b></span>
        </div>
      )}
      {quiete ? <Arrivano n={n} sfida={p.sfidaAccettata} /> : null}
    </div>
  )
}

function Arrivano({ n, sfida }) {
  const [aperto, apri] = useState(false)
  const a = anteprima(n)
  const forti = (id) => Object.entries(nemici[id].resistenze || {}).filter(([s, v]) => v > 1 && g.p.scuoleAperte.includes(s)).map(([s]) => s)
  const duri = (id) => Object.entries(nemici[id].resistenze || {}).filter(([s, v]) => v < 1 && g.p.scuoleAperte.includes(s)).map(([s]) => s)
  return (
    <>
      <button type="button" className="arrivano" onClick={() => apri(true)}>
        <span>{sfida ? 'Sfida! Arrivano' : 'Arrivano'}</span>
        {a.voci.map((v) => <span key={v.id} className={nemici[v.id].boss ? 'capo' : ''}><Ritratto id={v.id} lato={28} />{v.quanti > 1 ? v.quanti : ''}</span>)}
        <Icona nome="help" lato={18} />
      </button>
      {aperto ? (
        <Pannello titolo={a.nome} sotto={atto(n).nome} onChiudi={() => apri(false)}>
          {a.voci.map((v) => (
            <div key={v.id} className="riga">
              <Ritratto id={v.id} lato={46} />
              <div className="testo">
                <strong>{nemici[v.id].nome}{v.quanti > 1 ? ' ×' + v.quanti : ''}</strong>
                <span>{nemici[v.id].testo}</span>
                <span className="righe">
                  {forti(v.id).map((s) => <span key={s} style={{ color: scuole[s].colore }}>Debole: {scuole[s].nome}</span>)}
                  {duri(v.id).map((s) => <span key={s} className="nota">Resiste: {scuole[s].nome}</span>)}
                </span>
              </div>
            </div>
          ))}
          {a.campioni ? <p className="spiega">Fra loro {a.campioni > 1 ? 'ci sono ' + a.campioni + ' campioni' : 'c\'è un campione'}: più grossi, e lasciano un forziere.</p> : null}
        </Pannello>
      ) : null}
    </>
  )
}

function Quiete({ p, onScheda }) {
  const rotte = macerie(p)
  const costo = rotte.reduce((t, s) => t + costoRicostruzione(s), 0)
  const minimo = rotte.length ? Math.min(...rotte.map(costoRicostruzione)) : 0
  const r = p.riepilogo
  const prima = g.progressi.partite === 0 && p.ondata === 0
  const mano = g.mano
  return (
    <>
      {mano.scelta ? <Struttura p={p} s={mano.scelta} /> : (
        <div className="fumetto">
          {mano.tipo ? <><b>{edifici[mano.tipo].nome}.</b> {edifici[mano.tipo].testo} Tocca un posto libero.</>
            : prima && p.strutture.length <= regole.campo.case ? <><b>Le linee rosse sono la strada dell'orda.</b> Compra una torretta qui sotto e mettila vicino a dove passano.</>
              : prima ? <>Ben fatto. Un muro li farebbe girare più largo: provaci, poi suona il corno.</>
                : r ? <>Ondata {r.ondata} respinta: <b>+{r.bottino + r.tasse + r.mercati + r.premio} oro</b>. {r.salve} case su {r.case} hanno pagato {r.tasse}.</>
                  : <>Costruisci, poi suona il corno quando sei pronto. Non c'è fretta.</>}
        </div>
      )}
      <div className="fondo">
        <div className="edifici">
          {edificiAperti(p).map((id) => {
            const e = edifici[id]
            const accende = attivaConEdificio(p, id).length > 0
            return (
              <button type="button" key={id} className={'edificio' + (mano.tipo === id ? ' scelto' : '') + (p.oro < e.costo ? ' caro' : '') + (accende ? ' accende' : '')} onClick={() => (p.oro < e.costo ? g.avvisa('Costa ' + e.costo + ' oro', 'ampolla') : g.prendi(id))}>
                <Medaglia icona={e.icona} scuole={e.scuola ? [e.scuola] : []} lato={38} />
                <Oro n={e.costo} />
              </button>
            )
          })}
        </div>
        <div className="fila">
          <Tasto onClick={onScheda} aria-label="Il tuo assedio"><Icona nome="linked-rings" lato={24} />{p.sinergie.length ? <em>{p.sinergie.length}</em> : null}</Tasto>
          {mano.tipo ? <Tasto onClick={g.posa}><Icona nome="cancel" lato={18} />Posa</Tasto>
            : rotte.length ? <Tasto onClick={g.ricostruisciTutto} spento={p.oro < minimo}><Icona nome="hammer-nails" lato={20} />Ricostruisci {rotte.length}: {costo}</Tasto> : null}
          <Tasto className="primo largo" onClick={g.avvia}><Icona nome="crossed-swords" lato={22} />Suona il corno</Tasto>
        </div>
      </div>
    </>
  )
}

function Struttura({ p, s }) {
  if (s.tipo === 'casa') {
    return (
      <div className="fumetto scelta">
        <div><b>{s.viva ? 'Casa' : 'Casa bruciata'}</b><span>{s.viva ? 'Paga ' + Math.round(regole.casa.tassa * p.S.tasse) + ' oro a ogni ondata, se resta in piedi.' : 'Finché è a terra non paga le tasse.'}</span></div>
        {s.viva ? null : <Tasto className="primo" spento={p.oro < costoRicostruzione(s)} onClick={g.ricostruisci}>Ricostruisci <Oro n={costoRicostruzione(s)} /></Tasto>}
      </div>
    )
  }
  const e = edifici[s.tipo]
  const massimo = s.livello >= regole.strutture.livello_massimo
  return (
    <div className="fumetto scelta">
      <div><b>{e.nome}, livello {s.livello}</b><span>{s.viva ? (massimo ? 'È al massimo.' : 'Prossimo livello: ' + e.miglioria.testo.toLowerCase() + '.') : 'È stato distrutto.'}</span></div>
      <div className="fila">
        <Tasto onClick={g.demolisci}>Smonta <Oro n={'+' + resoDemolizione(s)} /></Tasto>
        {!s.viva ? <Tasto className="primo" spento={p.oro < costoRicostruzione(s)} onClick={g.ricostruisci}>Ricostruisci <Oro n={costoRicostruzione(s)} /></Tasto>
          : massimo ? null : <Tasto className="primo" spento={p.oro < costoMiglioria(s)} onClick={g.migliora}>Migliora <Oro n={costoMiglioria(s)} /></Tasto>}
      </div>
    </div>
  )
}

function Battaglia({ p, onScheda }) {
  const m = guardiani[p.guardiano].magia
  const s = scuole[guardiani[p.guardiano].scuola]
  const totale = m.ricarica / p.S.magia_ricarica
  const pronta = p.magiaT <= 0
  const prima = g.progressi.partite === 0 && p.ondata === 1
  return (
    <>
      {prima && p.tempoOndata < 14 ? <div className="fumetto"><b>La torre spara da sola.</b> Tu tocca il campo, dove sono più fitti, per lanciare: {m.nome}.</div> : null}
      {!prima && p.ampolle.length && p.ondata < 4 ? <div className="fumetto">Un'ampolla! <b>Toccala quando ti serve</b>: resta lì ad aspettarti.</div> : null}
      <div className="fondo battaglia">
        <div className="magia" style={{ color: s.colore, background: s.scuro }}>
          <span className="ricarica" style={{ transform: 'scaleY(' + Math.max(0, Math.min(1, p.magiaT / totale)) + ')' }} />
          <Icona nome={m.icona} lato={42} />
        </div>
        <div className="stato">
          <b>{m.nome}</b>
          <span>{pronta ? 'Pronta: tocca il campo' : 'Fra ' + Math.ceil(p.magiaT) + ' secondi'}</span>
          <span className="cinte">{p.armi.map((a) => <span key={a.id} style={{ color: scuole[armi[a.id].scuola].colore }}><Icona nome={armi[a.id].icona} lato={18} />{a.evoluta ? '★' : a.livello}</span>)}</span>
        </div>
        <Tasto onClick={onScheda} aria-label="Il tuo assedio"><Icona nome="linked-rings" lato={24} />{p.sinergie.length ? <em>{p.sinergie.length}</em> : null}</Tasto>
        <Tasto onClick={g.cambiaVelocita} aria-label="Velocità">×{g.velocita}</Tasto>
      </div>
    </>
  )
}

function Avvisi() {
  return (
    <div className="avvisi" aria-live="polite">
      {g.avvisi.map((a) => a.tipo === 'sinergia' ? (
        <div key={a.k} className="avviso sinergia">
          <Medaglia icona={a.icona} scuole={a.scuole} rarita={4} lato={54} />
          <div><small>{a.evoluzione ? 'Evoluzione' : 'Sinergia accesa'}</small><strong>{a.testo}</strong><span>{a.dettaglio}</span></div>
        </div>
      ) : <div key={a.k} className={'avviso ' + a.tipo}>{a.testo}</div>)}
    </div>
  )
}

function Pausa() {
  const [sicuro, chiedi] = useState(false)
  const p = g.p
  return (
    <Pannello titolo="Tregua" sotto={'Ondata ' + Math.min(ONDATE, p.fase === 'quiete' ? p.ondata + 1 : p.ondata) + ' di ' + ONDATE + ', ' + regole.difficolta.gradi[p.grado].nome}>
      <Tasto className="primo grande" onClick={() => { g.pausa = false }}>Riprendi</Tasto>
      <Tasto className="grande" onClick={g.cambiaAudio}><Icona nome={g.progressi.audio ? 'speaker' : 'speaker-off'} lato={20} />Suoni: {g.progressi.audio ? 'accesi' : 'spenti'}</Tasto>
      <Tasto className="grande" onClick={g.esci}>Torna al titolo</Tasto>
      <p className="spiega">{p.fase === 'ondata' ? 'La partita resta salvata a prima di questa ondata.' : 'La partita resta salvata a questo punto.'}</p>
      {sicuro
        ? <Tasto className="grande pericolo" onClick={g.abbandona}>Sì, arrenditi e incassa le rune</Tasto>
        : <Tasto className="grande" onClick={() => chiedi(true)}>Arrenditi</Tasto>}
    </Pannello>
  )
}
