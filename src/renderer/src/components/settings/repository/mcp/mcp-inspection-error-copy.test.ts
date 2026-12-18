import { describe, expect, it } from 'vitest'
import { formatMcpConfigError, formatMcpServerIssue } from './mcp-inspection-error-copy'

describe('MCP inspection error copy', () => {
  it('preserves JSON parse details or fallback errors', () => {
    expect(
      formatMcpConfigError({ errorCode: 'invalid-json', errorDetail: 'Unexpected token' })
    ).toBe('Unexpected token')
    expect(formatMcpConfigError({ error: 'Legacy error' })).toBe('Legacy error')
    expect(formatMcpConfigError({})).toBeUndefined()
  })

  it('falls back to raw issue when no issueCode is present', () => {
    expect(formatMcpServerIssue({ issue: 'Legacy issue' })).toBe('Legacy issue')
    expect(formatMcpServerIssue({})).toBeUndefined()
  })
})
