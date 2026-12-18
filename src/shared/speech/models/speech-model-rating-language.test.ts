import { expect, it } from 'vitest'
import { SPEECH_MODEL_CATALOG } from '../../../main/speech/model-catalog'
import type { UiLanguage } from '../../i18n/ui-language'
import { speechModelRatingLanguage } from './speech-model-quality'
import { suggestSpeechModel } from './speech-model-suggestion'

type Languages = { dictation?: string; system?: string; ui?: UiLanguage }

function suggestedId(
  { dictation = 'auto', system, ui }: Languages,
  favorAccuracy: boolean
): string | undefined {
  const language = speechModelRatingLanguage(dictation, system, ui) ?? 'en'
  return suggestSpeechModel(SPEECH_MODEL_CATALOG, language, { favorAccuracy })?.id
}

const suggested = (languages: Languages): (string | undefined)[] =>
  [true, false].map((favorAccuracy) => suggestedId(languages, favorAccuracy))

const ENGLISH = ['parakeet-unified-en-0.6b', 'parakeet-tdt-0.6b-v3-int8']
const KOREAN = ['whisper-large-v3-turbo', 'sense-voice-zh-en-ja-ko-yue']

it('ignores retired interface languages while keeping system and chosen dictation languages', () => {
  expect(suggested({ system: 'en-KR', ui: 'ko' })).toEqual(ENGLISH)
  expect(suggested({ ui: 'ko' })).toEqual(ENGLISH)
  expect(suggested({ system: 'en-US', ui: 'zh-Hant' })).toEqual(ENGLISH)
  expect(suggested({ system: 'en-US', ui: 'de' })).toEqual(ENGLISH)

  // Inputs the app language must not decide.
  expect(suggested({ dictation: 'en', system: 'en-KR', ui: 'ko' })).toEqual(ENGLISH)
  expect(suggested({ dictation: 'ko', system: 'en-KR', ui: 'en' })).toEqual(KOREAN)
  expect(suggested({ system: 'ko-KR', ui: 'en' })).toEqual(KOREAN)
  expect(suggested({ system: 'ko-KR', ui: 'fr' })).toEqual(KOREAN)
  expect(suggested({ system: 'en-US', ui: 'en' })).toEqual(ENGLISH)
  expect(suggested({ system: 'en-US', ui: 'system' })).toEqual(ENGLISH)
  expect(suggested({ system: 'en-US', ui: 'plugin:acme.vietnamese/vi' })).toEqual(ENGLISH)
  expect(suggested({})).toEqual(ENGLISH)
})
