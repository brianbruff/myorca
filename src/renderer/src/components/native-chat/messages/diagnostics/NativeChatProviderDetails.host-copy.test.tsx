// @vitest-environment happy-dom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { HOST_COPY } from '../../../../../../shared/host-copy/host-copy'
import type { NativeChatTextBlock } from '../../../../../../shared/native-chat/native-chat-types'
import { nativeChatNoticeBlock } from '../../../../../../shared/native-chat/transcript/notices/native-chat-notice'
import { ProviderFrameRow } from './NativeChatProviderDetails'

// What the host writes for an unmodeled Claude content part: no tone, no presentation.
function fallbackRow(text: string): NativeChatTextBlock {
  return {
    type: 'text',
    text,
    providerFrame: {
      provider: 'claude',
      kind: 'message:assistant:content:new_feature',
      payload: { head: '{"type":"new_feature"}', byteLength: 22, digest: 'd', truncated: false }
    }
  }
}

afterEach(cleanup)

it('shows the English fallback when a provider sends an unmodeled content part', () => {
  const block = fallbackRow(HOST_COPY.claudeUnrenderableContent)
  // Not a notice, so the transcript draws it as a provider-frame row.
  expect(nativeChatNoticeBlock([block])).toBeUndefined()
  render(<ProviderFrameRow block={block} />)
  expect(screen.getByText('Claude sent content myorca cannot display yet')).toBeTruthy()
})

it("keeps any other provider-frame row's words", () => {
  render(<ProviderFrameRow block={fallbackRow('Claude used a new tool')} />)
  expect(screen.getByText('Claude used a new tool')).toBeTruthy()
})
