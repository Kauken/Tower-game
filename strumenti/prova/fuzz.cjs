// Dita impazzite per mezzo minuto: niente errori, niente numeri negativi.
// Uso: node fuzz.cjs [valle salvata, oppure -]
const { apri } = require('./base.cjs')
;(async () => {
  const p = await apri(process.argv[2] === '-' ? null : process.argv[2]); const t0 = Date.now(); let n = 0
  const R = (a, b) => a + Math.random() * (b - a)
  const aperti = {}
  while (Date.now() - t0 < 38000) {
    n++
    const k = Math.random()
    if (k < 0.4) { const v = [[R(5, 385), R(130, 830)]]; for (let i = 0; i < 6; i++) v.push([v.at(-1)[0] + R(-60, 60), v.at(-1)[1] + R(-60, 60)]); await p.striscia(v, 8) }
    else if (k < 0.55) await p.tieni(R(5, 385), R(130, 740), R(30, 700))
    else if (k < 0.9) { const b = p.locator('button:visible:not([disabled])'); const c = await b.count(); const q = b.nth(Math.floor(R(0, c))); const t = await q.innerText({ timeout: 200 }).catch(() => ''); if (!/ricomincia/i.test(t)) await q.click({ timeout: 200 }).catch(() => {}) }
    else await p.evaluate(async () => { const P = await import('/Tower-game/src/game/partita.js'); gioco.p.monete += 500; for (let k = 0; k < 50; k++) P.passo(gioco.p, 0.1) })
    const s = await p.evaluate(() => { const p = gioco.p; const male = []; if (!(p.monete >= 0)) male.push('monete ' + p.monete); for (const k in p.roba) if (!(p.roba[k] >= 0)) male.push(k + ' ' + p.roba[k]); for (const b of p.bestie) if (!(b.x > -5 && b.y > -5) || (!b.selvatica && !p.celle[b.casa])) male.push('bestia ' + JSON.stringify(b)); p.celle.forEach((o, i) => o?.t === 'parte' && p.celle[o.di]?.t !== 'edificio' && male.push('parte orfana ' + i)); return { male, pan: gioco.pannello } })
    aperti[s.pan] = 1
    if (s.male.length) { console.log('MALE', s.male.slice(0, 3)); break }
  }
  const b = await p.evaluate(async () => { const P = await import('/Tower-game/src/game/partita.js'); const t = P.impacchetta(gioco.p); const r = P.riapri(t); return [r.p.monete, gioco.p.monete, r.p.bestie.length, r.p.case.length, gioco.p.missione] })
  console.log(process.argv[2], n, 'gesti, errori', p.errori.length, Object.keys(aperti).join(), JSON.stringify(b)); await p.fine()
})().catch((e) => console.log('ROTTO', e.message.slice(0, 300)))
