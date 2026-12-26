import { createContext, useContext, useEffect, useMemo } from 'react'
import type { ReactNode } from 'react'
import { DEFAULT_LOCALE, translate } from '@shared/i18n'
import type { MessageKey, TranslationParams } from '@shared/i18n'

type I18nContextValue = {
  t: (key: MessageKey, params?: TranslationParams) => string
}

const I18nContext = createContext<I18nContextValue | null>(null)

function I18nProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    document.documentElement.lang = DEFAULT_LOCALE
  }, [])

  const value = useMemo<I18nContextValue>(
    () => ({
      t: (key, params) => translate(key, params),
    }),
    [],
  )

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n(): I18nContextValue {
  const context = useContext(I18nContext)
  if (!context) throw new Error('useI18n precisa estar dentro de <I18nProvider>')
  return context
}

export { I18nProvider }
