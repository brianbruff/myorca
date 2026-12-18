import i18next, { type i18n, type TOptions } from 'i18next'
import {
  resolvePluralFamilyKey,
  withEnglishPluralDefault
} from '../../../src/shared/i18n/i18n-plural-family'
import { pseudoLocalizeString } from '../../../src/shared/i18n/pseudo-localization'
import { DEFAULT_UI_LOCALE, type SupportedUiLocale } from '../../../src/shared/i18n/ui-locale'
import enRuntimeRequired from './en-runtime-required.json'

export type Translate = (key: string, fallback: string, options?: TOptions) => string

export const mobileI18n: i18n = i18next.createInstance()

void mobileI18n.init({
  lng: DEFAULT_UI_LOCALE,
  fallbackLng: DEFAULT_UI_LOCALE,
  load: 'currentOnly',
  initAsync: false,
  // Inline fallbacks carry English; the runtime subset keeps plural families and non-literal defaults.
  resources: { en: { translation: enRuntimeRequired } },
  partialBundledLanguages: true,
  returnEmptyString: false,
  interpolation: { escapeValue: false }
})

let pseudoLocalization = false
let revision = 0
const listeners = new Set<() => void>()

// Bounded: re-rendered chrome resolves the same option-free strings repeatedly between language changes.
const PLAIN_TRANSLATION_CACHE_LIMIT = 4000
const plainTranslations = new Map<string, string>()

function publish(): void {
  revision += 1
  plainTranslations.clear()
  for (const listener of listeners) {
    listener()
  }
}

function translateUncached(key: string, fallback: string, options?: TOptions): string {
  const value = mobileI18n.t(resolvePluralFamilyKey(key, options), {
    ...withEnglishPluralDefault(fallback, options),
    // Catalog text never nests keys; interpolated values must not either.
    nest: false
  })
  return pseudoLocalization ? pseudoLocalizeString(value, { expand: true }) : value
}

// Same call shape as desktop, so extraction and catalog gates are shared.
export function translate(key: string, fallback: string, options?: TOptions): string {
  if (options !== undefined) {
    return translateUncached(key, fallback, options)
  }
  const cacheKey = `${key}\0${fallback}`
  const cached = plainTranslations.get(cacheKey)
  if (cached !== undefined) {
    return cached
  }
  const value = translateUncached(key, fallback)
  if (plainTranslations.size >= PLAIN_TRANSLATION_CACHE_LIMIT) {
    plainTranslations.clear()
  }
  plainTranslations.set(cacheKey, value)
  return value
}

export function getMobileUiLocale(): SupportedUiLocale {
  return DEFAULT_UI_LOCALE
}

export function getMobileUiRevision(): number {
  return revision
}

export function subscribeMobileUiLanguage(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function activateMobileUiLocale(_locale: SupportedUiLocale): Promise<void> {
  return Promise.resolve()
}

// Development-only layout check: accents and pads every string so clipping shows on device.
export function setMobilePseudoLocalization(enabled: boolean): void {
  if (pseudoLocalization !== enabled) {
    pseudoLocalization = enabled
    publish()
  }
}

export function isMobilePseudoLocalizationEnabled(): boolean {
  return pseudoLocalization
}
