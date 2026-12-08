import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { STRINGS } from './strings'

export type Lang = 'fr' | 'en'
export type Theme = 'dark' | 'light'
export type Strings = (typeof STRINGS)['fr']

type I18nContextValue = {
  lang: Lang
  setLang: (lang: Lang) => void
  theme: Theme
  setTheme: (theme: Theme) => void
  t: Strings
}

const fallbackValue: I18nContextValue = {
  lang: 'fr',
  setLang: () => {},
  theme: 'dark',
  setTheme: () => {},
  t: STRINGS.fr,
}

const I18nContext = createContext<I18nContextValue>(fallbackValue)

function readStored<T extends string>(key: string, allowed: readonly T[], fallback: T): T {
  const saved = localStorage.getItem(key)
  return allowed.includes(saved as T) ? (saved as T) : fallback
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(() => readStored('relais-lang', ['fr', 'en'], 'fr'))
  const [theme, setTheme] = useState<Theme>(() =>
    readStored('relais-theme', ['dark', 'light'], 'dark'),
  )

  useEffect(() => {
    localStorage.setItem('relais-lang', lang)
    document.documentElement.lang = lang
  }, [lang])

  useEffect(() => {
    localStorage.setItem('relais-theme', theme)
    document.documentElement.dataset.theme = theme
  }, [theme])

  return (
    <I18nContext.Provider value={{ lang, setLang, theme, setTheme, t: STRINGS[lang] }}>
      {children}
    </I18nContext.Provider>
  )
}

export function useI18n(): I18nContextValue {
  return useContext(I18nContext)
}
