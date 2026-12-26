import { ptBRMessages } from './pt-BR'
import type { MessageKey } from './pt-BR'

export type { MessageKey }

/** Valores aceitos nos marcadores `{chave}` das mensagens. */
export type TranslationParams = Record<string, string | number>

/** Substitui `{chave}` pelos parâmetros informados. */
const PLACEHOLDER = /\{(\w+)\}/g

export function translate(key: MessageKey, params?: TranslationParams): string {
  const template = ptBRMessages[key] ?? key
  if (!params) return template

  return template.replace(PLACEHOLDER, (match, name: string) => {
    const value = params[name]
    return value === undefined ? match : String(value)
  })
}
