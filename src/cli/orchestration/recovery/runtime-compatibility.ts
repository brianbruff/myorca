import { basename } from 'node:path'
import { RuntimeClientError } from '../../runtime/connection/types'
import {
  type CliCommandName,
  isCliCommandName,
  isWindowsCliCommandName,
  type WindowsCliCommandName
} from '../../../shared/cli/cli-command-names'

// A packaged launcher and a shared tool process publish ORCA_CLI_COMMAND as their executable's path.
function compatibilityCommand(raw: string | undefined): CliCommandName | undefined {
  const name = basename((raw ?? '').trim().replaceAll('\\', '/'))
    .replace(/\.(exe|cmd)$/i, '')
    .toLowerCase()
  return isCliCommandName(name) ? name : undefined
}

export function resolveCompatibilityCliCommand(): CliCommandName {
  return (
    compatibilityCommand(process.env.ORCA_CLI_COMMAND) ??
    (process.platform === 'linux' ? 'myorca-ide' : 'myorca')
  )
}

export function resolvePackagedWindowsCompatibilityCommand(): WindowsCliCommandName | undefined {
  if (process.env.ORCA_WINDOWS_PACKAGED_CLI_LAUNCHER !== '1') {
    return undefined
  }
  const command = compatibilityCommand(process.env.ORCA_CLI_COMMAND)
  if (command && isWindowsCliCommandName(command)) {
    return command
  }
  throw new RuntimeClientError(
    'invalid_argument',
    'The packaged Myorca launcher did not provide a valid resume command. No question was created.'
  )
}

export async function flushOrchestrationStdout(): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    process.stdout.write('', (error) => {
      if (error) {
        reject(error)
      } else {
        resolve()
      }
    })
  })
}

export function isDevCliInvocation(): boolean {
  return (
    process.env.ORCA_DEV_CLI_INVOCATION === '1' ||
    (process.env.ORCA_USER_DATA_PATH?.includes('orca-dev') ?? false)
  )
}

// Linux desktop installs the app CLI as `myorca-ide` (mirroring upstream's GNOME-safe `orca-ide`), while
// terminals advertise their shim via ORCA_CLI_COMMAND, dev launchers are `myorca-dev`, and
// SSH/headless Node CLIs stay `myorca`.
export function resolveInvokedCliCommand(): string {
  if (process.platform !== 'linux') {
    return 'myorca'
  }
  const configured = process.env.ORCA_CLI_COMMAND?.trim()
  if (configured) {
    return basename(configured)
  }
  if (isDevCliInvocation()) {
    return 'myorca-dev'
  }
  return process.env.ELECTRON_RUN_AS_NODE === '1' ? 'myorca-ide' : 'myorca'
}

// Command lines only: leaves `name:orca`, paths, `orca://`, `myorca-ide` and quoted names intact.
const CLI_COMMAND_WORD = /(^|[\s`(])(?:my)?orca(?=\s|$)/gm
// Skip whole quoted flag values (e.g. `--environment 'run orca dev'`) so no alternative rewrites inside them.
const NEXT_STEP_CLI_COMMAND_SEGMENT =
  /((?:^|[\s(`])--?[a-zA-Z0-9][-\w]*[=\s](?:'(?:[^']|'\\'')*'|"(?:[^"\\]|\\.)*"))|(^|[`$']\s*|\b(?:Run|run)\s+)(?:my)?orca(?=\s|$)/gm

export function withInvokedCliCommand(text: string): string {
  const command = resolveInvokedCliCommand()
  return command === 'myorca'
    ? text
    : text.replace(CLI_COMMAND_WORD, (_match, prefix: string) => `${prefix}${command}`)
}

export function withInvokedCliCommandInNextStep(text: string): string {
  const command = resolveInvokedCliCommand()
  return command === 'myorca'
    ? text
    : text.replace(
        NEXT_STEP_CLI_COMMAND_SEGMENT,
        (match, flagValue: string | undefined, prefix: string | undefined) =>
          flagValue !== undefined ? match : `${prefix ?? ''}${command}`
      )
}

export function withInvokedCliCommandInErrorData(data: unknown): unknown {
  if (!data || typeof data !== 'object' || !('nextSteps' in data)) {
    return data
  }
  const rawSteps = (data as { nextSteps?: unknown }).nextSteps
  if (!Array.isArray(rawSteps)) {
    return data
  }
  return {
    ...data,
    nextSteps: rawSteps.map((step) =>
      typeof step === 'string' ? withInvokedCliCommandInNextStep(step) : step
    )
  }
}
