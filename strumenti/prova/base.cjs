// Prove nel browser vero, col tocco. Prima: npx vite --port 5199 --strictPort
// Le fotografie finiscono nella cartella scritta in FOTO.
const { chromium } = require('playwright')
const CARTELLA = process.env.FOTO || require('os').tmpdir()
exports.CARTELLA = CARTELLA
exports.apri = async (salvata, scala = 1, vp = { width: 390, height: 844 }) => {
  const b = await chromium.launch()
  const c = await b.newContext({ viewport: vp, deviceScaleFactor: scala, hasTouch: true, isMobile: true })
  if (salvata) await c.addInitScript((t) => { if (!sessionStorage.x) { sessionStorage.x = 1; const p = JSON.parse(t); p.salvatoIl = Date.now(); localStorage.setItem('vallechiara_fattoria', JSON.stringify(p)) } }, require('fs').readFileSync(salvata, 'utf8'))
  const p = await c.newPage()
  p.errori = []
  p.on('pageerror', (e) => { p.errori.push(e.message); console.log('ERR', e.stack.split('\n').slice(0, 4).join(' | ')) })
  p.on('console', (m) => m.type() === 'error' && console.log('CON', m.text().slice(0, 200)))
  await p.goto('http://localhost:5199/Tower-game/')
  await p.waitForFunction(() => window.gioco?.vw > 0, { timeout: 8000 })
  await p.waitForTimeout(500)
  const cdp = await c.newCDPSession(p)
  const T = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) })
  p.striscia = async (punti, ms = 16) => { await T('touchStart', [punti[0]]); for (const q of punti.slice(1)) { await T('touchMove', [q]); await p.waitForTimeout(ms) } await T('touchEnd', []) }
  p.tieni = async (x, y, ms) => { await T('touchStart', [[x, y]]); await p.waitForTimeout(ms); await T('touchEnd', []) }
  // da celle a punti dello schermo
  p.dove = (x, y) => p.evaluate(([x, y]) => [(x * 48 - gioco.cam.x) * gioco.cam.z, (y * 48 - gioco.cam.y) * gioco.cam.z], [x, y])
  p.foto = (n) => p.screenshot({ path: CARTELLA + '/' + n + '.png' })
  p.fine = () => b.close()
  return p
}
