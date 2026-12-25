// L'unico file che tocca la memoria del telefono. Con Capacitor si cambia qui.

// La fattoria vera. Quelle di prima restano dov'erano, sotto i loro nomi.
const VALLE = 'vallechiara_fattoria'
const ROTTO = 'vallechiara_non_letto'
const SUONI = 'vallechiara_suoni'

const prova = (f, altrimenti = null) => {
  try {
    return f()
  } catch (e) {
    return altrimenti
  }
}
export const leggiValle = () => prova(() => window.localStorage.getItem(VALLE))
export const scriviValle = (testo) => prova(() => window.localStorage.setItem(VALLE, testo))
export const togliValle = () => prova(() => window.localStorage.removeItem(VALLE))
// Un salvataggio che non si capisce si mette da parte, non si butta.
export const mettiDaParte = (testo) => prova(() => window.localStorage.setItem(ROTTO, testo))
export const leggiSuoni = () => prova(() => JSON.parse(window.localStorage.getItem(SUONI))) || { effetti: true, musica: true }
export const scriviSuoni = (s) => prova(() => window.localStorage.setItem(SUONI, JSON.stringify(s)))
