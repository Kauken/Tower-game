// Gioca seguendo solo i consigli a schermo. Uso: node segui.cjs [salvata] [secondi] [fino]
const { apri, CARTELLA } = require('./base.cjs')
const [, , salva, sec = 70, fino = 99] = process.argv
;(async () => {
  const p = await apri(salva && salva !== '-' ? salva : null)
  const t0 = Date.now()
  await p.click('text=Comincia', { timeout: 500 }).catch(() => {})
  let ultima = -1, gioco_s = 0, fermo = 0, prima = ''
  const conta = {}
  const avanti = (s) => p.evaluate(async (s) => { const P = await import('/Tower-game/src/game/partita.js'); for (let k = 0; k < s * 10; k++) P.passo(gioco.p, 0.1) }, s)
  while (Date.now() - t0 < sec * 1000) {
    const st = await p.evaluate(() => ({ m: gioco.p.missione, t: Math.round(gioco.p.tempo), s: gioco.suggerimento, pan: gioco.pannello, carta: !!gioco.carta, mano: gioco.mano, sacca: gioco.sacca, soldi: Math.floor(gioco.p.monete), occ: gioco.p.mezzo.stato }))
    if (st.m !== ultima) { console.log('m' + st.m, (st.t / 60).toFixed(1) + ' min', st.soldi + ' monete'); ultima = st.m; if (st.m >= fino) break; await p.foto('m' + st.m) }
    if (st.carta) { await p.click('.festa .tasto'); continue }
    const c = st.s
    const k = c ? c.testo : 'niente'
    conta[k] = (conta[k] || 0) + 1
    fermo = k === prima ? fermo + 1 : 0; prima = k
    if (fermo === 40) { console.log('FERMO su', k, JSON.stringify(st)); await p.foto('fermo'); break }
    if (c?.dove) {
      if (c.dove === 'mezzo') { await p.locator('.meta').click(); await p.waitForTimeout(80); await p.foto('mezzo'); await p.locator('.velo .tasto').first().click(); await p.locator('.chiudi').click() }
      const nome = { sacca: 'Sacca', bottega: 'Bottega', costruisci: 'Costruisci', paese: 'Paese', persone: 'Persone' }[c.dove]
      if (c.dove === 'sacca') { if (!st.sacca) await p.locator('.barra .presa').first().click(); await p.waitForTimeout(60); const v = p.locator('.semi .presa'); const n = await v.count(); if (n) { const vuole = /becchime/.test(c.testo) ? 'Becchime' : /alberelli/.test(c.testo) ? 'Alberelli' : /zucca/.test(c.testo) ? 'zucca' : null; if (vuole) await v.filter({ hasText: vuole }).click(); else { for (let i = 0; i < n; i++) { const t = await v.nth(i).innerText(); if (!/Becchime|Alberelli|Concime|Rovi|Meli/.test(t) && !/^0|\n0/.test(t)) { await v.nth(i).click(); break } } } } }
      else if (nome) {
        await p.locator('.barra .presa', { hasText: nome }).click(); await p.waitForTimeout(80)
        const vuole = (c.testo.match(/becchime|gallina|semi di \w+|assi|pecora|mucca/i) || [])[0]
        if (c.dove === 'bottega') await p.locator('article', { hasText: new RegExp(vuole || 'Semi di rapa', 'i') }).first().locator('.compra').click()
        else if (c.dove === 'costruisci') { const q = (c.testo.match(/metti (?:un )?(.+)$/) || [0, 'campo'])[1]; await p.locator('.edificio', { hasText: new RegExp('^' + q, 'i') }).first().click(); await p.waitForTimeout(80); if (await p.locator('.inMano .tasto', { hasText: 'Metti' }).count()) { await p.foto('posa_' + q); await p.locator('.inMano .tasto', { hasText: 'Metti' }).click(); await p.waitForTimeout(80); if (await p.locator('.inMano .chiaro').count()) await p.locator('.inMano .chiaro').click() } else console.log('non si posa', q) }
        else if (c.dove === 'persone') { await p.foto('persone'); const m = (c.testo.match(/qui: (\w+)/) || [])[1]; if (/attrezzi/.test(c.testo)) await p.locator('.velo .tasto:not([disabled])').first().click(); else await p.locator('.mestiere', m ? { hasText: new RegExp('^' + m, 'i') } : {}).first().click() }
        else if (c.dove === 'paese') await p.locator('.velo .tasto:not(.chiaro):not([disabled])').first().click({ timeout: 500 }).catch(() => {})
        await p.waitForTimeout(60)
        if (await p.locator('.chiudi').count()) await p.locator('.chiudi').click()
      }
    } else if (c?.dito) {
      const d = c.dito
      await p.evaluate((d) => { const s = [(d.x * 48 - gioco.cam.x) * gioco.cam.z, (d.y * 48 - gioco.cam.y) * gioco.cam.z]; if (s[0] < 60 || s[0] > gioco.vw - 60 || s[1] < 200 || s[1] > gioco.vh - 180) gioco.guarda(d.x, d.y) }, d)
      await p.waitForTimeout(fermo ? 450 : 200)
      const [x, y] = await p.dove(d.x, d.y)
      if (d.dx || d.dy) { const [x1, y1] = await p.dove(d.x + (d.dx || 0), d.y + (d.dy || 0)); const v = []; for (let i = 0; i <= 6; i++) v.push([x + (x1 - x) * i / 6, y + (y1 - y) * i / 6]); await p.striscia(v, 20) }
      else await p.tieni(x, y, /Tieni/.test(c.testo) ? 1500 : /premuto/.test(c.testo) ? 800 : 60)
      await p.waitForTimeout(80)
      if (/cartello|migliorare/.test(c.testo) && await p.locator('.velo .tasto').count()) { await p.locator('.velo .tasto').first().click({ timeout: 500 }).catch(() => {}); await p.waitForTimeout(60) }
      if (await p.locator('.chiudi').count()) await p.locator('.chiudi').click()
    }
    await avanti(c ? 1.5 : 12)
    await p.waitForTimeout(260)
  }
  console.log(JSON.stringify(Object.entries(conta).sort((a, b) => b[1] - a[1]).slice(0, 14)))
  await p.evaluate(async () => { const P = await import('/Tower-game/src/game/partita.js'); return P.impacchetta(gioco.p) }).then((t) => require('fs').writeFileSync(CARTELLA + '/segui.json', t))
  await p.foto('ultima'); await p.fine()
})().catch((e) => { console.log('ROTTO', e.message.slice(0, 400)); process.exit(1) })
