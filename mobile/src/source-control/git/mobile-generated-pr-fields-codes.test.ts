import { describe, expect, it } from 'vitest'
import { textGenerationFailure } from '../../../../src/shared/text-generation/text-generation-failure-copy'
import type { UnvalidatedRpcRequestPort } from '../../transport/rpc/unvalidated-rpc-request-port'
import { textGenerationErrorText } from '../commits/text-generation-failure-copy'
import { generateMobilePrFields } from '../review/creation/mobile-pr-create-draft'

function computerAnswering(result: unknown): UnvalidatedRpcRequestPort {
  return {
    sendRequest: async (method) => ({ id: method, ok: true, result, _meta: { runtimeId: 'r1' } })
  }
}

const FIELDS = { base: 'main', title: '', body: '', draft: false, provider: 'github' }

describe('generated pull request fields failure codes', () => {
  it('keeps the code a computer sends and presents it in English', async () => {
    const failure = textGenerationFailure('agentAccountPrepareFailed')
    const result = await generateMobilePrFields(
      computerAnswering({ success: false, ...failure }),
      'wt-1',
      FIELDS
    )
    expect(result).toEqual({ success: false, ...failure })
    expect(result.success ? null : textGenerationErrorText(result)).toBe(
      'Failed to prepare the selected agent account for commit message generation.'
    )
  })

  it('reads an older host or malformed codes as the host English', async () => {
    const error = 'Failed to prepare the selected agent account for commit message generation.'
    for (const reply of [
      { success: false, error },
      { success: false, error, errorCode: 4, errorParams: { agent: [] }, errorDetail: {} }
    ]) {
      const result = await generateMobilePrFields(computerAnswering(reply), 'wt-1', FIELDS)
      expect(result).toEqual({ success: false, error })
      expect(result.success ? null : textGenerationErrorText(result)).toBe(error)
    }
  })

  it('keeps numeric params and the verbatim CLI detail', async () => {
    const failure = textGenerationFailure('cliFailedWithDetail', {
      label: 'Codex',
      exitCode: 2,
      detail: 'boom'
    })
    const result = await generateMobilePrFields(
      computerAnswering({ success: false, ...failure }),
      'wt-1',
      FIELDS
    )
    expect(result).toEqual({ success: false, ...failure })
  })
})
