import { describe, expect, it } from 'vitest'
import { textGenerationFailure } from '../../../../shared/text-generation/text-generation-failure-copy'
import { chatNamingFailure } from '../../../../shared/text-generation/chat-naming-failure-copy'
import { nativeChatNamingErrorText } from '../../components/tab-bar/session-actions/native-chat-naming-failure-copy'
import { textGenerationErrorText } from './text-generation-error-copy'

describe('host text-generation and chat-name failure codes', () => {
  it('builds the English hosts sent before the codes', () => {
    expect(textGenerationFailure('agentAccountPrepareFailed').error).toBe(
      'Failed to prepare the selected agent account for commit message generation.'
    )
    expect(textGenerationFailure('branchNameEmptyAfterSanitization').error).toBe(
      'Generated branch name was empty after sanitization.'
    )
    expect(textGenerationFailure('dictationReturnedNoText', { agent: 'Claude Code' })).toEqual({
      error: 'Claude Code returned no text.',
      errorCode: 'dictationReturnedNoText',
      errorParams: { agent: 'Claude Code' }
    })
    expect(chatNamingFailure('chatNameEmptyAfterSanitization')).toEqual({
      error: 'Generated chat name was empty after sanitization.',
      errorCode: 'chatNameEmptyAfterSanitization'
    })
  })

  it('renders each code in English', () => {
    expect(textGenerationErrorText(textGenerationFailure('agentAccountPrepareFailed'))).toBe(
      'Failed to prepare the selected agent account for commit message generation.'
    )
    expect(textGenerationErrorText(textGenerationFailure('branchNameEmptyAfterSanitization'))).toBe(
      'Generated branch name was empty after sanitization.'
    )
    expect(
      textGenerationErrorText(textGenerationFailure('dictationReturnedNoText', { agent: 'Codex' }))
    ).toBe('Codex returned no text.')
    const naming = chatNamingFailure('chatNameEmptyAfterSanitization')
    expect(
      nativeChatNamingErrorText({
        message: naming.error,
        messageCode: naming.errorCode,
        failedAt: 1
      })
    ).toBe('Generated chat name was empty after sanitization.')
  })

  it('keeps the host English for an older host or a missing param', () => {
    const error = 'Codex returned no text.'
    expect(textGenerationErrorText({ error })).toBe(error)
    expect(textGenerationErrorText({ error, errorCode: 'dictationReturnedNoText' })).toBe(error)
    const message = 'Generated chat name was empty after sanitization.'
    expect(nativeChatNamingErrorText({ message, failedAt: 1 })).toBe(message)
    expect(nativeChatNamingErrorText({ message, messageCode: 'timedOut', failedAt: 1 })).toBe(
      message
    )
  })
})
