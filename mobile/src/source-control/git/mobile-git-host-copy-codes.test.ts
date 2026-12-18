import { describe, expect, it } from 'vitest'
import { HOST_COPY } from '../../../../src/shared/host-copy/host-copy'
import type { UnvalidatedRpcRequestPort } from '../../transport/rpc/unvalidated-rpc-request-port'
import { translate } from '../../i18n/mobile-i18n'
import { commitMobileHostedReviewStagedChanges } from '../review/creation/mobile-hosted-review-git-preparation'
import { hostedReviewCreateFailureText } from '../review/creation/hosted-review-create-failure-text'
import { hostedReviewCreateFailedSchema } from '../review/creation/hosted-review-reply-schema'

function computerAnswering(result: unknown): UnvalidatedRpcRequestPort {
  return {
    sendRequest: async (method) => ({ id: method, ok: true, result, _meta: { runtimeId: 'r1' } })
  }
}

describe('phone git and hosted-review failure codes', () => {
  it('renders the commit refusal in English', async () => {
    const client = computerAnswering({
      success: false,
      error: HOST_COPY.gitAmInProgress,
      errorCode: 'gitAmInProgress'
    })
    await expect(commitMobileHostedReviewStagedChanges(client, 'wt', 'msg')).resolves.toEqual({
      ok: false,
      error: HOST_COPY.gitAmInProgress
    })
  })

  it('shows the host English from an older host or with a malformed code', async () => {
    for (const result of [
      { success: false, error: HOST_COPY.gitAmInProgress },
      { success: false, error: HOST_COPY.gitAmInProgress, errorCode: 7 },
      { success: false, error: 'error: gpg failed to sign the data', errorCode: 'futureCode' }
    ]) {
      await expect(
        commitMobileHostedReviewStagedChanges(computerAnswering(result), 'wt', 'msg')
      ).resolves.toEqual({ ok: false, error: result.error })
    }
  })

  it('words the base-and-title reason and keeps the English without one', () => {
    const coded = hostedReviewCreateFailedSchema.parse({
      ok: false,
      error: 'Create MR failed: base branch and title are required.',
      reason: 'base_and_title_required'
    })
    expect(hostedReviewCreateFailureText(coded, 'gitlab', translate)).toBe(
      'Create MR failed: base branch and title are required.'
    )
    const english = 'Create PR failed: base branch and title are required.'
    for (const reason of [undefined, 42, 'future_reason']) {
      const reply = hostedReviewCreateFailedSchema.parse({ ok: false, error: english, reason })
      expect(hostedReviewCreateFailureText(reply, 'github', translate)).toBe(english)
    }
  })
})
