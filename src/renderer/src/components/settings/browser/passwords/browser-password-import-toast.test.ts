import { afterEach, describe, expect, it, vi } from 'vitest'

const toastError = vi.hoisted(() => vi.fn())
const toastSuccess = vi.hoisted(() => vi.fn())

vi.mock('sonner', () => ({
  toast: { error: toastError, success: toastSuccess }
}))

import { toastBrowserPasswordImportResult } from './browser-password-import-toast'

describe('toastBrowserPasswordImportResult', () => {
  afterEach(() => {
    toastError.mockReset()
    toastSuccess.mockReset()
  })

  it.each([
    ['too-large', 'The file is too large to import.'],
    ['malformed-csv', 'The CSV file is not valid.'],
    [
      'missing-columns',
      'The CSV file is missing required columns. It needs URL, username and password columns.'
    ],
    ['too-many-rows', 'The CSV file has too many rows.']
  ])('maps CSV failure code %s to English copy', (code, expectedEn) => {
    toastBrowserPasswordImportResult({ ok: false, reason: 'failed', message: code })
    expect(toastError).toHaveBeenLastCalledWith('Could not import passwords', {
      description: expectedEn
    })
  })

  it('passes through non-code failure messages and ignores cancel', () => {
    toastBrowserPasswordImportResult({ ok: false, reason: 'failed', message: 'Keychain locked' })
    expect(toastError).toHaveBeenCalledWith('Could not import passwords', {
      description: 'Keychain locked'
    })
    toastError.mockReset()

    toastBrowserPasswordImportResult({ ok: false, reason: 'canceled', message: 'too-large' })
    expect(toastError).not.toHaveBeenCalled()
  })
})
