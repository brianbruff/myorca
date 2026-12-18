import { describe, expect, it } from 'vitest'
import { HOST_COPY } from '../../../../shared/host-copy/host-copy'
import { hostedReviewCreateFailureMessage } from '../../components/right-sidebar/hosted-review/provider-actions/hosted-review-create-failure-copy'
import { hostCopyCodedText } from './host-copy-text'

describe('git and hosted-review failure codes', () => {
  it('keeps the English hosts sent before the codes', () => {
    expect(HOST_COPY.gitAmInProgress).toBe(
      'Finish or abort the git am in progress before committing.'
    )
    expect(HOST_COPY.noMergeInProgress).toBe('There is no merge in progress.')
    expect(HOST_COPY.rebaseStateChanged).toBe('Rebase state changed while checking.')
  })

  it('shows the host English with no code, an unknown code, or git output', () => {
    expect(hostCopyCodedText(undefined, HOST_COPY.noMergeInProgress)).toBe(
      HOST_COPY.noMergeInProgress
    )
    expect(hostCopyCodedText('someFutureCode', 'future English')).toBe('future English')
    expect(hostCopyCodedText(undefined, 'error: pathspec did not match')).toBe(
      'error: pathspec did not match'
    )
  })

  it('words the base-and-title reason as the GitHub and GitLab hosts do', () => {
    expect(hostedReviewCreateFailureMessage('base_and_title_required', 'github')).toBe(
      'Create PR failed: base branch and title are required.'
    )
    expect(hostedReviewCreateFailureMessage('base_and_title_required', 'gitlab')).toBe(
      'Create MR failed: base branch and title are required.'
    )
  })
})
