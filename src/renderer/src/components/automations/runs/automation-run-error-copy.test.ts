import { describe, expect, it } from 'vitest'
import { projectHostSetupStateCopy } from './automation-run-error-copy'

describe('projectHostSetupStateCopy', () => {
  it.each([
    ['not-set-up', 'The project is not set up on the selected automation host.'],
    ['setting-up', 'The project is still being set up on the selected automation host.'],
    ['error', 'Project setup failed on the selected automation host.'],
    ['unsupported', 'The selected automation host does not support this project.']
  ])('maps %s setupState to English runFailures copy', (state, en) => {
    expect(projectHostSetupStateCopy(state)).toBe(en)
  })

  it('returns null for unknown states', () => {
    expect(projectHostSetupStateCopy('future-state')).toBeNull()
  })
})
