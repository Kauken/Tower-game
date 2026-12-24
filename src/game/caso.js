// Il caso, ma ripetibile: lo stato e' un numero solo dentro la partita, quindi
// si salva insieme a lei e ricaricando escono le stesse cose.

export function semeNuovo() {
  return (Math.random() * 0xffffffff) >>> 0
}

export function caso(p) {
  p.caso = (p.caso + 0x6d2b79f5) >>> 0
  let t = p.caso
  t = Math.imul(t ^ (t >>> 15), t | 1)
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

export function casoFra(p, a, b) {
  return a + caso(p) * (b - a)
}

export function mescola(p, lista) {
  for (let i = lista.length - 1; i > 0; i--) {
    const j = Math.floor(caso(p) * (i + 1))
    const x = lista[i]
    lista[i] = lista[j]
    lista[j] = x
  }
  return lista
}

// Estrae `quanti` elementi diversi da [{valore, peso}].
export function estraiPesati(p, voci, quanti) {
  const resto = voci.filter((v) => v.peso > 0)
  const presi = []
  while (presi.length < quanti && resto.length) {
    let totale = 0
    for (const v of resto) totale += v.peso
    let tiro = caso(p) * totale
    let i = 0
    while (i < resto.length - 1 && tiro >= resto[i].peso) {
      tiro -= resto[i].peso
      i++
    }
    presi.push(resto[i].valore)
    resto.splice(i, 1)
  }
  return presi
}
