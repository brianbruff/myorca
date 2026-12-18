import { describe, expect, it } from 'vitest'
import { automationRunFailure } from '../../../src/shared/automations/history/automation-run-failure-copy'
import { automationRunErrorText } from './automation-run-presentation'
import { translate, type Translate } from '../i18n/mobile-i18n'

// Echoes the key and params, so a test sees which copy was chosen.
const t: Translate = (key, _fallback, options) => `${key} ${JSON.stringify(options ?? {})}`
const STORED = 'stored English from the host'

describe('automationRunErrorText', () => {
  it("shows the offline bridge copy with the run's distro", () => {
    expect(
      automationRunErrorText(
        { error: STORED, errorCode: 'wslBridgeOffline', errorParams: { distro: 'Ubuntu' } },
        t
      )
    ).toBe('automations.runFailures.wslBridgeOffline {"distro":"Ubuntu"}')
  })

  it('keeps the stored English when the distro param is unusable', () => {
    expect(
      automationRunErrorText({ error: STORED, errorCode: 'wslBridgeOffline', errorParams: {} }, t)
    ).toBe(STORED)
  })

  it('keeps the stored English for a code this app does not know (a newer host)', () => {
    expect(
      automationRunErrorText(
        { error: STORED, errorCode: 'someFutureCode', errorParams: { distro: 'Ubuntu' } },
        t
      )
    ).toBe(STORED)
  })

  it('keeps the agent and command names in the English copy', () => {
    const agent = 'Claude'
    expect(
      automationRunErrorText(automationRunFailure('agentStoppedReporting', { agent }), translate)
    ).toContain('Claude')
    expect(
      automationRunErrorText(
        automationRunFailure('agentCommandMissing', { missingCommandLine: 'pi' }),
        translate
      )
    ).toContain('pi')
    const stored = automationRunFailure('agentDidNotComplete', { agent }).error
    expect(
      automationRunErrorText(
        { error: stored, errorCode: 'agentDidNotComplete', errorParams: {} },
        translate
      )
    ).toBe(stored)
  })
})
