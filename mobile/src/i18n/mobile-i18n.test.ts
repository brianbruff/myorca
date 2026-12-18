import { expect, it } from 'vitest'
import { activateMobileUiLocale, getMobileUiLocale, translate } from './mobile-i18n'

it('uses English copy and plural rules even when an older peer requests another locale', async () => {
  await activateMobileUiLocale('ru')
  expect(getMobileUiLocale()).toBe('en')
  const lines = (count: number): string =>
    translate('test.missingPlural', '{{count}} lines', {
      count,
      defaultValue_one: '{{count}} line'
    })
  expect(lines(1)).toBe('1 line')
  // 21 is "one" in Russian.
  expect(lines(21)).toBe('21 lines')
})
