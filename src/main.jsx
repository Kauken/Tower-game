import React from 'react'
import { createRoot } from 'react-dom/client'
import './ui/stile.css'
import { mettiCornici } from './ui/cornici.js'
import { trovaErrori } from './game/config.js'
import App from './ui/App.jsx'

mettiCornici()
const radice = createRoot(document.getElementById('root'))
const errori = trovaErrori()

// Una configurazione incoerente ferma il gioco qui, e dice cosa non va.
if (errori.length) {
  radice.render(
    <div className="guasto">
      <h1>Il gioco non può partire</h1>
      <p>In uno dei file dentro config/ c'è qualcosa che non torna:</p>
      <ul>{errori.map((e) => <li key={e}>{e}</li>)}</ul>
    </div>
  )
} else radice.render(<App />)
