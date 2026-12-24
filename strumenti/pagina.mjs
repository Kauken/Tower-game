// Mette tutto il gioco in un file solo, da provare ovunque: pagina/index.html
//
//   npm run pagina

import fs from 'fs'
import { build } from 'vite'

const { output } = await build({
  logLevel: 'error',
  build: { write: false, assetsInlineLimit: 1e8, cssCodeSplit: false, modulePreload: false, chunkSizeWarningLimit: 5000 }
})
const js = output.find((f) => f.type === 'chunk').code
const css = output.find((f) => f.fileName.endsWith('.css')).source
let html = String(output.find((f) => f.fileName === 'index.html').source)
html = html
  .replace(/<script type="module"[^>]*><\/script>/, '')
  .replace(/<link rel="stylesheet"[^>]*>/, () => '<style>' + css + '</style>')
  .replace('</body>', () => '<script type="module">' + js.replace(/<\/script/g, '<\\/script') + '</script>\n</body>')
const fuori = [...html.matchAll(/(?:src|href)="(?!data:|https:|#)([^"]+)"/g)].map((m) => m[1])
if (fuori.length) throw new Error('La pagina chiede ancora altri file: ' + fuori.join(', '))
fs.mkdirSync('pagina', { recursive: true })
fs.writeFileSync('pagina/index.html', html)
console.log('pagina/index.html, ' + Math.round(html.length / 1024) + ' kB')
