import { expect, it } from 'vitest'
import { translate as t } from '@/i18n/i18n'
import { formatCurrencyAmount } from '../../../../../shared/agent-usage/display/currency-format'
import { formatCompactExtraUsage } from './format-compact-extra-usage'
import { renderUncappedBalanceLine } from './provider-extra-usage-section'

const currency = (balance: number | null) => ({
  enabled: true,
  disabledReason: null,
  resetsAt: null,
  unit: 'currency' as const,
  balance,
  currencyCode: 'USD',
  spent: null,
  spendLimit: null,
  spentPercent: null
})

const credits = (balance: number, unlimited = false) => ({
  enabled: true,
  disabledReason: null,
  resetsAt: null,
  unit: 'credits' as const,
  balance,
  unlimited
})

it('names a currency balance', () => {
  expect(formatCompactExtraUsage(currency(12), t)).toBe(`${formatCurrencyAmount(12, 'USD')} bal`)
})

it('an unavailable currency balance is blank', () => {
  expect(formatCompactExtraUsage(currency(null), t)).toBe('')
})

it('pluralizes credit balances using the rounded displayed count in English', () => {
  const cases: [number, string, string][] = [
    [-1, '0 credits', '0 credits available'],
    [Number.NaN, '0 credits', '0 credits available'],
    [0, '0 credits', '0 credits available'],
    [0.4, '0 credits', '0 credits available'],
    [0.5, '1 credit', '1 credit available'],
    [0.8, '1 credit', '1 credit available'],
    [1, '1 credit', '1 credit available'],
    [1.2, '1 credit', '1 credit available'],
    [1.5, '2 credits', '2 credits available'],
    [40, '40 credits', '40 credits available']
  ]
  for (const [balance, chip, line] of cases) {
    expect(formatCompactExtraUsage(credits(balance), t)).toBe(chip)
    expect(renderUncappedBalanceLine(credits(balance), t)).toBe(line)
  }
  expect(formatCompactExtraUsage(credits(0, true), t)).toBe('Unlimited')
  expect(renderUncappedBalanceLine(credits(0, true), t)).toBe('Unlimited')
})
