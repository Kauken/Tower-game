// Due cose salvate, separate apposta:
//   i progressi   rune, scuole, bauli, record. Non si perdono mai.
//   la partita    l'assedio in corso, salvato in ogni momento di quiete.
// Si passa tutto da qui: con Capacitor si cambia questo file e basta.

import { progressi as regole, scuole, sinergie } from './config.js'

const PROGRESSI = 'borgo_progressi'
const PARTITA = 'borgo_partita'
const ROTTO = 'borgo_non_letto'

const posto = () => {
  try {
    return window.localStorage
  } catch (e) {
    return null
  }
}
const scrivi = (chiave, testo) => {
  try {
    posto().setItem(chiave, testo)
    return true
  } catch (e) {
    return false
  }
}
const leggi = (chiave) => {
  try {
    return posto().getItem(chiave)
  } catch (e) {
    return null
  }
}
const togli = (chiave) => {
  try {
    posto().removeItem(chiave)
  } catch (e) {
    /* niente da togliere */
  }
}

export function progressiNuovi() {
  return {
    versione: regole.versione, rune: 0, scuole: Object.keys(scuole).filter((s) => !scuole[s].prezzo), bauli: [], fondamenta: {},
    gradoMassimo: 0, sinergieViste: [], partite: 0, vittorie: 0, ondataMigliore: 0, audio: true, guardiano: 'capitano', guida: false
  }
}

export function leggiProgressi() {
  const testo = leggi(PROGRESSI)
  if (!testo) return progressiNuovi()
  try {
    const d = JSON.parse(testo)
    if (d.versione !== regole.versione) throw new Error('versione')
    return { ...progressiNuovi(), ...d }
  } catch (e) {
    scrivi(ROTTO, testo) // mai buttare un salvataggio che non si capisce
    return progressiNuovi()
  }
}

export const scriviProgressi = (d) => scrivi(PROGRESSI, JSON.stringify(d))
export const leggiPartita = () => leggi(PARTITA)
export const scriviPartita = (testo) => scrivi(PARTITA, testo)
export const togliPartita = () => togli(PARTITA)
export const totaleSinergie = Object.keys(sinergie.coppie).length + Object.keys(sinergie.maestrie).length
