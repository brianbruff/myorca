import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  resolveCompatibilityCliCommand,
  resolvePackagedWindowsCompatibilityCommand,
  withInvokedCliCommandInNextStep
} from './runtime-compatibility'

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('resolvePackagedWindowsCompatibilityCommand', () => {
  it('accepts the packaged launcher path a shared tool process publishes', () => {
    vi.stubEnv('ORCA_WINDOWS_PACKAGED_CLI_LAUNCHER', '1')
    vi.stubEnv(
      'ORCA_CLI_COMMAND',
      'C:\\Users\\alice\\AppData\\Local\\Programs\\myorca\\resources\\bin\\myorca.exe'
    )
    expect(resolvePackagedWindowsCompatibilityCommand()).toBe('myorca')
  })

  it('accepts a POSIX myorca-ide path', () => {
    vi.stubEnv('ORCA_WINDOWS_PACKAGED_CLI_LAUNCHER', '1')
    vi.stubEnv('ORCA_CLI_COMMAND', '/opt/stably-orca/myorca-ide')
    expect(resolvePackagedWindowsCompatibilityCommand()).toBe('myorca-ide')
  })

  it('still accepts the launcher names older builds publish', () => {
    vi.stubEnv('ORCA_WINDOWS_PACKAGED_CLI_LAUNCHER', '1')
    vi.stubEnv('ORCA_CLI_COMMAND', 'C:\\Program Files\\Orca\\resources\\bin\\orca.exe')
    expect(resolvePackagedWindowsCompatibilityCommand()).toBe('orca')
    vi.stubEnv('ORCA_CLI_COMMAND', '/opt/stably-orca/orca-ide')
    expect(resolvePackagedWindowsCompatibilityCommand()).toBe('orca-ide')
  })

  it('accepts mixed-case Windows executable basenames', () => {
    vi.stubEnv('ORCA_WINDOWS_PACKAGED_CLI_LAUNCHER', '1')
    vi.stubEnv('ORCA_CLI_COMMAND', 'C:\\Program Files\\Myorca\\resources\\bin\\Myorca.exe')
    expect(resolvePackagedWindowsCompatibilityCommand()).toBe('myorca')
  })

  it('still refuses anything that is not the Myorca launcher', () => {
    vi.stubEnv('ORCA_WINDOWS_PACKAGED_CLI_LAUNCHER', '1')
    vi.stubEnv('ORCA_CLI_COMMAND', 'C:\\Tools\\orca-dev.exe')
    expect(() => resolvePackagedWindowsCompatibilityCommand()).toThrow(
      'did not provide a valid resume command'
    )
  })
})

describe('resolveCompatibilityCliCommand', () => {
  it('names a dev launcher path as myorca-dev', () => {
    vi.stubEnv('ORCA_CLI_COMMAND', '/home/alice/orca/out/myorca-dev')
    expect(resolveCompatibilityCliCommand()).toBe('myorca-dev')
  })
})

describe('withInvokedCliCommandInNextStep', () => {
  it.runIf(process.platform === 'linux')(
    'rewrites executable commands without corrupting quoted selectors',
    () => {
      vi.stubEnv('ORCA_CLI_COMMAND', 'myorca-ide')
      expect(
        withInvokedCliCommandInNextStep(
          "Run `myorca computer get-app-state --app <app> --json --environment 'myorca dev'` to see what the app shows now."
        )
      ).toBe(
        "Run `myorca-ide computer get-app-state --app <app> --json --environment 'myorca dev'` to see what the app shows now."
      )
      expect(
        withInvokedCliCommandInNextStep(
          "Run `myorca computer get-app-state --app <app> --json --environment 'run myorca dev'` to see what the app shows now."
        )
      ).toBe(
        "Run `myorca-ide computer get-app-state --app <app> --json --environment 'run myorca dev'` to see what the app shows now."
      )
      expect(
        withInvokedCliCommandInNextStep(
          "myorca status --environment 'it'\\''$ orca `myorca dev`' --json"
        )
      ).toBe("myorca-ide status --environment 'it'\\''$ orca `myorca dev`' --json")
      expect(
        withInvokedCliCommandInNextStep(
          "Do not re-run 'myorca open' to recover, or check 'myorca status --json'."
        )
      ).toBe("Do not re-run 'myorca-ide open' to recover, or check 'myorca-ide status --json'.")
      expect(
        withInvokedCliCommandInNextStep('Element "a`b" not found. Run `myorca snapshot`.')
      ).toBe('Element "a`b" not found. Run `myorca-ide snapshot`.')
    }
  )
})
