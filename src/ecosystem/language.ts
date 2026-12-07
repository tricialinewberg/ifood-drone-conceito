import { useSyncExternalStore } from 'react'

const key = 'ifood-drone:language'
export type Language = 'pt-BR' | 'en'
function read(): Language {
  try { return localStorage.getItem(key) === 'en' ? 'en' : 'pt-BR' } catch { return 'pt-BR' }
}
let language = read()
const listeners = new Set<() => void>()
function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}
function apply(value: Language) {
  language = value
  listeners.forEach(listener => listener())
}
export function setLanguage(value: Language) {
  try { localStorage.setItem(key, value) } catch { /* Preference remains available for this page. */ }
  apply(value)
}
window.addEventListener('storage', event => {
  if (event.key === key) apply(read())
})
export function useLanguage() {
  const locale = useSyncExternalStore(subscribe, () => language)
  return { locale, t: (pt: string, en: string) => locale === 'en' ? en : pt }
}
