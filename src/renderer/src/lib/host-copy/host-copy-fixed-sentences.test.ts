import { describe, expect, it } from 'vitest'
import { HOST_COPY } from '../../../../shared/host-copy/host-copy'
import { hostCopyMessageText, hostCopyStatusRowText } from './host-copy-text'

const PROVIDER_FRAME = { kind: 'unknown_content', payload: { head: '{}' } }

describe('fixed journal and command sentences', () => {
  it('uses the myorca name in English host copy', () => {
    expect(HOST_COPY.claudeUnrenderableContent).toBe(
      'Claude sent content myorca cannot display yet'
    )
    expect(HOST_COPY.commandNotStarted).toBe('The command has not started yet.')
    expect(HOST_COPY.piDialogTooLarge).toBe(
      'Pi requested a dialog that was too large or exceeded the open dialog limit, so myorca cancelled it.'
    )
  })

  it('reads the fallback row and the Pi warning in English', () => {
    const fallbackRow = { text: HOST_COPY.claudeUnrenderableContent, providerFrame: PROVIDER_FRAME }
    const piWarning = { text: HOST_COPY.piDialogTooLarge, tone: 'warning' }
    expect(hostCopyStatusRowText(fallbackRow)).toBe(HOST_COPY.claudeUnrenderableContent)
    expect(hostCopyStatusRowText(piWarning)).toBe(HOST_COPY.piDialogTooLarge)
  })

  it('leaves every other status row as the host wrote it', () => {
    // The same words outside their row: an agent's own text, or another tone.
    expect(hostCopyStatusRowText({ text: HOST_COPY.claudeUnrenderableContent })).toBeNull()
    expect(hostCopyStatusRowText({ text: HOST_COPY.piDialogTooLarge, tone: 'error' })).toBeNull()
    expect(
      hostCopyStatusRowText({
        text: HOST_COPY.piDialogTooLarge,
        tone: 'warning',
        providerFrame: PROVIDER_FRAME
      })
    ).toBeNull()
    expect(hostCopyStatusRowText({ text: 'Pi is thinking', tone: 'warning' })).toBeNull()
  })

  it('reads the not-started command reply and passes other replies through', () => {
    expect(hostCopyMessageText(HOST_COPY.commandNotStarted)).toBe(
      'The command has not started yet.'
    )
    expect(hostCopyMessageText('Compaction failed: context too small')).toBe(
      'Compaction failed: context too small'
    )
  })
})
