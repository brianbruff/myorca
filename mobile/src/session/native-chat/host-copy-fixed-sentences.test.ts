import { describe, expect, it } from 'vitest'
import { HOST_COPY } from '../../../../src/shared/host-copy/host-copy'
import { translate } from '../../i18n/mobile-i18n'
import { nativeChatNoticeBlock } from '../../../../src/shared/native-chat/transcript/notices/native-chat-notice'
import type { NativeChatTextBlock } from '../../../../src/shared/native-chat/native-chat-types'
import { hostCopyMessageText, hostCopyStatusRowText } from './host-copy-text'
import { quietNoticeText } from './transcript/notices/native-chat-notice-line-text'

describe('phone fixed journal and command sentences', () => {
  it('reads the fallback row, the Pi warning and the command reply in English', () => {
    expect(
      hostCopyStatusRowText(
        { text: HOST_COPY.claudeUnrenderableContent, providerFrame: { kind: 'x' } },
        translate
      )
    ).toBe(HOST_COPY.claudeUnrenderableContent)
    expect(
      hostCopyStatusRowText({ text: HOST_COPY.piDialogTooLarge, tone: 'warning' }, translate)
    ).toBe(HOST_COPY.piDialogTooLarge)
    expect(hostCopyMessageText(HOST_COPY.commandNotStarted, translate)).toBe(
      HOST_COPY.commandNotStarted
    )
  })

  it('leaves other rows and replies as the host wrote them', () => {
    expect(
      hostCopyStatusRowText({ text: HOST_COPY.claudeUnrenderableContent }, translate)
    ).toBeNull()
    expect(
      hostCopyStatusRowText({ text: HOST_COPY.piDialogTooLarge, tone: 'notice' }, translate)
    ).toBeNull()
    expect(hostCopyMessageText('Compaction failed', translate)).toBe('Compaction failed')
  })

  it('reads an untoned fallback row as a quiet line', () => {
    const fallback: NativeChatTextBlock = {
      type: 'text',
      text: HOST_COPY.claudeUnrenderableContent,
      providerFrame: {
        provider: 'claude',
        kind: 'message:assistant:content:new_feature',
        payload: { head: '{}', byteLength: 2, digest: 'd', truncated: false }
      }
    }
    expect(nativeChatNoticeBlock([fallback])).toBeUndefined()
    expect(quietNoticeText([fallback], translate)).toBe(HOST_COPY.claudeUnrenderableContent)
    expect(quietNoticeText([{ ...fallback, text: 'Claude used a new tool' }], translate)).toBe(
      'Claude used a new tool'
    )
  })
})
